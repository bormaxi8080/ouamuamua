"""Replay FORS2 polarimetry from the aperture and sky tables. Standard library only."""
from itertools import product
from math import atan2, cos, degrees, exp, hypot, log, pi, radians, sin, sqrt
from statistics import mean, median

from calibration_io import ROOT, rows, save

OUT = ROOT/'data/fors'
SKIES = ('left','right','both','near','quiet')
RADII = tuple(range(4,37,2))
STAR_RADIUS = 8
# Bagnulo et al., Table 1, 2020-03-20. Percent in the scattering frame.
OBS = {'V':(-1.05,.15,.09,.16),'R':(-.82,.13,.25,.10)}
VELA_PA = 172.1  # ESO broadband comparison, degrees modulo 180


def read(name):
    return rows('fors/'+name+'.csv')


def write(name,fields,values):
    save(name+'.csv',fields,values,OUT)


def subtract(r,b):
    area = float(r['area'])
    value = float(r['gross'])-area*float(b['level'])
    # Asymptotic variance of a Gaussian sample median, conditional on retained pixels.
    sky_var = pi/2*float(b['sigma'])**2/int(b['kept'])
    variance = float(r['variance'])+area**2*sky_var
    if value<=0 or variance<=0:
        raise ValueError('Nonpositive aperture flux or variance')
    return value,variance


def rank_windows():
    # Rank once per filter, without using the comet polarisation or the paper's values.
    boxes,choice = {},{}
    for r in read('windows'):
        boxes[r['band'],int(r['i']),r['beam'],int(r['box'])] = r
    for b in 'VR':
        scores = {}
        for j in range(1,55):
            noise = [float(boxes[b,i,k,j]['sigma']) for i,k in product(range(1,9),'oe')]
            scores[j] = max(noise)
        for rank,j in enumerate(sorted(scores,key=scores.get),1):
            choice[b,j] = rank,scores[j]
    return boxes,choice


def quiet_sky(boxes,choice):
    values = []
    for b,i,k in product('VR',range(1,9),'oe'):
        selected = [float(boxes[b,i,k,j]['level']) for j in range(1,55) if choice[b,j][0]<=11]
        centre = median(selected)
        dispersion = 1.4826*median(abs(x-centre) for x in selected)
        values.append(dict(run='2I'+b,i=i,band=b,beam=k,trial='base',sky='quiet',
                           level=centre,sigma=dispersion,kept=len(selected),total=54))
    return values


def fluxes(quiet):
    def key(r):
        return r['run'],int(r['i']),r['beam']
    sky = {(*key(r),r['trial'],r['sky']):r for r in read('sky')+quiet}
    flux = {}
    for r in read('signal'):
        run,i,beam = key(r)
        trial,radius = r['trial'],int(r['radius'])
        background = trial if trial in ('before','after') else 'base'
        modes = SKIES if run.startswith('2I') else SKIES[:-1]
        for region in modes if trial=='base' else ('left',):
            b = sky[run,i,beam,background,region]
            flux.setdefault((run,radius,trial,region,i),{})[beam] = subtract(r,b)
    return {k:(*v['o'],*v['e']) for k,v in flux.items()}


def ratio(pair):
    o,vo,e,ve = pair
    return o/e,vo/o**2+ve/e**2


def efficiency(pairs):
    # log(o/e) = log(g) +/- 2 atanh(q or u). Opposite settings cancel.
    a,b,c,d = [log(ratio(p)[0]) for p in pairs]
    gq,gu = exp((a+c)/2),exp((b+d)/2)
    g = sqrt(gq*gu)
    err = g*sqrt(sum(ratio(p)[1] for p in pairs))/4
    return gq,gu,g,err


def swapped(a,b,gain,method):
    va,sa = ratio(a)
    vb,sb = ratio(b)
    if method=='ratio':
        # The common throughput exactly cancels before taking the square root.
        z = sqrt(va/vb)
        d = (z-1)/(z+1)
        return d,((1-d*d)/4)**2*(sa+sb)
    da = (va-gain)/(va+gain)
    db = (vb-gain)/(vb+gain)
    return (da-db)/2,((1-da*da)**2*sa+(1-db*db)**2*sb)/16


def polar(pairs,gain=1.,method='diff',angle=0.):
    n = len(pairs)//4
    assert n in (1,2) and len(pairs)==4*n and gain>0
    def component(start):
        terms = [swapped(pairs[j],pairs[j+2],gain,method) for j in range(start,len(pairs),4)]
        value = sum(v for v,_ in terms)*100/n
        null = (terms[0][0]-terms[-1][0])*50
        var = sum(v for _,v in terms)*(100/n)**2
        return value,null,var
    q,nq,vq = component(0)
    u,nu,vu = component(1)
    c,s = cos(2*radians(angle)),sin(2*radians(angle))
    def turn(a,b):
        return c*a+s*b,-s*a+c*b
    return (q,u,*turn(q,u),*turn(nq,nu),sqrt(c*c*vq+s*s*vu),sqrt(s*s*vq+c*c*vu))


def analyse():
    boxes,choice = rank_windows()
    quiet = quiet_sky(boxes,choice)
    write('quiet','run i band beam trial sky level sigma kept total',[list(r.values()) for r in quiet])
    data = fluxes(quiet)
    scan = []
    gross = {(r['band'],int(r['i']),r['beam'],int(r['radius'])):r for r in read('signal')
             if r['trial']=='base' and r['run'].startswith('2I')}
    def get(run,radius,region='both',trial='base'):
        return [data[run,radius,trial,region,i] for i in range(1,9 if run.startswith('2I') else 5)]
    stars,results,controls,geometry,positions = [],[],[],[],[]
    angles,gains = {},{}
    for star,band,radius in product(('WD','Vela'),'VR',range(6,17,2)):
        pairs = get(star+band,radius)
        gq,gu,g,err = efficiency(pairs)
        q,u,*_,sq,su = polar(pairs,g)
        theta = degrees(atan2(u,q))/2%180 if star=='Vela' else ''
        stars.append([star,band,radius,gq,gu,g,err,100*(g-1),q,u,sq,su,hypot(q,u),theta])
        if radius==STAR_RADIUS:
            gains[band,star] = g
            if star=='Vela':
                angles[band] = (theta-VELA_PA+90)%180-90
    sky = {(r['run'],r['i'],r['beam'],r['sky']):r for r in read('sky') if r['trial']=='base'}
    pos = {(r['run'],r['i'],r['beam']):r for r in read('centres') if r['x']}
    for band in 'VR':
        run = '2I'+band
        target,err,utarget,uerr = OBS[band]
        frames = [r for r in read('frames') if r['run']==run]
        pa, = {float(r['pa']) for r in frames}
        phi = mean(float(r['phi']) for r in read('pointing') if r['band']==band)
        angle = (pa+phi+90+angles[band])%180
        geometry.append([band,pa,phi,angles[band],angle,target,err,utarget,uerr])
        for r in frames:
            i = r['i']
            hi,lo = [pos[run,i,k] for k in 'oe']
            bg = [sky[run,i,k,s] for k in 'oe' for s in ('left','right')]
            positions.append([band,i,r['angle'],r['utc'],r['chip1'],
                              *[p[z] for p in (hi,lo) for z in ('x','y')],
                              float(hi['y'])-float(lo['y']),*[a['level'] for a in bg]])
        def measure(radius,region='left',trial='base',method='wd',rotate=angle):
            gain = {'wd':gains[band,'WD'],'vela':gains[band,'Vela'],'raw':1.,'ratio':1.}[method]
            return polar(get(run,radius,region,trial),gain,method,rotate)
        for radius in RADII:
            base = measure(radius)
            for region,method in product(SKIES,('wd','raw','vela','ratio')):
                z = measure(radius,region,method=method)
                results.append([band,radius,region,method,*z,z[2]-target,z[3]-utarget])
            changes = [('base',base)]
            changes += [(s,measure(radius,s)) for s in SKIES[1:]]
            changes += [(t,measure(radius,trial=t)) for t in ('before','after','xp','xm','yp','ym')]
            changes += [(m,measure(radius,method=m)) for m in ('raw','vela','ratio')]
            changes += [('zero',measure(radius,rotate=angle-angles[band]))]
            for name,z in changes:
                controls.append([band,radius,name,z[2],z[3],z[2]-base[2],z[3]-base[3]])
            for j in range(1,55):
                rank,score = choice[band,j]
                pairs = []
                for i in range(1,9):
                    pair = []
                    for beam in 'oe':
                        box = boxes[band,i,beam,j]
                        r = gross[band,i,beam,radius]
                        pair.append(float(r['gross'])-float(r['area'])*float(box['level']))
                    pairs.append((pair[0],0.,pair[1],0.))
                valid = all(min(p[0],p[2])>0 for p in pairs)
                z = polar(pairs,gains[band,'WD'],angle=angle)[2:6] if valid else ['']*4
                scan.append([band,radius,j,box['dx'],box['dy'],rank,score,int(rank<=11),int(valid),*z])
    write('scan','band radius box dx dy rank score quiet valid pr ur nq nu',scan)
    write('flux','run radius trial sky i o vo e ve',([*k,*v] for k,v in data.items()))
    write('standards','star band radius gq gu g err excess q u sq su p theta',stars)
    write('geometry','band pa phi offset angle observed error obsU errorU',geometry)
    write('positions','band i angle utc file ox oy ex ey separation oleft oright eleft eright',positions)
    write('growth','band radius sky method q u pr ur nq nu sp su delta deltaU',results)
    write('controls','band radius test pr ur dP dU',controls)


if __name__=='__main__':
    analyse()
