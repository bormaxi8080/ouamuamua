"""Replay the 2I passband and orientation tests using only NumPy and versioned CSV."""
from itertools import product
import numpy as np
from dust_response import rows, save, weights

SHAPES = ('chain','tetra')
RADII = np.array([.08,.10,.12,.14,.16,.18,.20,.24,.28])
SEEDS = (2019,2027,3037,4079)
CARBON = (0.,.25)
SLOPES = (2.5,3.5,4.5)
FRACTIONS = (.05,.2,.5)
LIMIT = np.array([.15,.13])
CENTRE = np.array([-1.05,-.82])


def load():
    records = iter(rows('bands/intensity.csv'))
    spectra = {}
    for order in (10,8):
        for kind,grid in [('legacy',[float(r['um']) for r in rows('validation/nodes.csv')]),
                          ('grid',np.linspace(.34,.88,129 if order==10 else 17))]:
            out = []
            for i,lam in enumerate(grid):
                node = i*8 if order==8 and kind=='grid' else i
                for shape,a,c,seed in product(SHAPES,RADII,CARBON,SEEDS):
                    r = next(records)
                    assert (int(r['order']),r['grid'],int(r['i']))==(order,kind,node)
                    assert (r['shape'],float(r['a']),float(r['carbon']),int(r['seed']))==(shape,a,c,seed)
                    assert abs(float(r['um'])-lam)<1e-9
                    out.append([float(r[z]) for z in ('s','p','s128','p128','S','P')])
            arr = np.array(out).reshape(len(grid),2,9,2,4,6)
            assert np.all(np.isfinite(arr)) and arr.min()>0
            spectra[order,kind] = arr
    assert next(records,None) is None
    return spectra


def reference(spectra):
    idx = {(r['band'],r['filter'],r['node']):i for i,r in enumerate(rows('validation/nodes.csv'))}
    for r in rows('validation/scattering.csv'):
        i = idx[r['band'],r['filter'],r['node']]
        a = float(r['radius'])
        n = int(r['rotations'])
        x = spectra[int(r['order']),'legacy'][i,SHAPES.index(r['shape']),list(RADII).index(a),0,0]
        old = np.array([float(r[k]) for k in ('s','p','S','P')])
        new = x[[0,1,4,5] if n==256 else [2,3,4,5]]
        err = abs(new/old-1)
        assert err.max()<.001
        yield [r['order'],i,r['shape'],a,n,*err]


def project(nm,w,n):
    # Adjoint of linear interpolation. Preserve photons and mean wavelength exactly.
    grid = np.linspace(340,880,n)
    assert grid[0]<=nm.min() and nm.max()<=grid[-1]
    mat = np.stack([np.interp(nm,grid,v) for v in np.eye(n)])
    out = mat@w
    np.testing.assert_allclose([out.sum(),out@grid],[1,w@nm],rtol=1e-11)
    return out


def experiments(spectra):
    curves = [{k:(nm,w) for k,nm,w in weights(b)} for b in 'VR']
    old = rows('validation/nodes.csv')
    def run(model,n,order=10,count=9):
        if n<=3:
            src = spectra[order,'legacy']
            rule = 'mono' if n==1 else 'band'
            coef = [[float(r['weight']) if r['band']==b and r['filter']==rule else 0.
                     for r in old] for b in 'VR']
        else:
            src = spectra[order,'grid']
            src = src[::(len(src)-1)//(n-1)]
            coef = [project(*curves[b][model],n) for b in (0,1)]
        # V/R, shape, radius, carbon, seed, intensity
        vals = np.tensordot(coef,src,axes=1)
        step = 1 if count==9 else 2
        radii = RADII[::step]
        width = np.diff(np.r_[radii[0],(radii[:-1]+radii[1:])/2,radii[-1]])
        for j,k,slope in product(range(2),range(2),SLOPES):
            key = (model,n,order,count,SHAPES[j],CARBON[k],slope)
            yield key,np.average(vals[:,j,::step,k],axis=1,weights=width*radii**(2-slope))
    for model in curves[0]:
        yield from run(model,129)
        if model in ('filter','system'):
            for n in (9,17,33,65):
                yield from run(model,n)
            yield from run(model,17,8)
            yield from run(model,129,10,5)
    for n in (1,3):
        yield from run('filter',n)


def pol(v,f):
    s,p = (f*v[...,:2]+(1-f)*v[...,4:]).T
    return 100*(s-p)/(s+p)


def interval(values):
    # Positive total intensity permits two linear inequalities for each band.
    bounds = []
    for pair,centre,half in zip(values,CENTRE,LIMIT,strict=True):
        lo,hi = 0.,1.
        s,p,_,_,S,P = pair
        for direction in (-1,1):
            y = (centre-direction*half)/100
            left = direction*((1-y)*S-(1+y)*P)
            right = direction*((1-y)*s-(1+y)*p)
            if max(left,right)<0:
                lo,hi = 1.,0.
                break
            if left<0:
                lo = max(lo,left/(left-right))
            if right<0:
                hi = min(hi,left/(left-right))
        bounds.append((lo,hi))
    joint = max(a for a,_ in bounds),min(b for _,b in bounds)
    return [z for a,b in [*bounds,joint] for z in ((a,b) if a<=b else ('',''))]


def exposure_effects(spectra):
    """Hold the material, aperture and detector fixed, varying only airmass."""
    for band in 'VR':
        curves = [r for r in rows('bands/curves.csv') if r['band']==band]
        nm,w,mag,al,qe = np.array([[float(r[k]) for k in ('nm','base','mag','al','thor')]
                                  for r in curves]).T
        frames = [r for r in rows('bands/exposures.csv') if r['band']==band]
        coeff = []
        for r in frames:
            x = (float(r['start'])+float(r['end']))/2
            raw = w*al*qe*10**(-.4*x*mag)
            coeff.append(project(nm,raw/raw.sum(),129))
        src = spectra[10,'grid'].mean(axis=4)
        vals = np.tensordot(coeff,src,axes=1)
        width = np.diff(np.r_[RADII[0],(RADII[:-1]+RADII[1:])/2,RADII[-1]])
        for j,k,slope in product(range(2),range(2),SLOPES):
            avg = np.average(vals[:,j,:,k],axis=1,weights=width*RADII**(2-slope))
            for f in FRACTIONS:
                y = pol(avg,f)
                yield [band,SHAPES[j],CARBON[k],slope,f,*y,np.ptp(y)]


def evaluate(spectra):
    models,replicas,allowed = [],[],[]
    lookup = {}
    for key,v in experiments(spectra):
        mean = v.mean(axis=1)
        if key[:4] in [('filter',129,10,9),('system',129,10,9)]:
            for seed,x in [*zip(SEEDS,v.transpose(1,0,2)),('all',mean)]:
                allowed.append([key[0],*key[4:],seed,*x[:,[0,1,4,5]].ravel(),*interval(x)])
        for f in FRACTIONS:
            both = pol(mean,f)
            trials = pol(v,f)
            half = pol(v[:,:,[2,3,0,1,4,5]],f)
            prefix = pol(mean[:,[2,3,0,1,4,5]],f)
            match = np.all(abs(both-CENTRE)<=LIMIT)
            models.append([*key,f,*both,*trials.std(axis=0,ddof=1),int(match)])
            lookup.setdefault(key[:4],[]).append(both)
            if key[1:4]==(129,10,9) and key[0] in ('filter','system'):
                for seed,y,z in zip((*SEEDS,'all'),[*trials,both],[*half,prefix],strict=True):
                    replicas.append([key[0],*key[4:],f,seed,*y,*z])
    save('exposure_effects','band shape carbon slope fraction p1 p2 p3 p4 p5 p6 p7 p8 span',
         exposure_effects(spectra))
    save('models','model nodes order radii shape carbon slope fraction V R sdV sdR match',models)
    save('replicas','model shape carbon slope fraction seed V R V128 R128',replicas)
    save('allowed','model shape carbon slope seed vs vp vS vP rs rp rS rP vlo vhi rlo rhi lo hi',allowed)
    save('stability','model test medV maxV medR maxR flipsV flipsR within hits',differences(lookup))


def differences(lookup):
    for name in ('filter','system'):
        tests = [(str(n)+'-'+str(2*n-1),(name,n,10,9),(name,2*n-1,10,9)) for n in (9,17,33,65)]
        if name=='filter':
            tests.extend((str(n)+'-129',(name,n,10,9),(name,129,10,9)) for n in (1,3))
            tests.extend((k,(name,129,10,9),(k,129,10,9)) for k in ('air','mirrors','detector','system'))
        else:
            tests.extend((k,(name,129,10,9),(k,129,10,9)) for k in ('belenos','blue','red'))
        tests.extend([('order',(name,17,8,9),(name,17,10,9)),('radii',(name,129,10,5),(name,129,10,9))])
        for test,first,second in tests:
            a,b = np.array(lookup[first]),np.array(lookup[second])
            change = abs(a-b)
            yield [name,test,*np.array([np.median(change,axis=0),change.max(axis=0)]).T.ravel(),
                   *(a*b<0).sum(axis=0),np.all(change<=.1*LIMIT,axis=1).sum(),
                   np.all(abs(b-CENTRE)<=LIMIT,axis=1).sum()]


if __name__=='__main__':
    spectra = load()
    save('reference','order i shape a n ds dp dS dP',reference(spectra))
    evaluate(spectra)
