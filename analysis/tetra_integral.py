"""Compare tetrahedron orientations, radii and common area fractions offline."""
from itertools import product
import numpy as np
from calibration_io import ROOT, rows, save
from dust_integral import CARBON, CENTRE, FRACTIONS, LIMIT, SLOPES, interval, pol, project, weights
from radii_integral import BOUND_FIELDS, GRIDS, KEY, MODELS, RUNS, average, read_grid

OUT = ROOT/'data/tetra'
# Keys are the last part of each lower-case intensity column name.
RULES = {'11':(11,24),'17':(17,24),'23':(23,24),'29':(29,24),
         '6':(41,6),'12':(41,12),'41':(41,24)}
PAIRS = [('d11','d17'),('d17','d23'),('d23','d29'),('d29','r41'),
         ('s6','s12'),('s12','r41'),('wave33','r41'),('all','r21'),
         ('r5','r41'),('r9','r41'),('r17','r41'),('r11','r21'),('r21','r41'),('r41','r81')]


def spectrum():
    records = iter(rows('tetra/spectrum.csv'))
    y = np.empty((65,41,2,16))
    for i,j,k in np.ndindex(*y.shape[:3]):
        row = next(records)
        assert int(row['i'])==2*i and abs(float(row['um'])-(.34+.54*i/64))<1e-9
        assert (float(row['a']),float(row['carbon']))==(GRIDS[41][j],CARBON[k])
        y[i,j,k] = [float(row[b+d]) for d in RULES for b in 'sp']+[float(row[z]) for z in 'SP']
    assert next(records,None) is None
    assert np.isfinite(y).all() and y.min()>0
    return y


def compare(values,model):
    for before,after in PAIRS+[(str(seed),'r21') for seed in RUNS]:
        a,b = (np.array(values[tag]) for tag in (before,after))
        delta = abs(a-b)
        yield [model,before,after,len(a),*np.array([np.median(delta,axis=0),delta.max(axis=0)]).T.ravel(),
               *(a*b<0).sum(axis=0),np.all(delta<=.1*LIMIT,axis=1).sum(),
               np.all(abs(b-CENTRE)<=LIMIT,axis=1).sum()]


def refine(y):
    # Coarse grains have no dependence on the small-grain radius.
    assert np.array_equal(y[...,14:],np.broadcast_to(y[:,:1,:,14:],y[...,14:].shape))
    fine = np.empty((65,81,2,6))
    fine[:,:,:,4:] = y[:,:1,:,14:]
    j41 = 2*list(RULES).index('41')
    fine[:,::2,:,:2] = y[...,j41:j41+2]
    records = iter(rows('tetra/midpoints.csv'))
    for i,j,k in np.ndindex(65,40,2):
        row = next(records)
        assert int(row['i'])==2*i and abs(float(row['um'])-(.34+.54*i/64))<1e-9
        assert (float(row['a']),float(row['carbon']))==((33+2*j)/400,CARBON[k])
        fine[i,2*j+1,k,:2] = [float(row[b+'41']) for b in 'sp']
    assert next(records,None) is None
    fine[...,2:4] = fine[...,:2]
    assert np.isfinite(fine).all() and fine.min()>0
    return fine


def evaluate():
    new = spectrum()
    refined = refine(new)
    old = read_grid()[:,1]
    np.testing.assert_allclose(new[:,::2,:,-2:],old[:,:,:,0,4:],rtol=1e-9)
    angles,steps,rotations,bounds,stability = [],[],[],[],[]
    for model in MODELS:
        curves = [{k:(nm,w) for k,nm,w in weights(b)}[model] for b in 'VR']
        def fold(src,n=65):
            return np.tensordot([project(*c,n) for c in curves],src[::64//(n-1)],axes=1)
        full,short,prev,fine = fold(new),fold(new,33),fold(old),fold(refined)
        values = {}
        for k,q in product(range(2),SLOPES):
            key = [model,'tetra',CARBON[k],q]
            pooled = average(prev[:,:,k],21,q)
            trials = {str(seed):pooled[:,j] for j,seed in enumerate(RUNS)}
            trials['all'] = pooled.mean(axis=1)
            def channels(n,d='41',src=full):
                j = 2*list(RULES).index(d)
                v = average(src[:,:,k],n,q)
                # Preserve the six-channel convention of dust_integral.
                return v[:,[j,j+1,j,j+1,-2,-1]]
            trials.update({'r'+str(n):channels(n) for n in GRIDS})
            tags = {(('s' if spins!=24 else 'd')+d if d!='41' else 'r41'):d
                    for d,(_,spins) in RULES.items()}
            trials.update({tag:channels(41,d) for tag,d in tags.items()})
            trials['wave33'] = channels(41,src=short)
            a = np.arange(32,113)/400
            w = a**(2-q)
            trials['r81'] = np.trapezoid(fine[:,:,k]*w[:,None],a,axis=1)/np.trapezoid(w,a)
            for tag in ('all','r11','r21','d29','s12','wave33','r41','r81'):
                u = trials[tag]
                bounds.append([*key,tag,*u[:,[0,1,4,5]].ravel(),*interval(u)])
            for f in FRACTIONS:
                def record(target,tag,*params):
                    z = pol(trials[tag],f)
                    target.append([*key,f,*params,*z,int(np.all(abs(z-CENTRE)<=LIMIT))])
                for tag,u in trials.items():
                    values.setdefault(tag,[]).append(pol(u,f))
                for tag,d in tags.items():
                    record(angles,tag,*RULES[d])
                for n in (*GRIDS,81):
                    record(steps,'r'+str(n),n)
                for tag in [*map(str,RUNS),'all','r21']:
                    record(rotations,tag,tag)
        stability.extend(compare(values,model))
    for name,fields,table in [
        ('angles',KEY+'degree spins V R match',angles),
        ('steps',KEY+'radii V R match',steps),
        ('rotations',KEY+'run V R match',rotations),
        ('bounds',BOUND_FIELDS,bounds),
        ('stability','model before after cases medV maxV medR maxR flipsV flipsR within hits',stability)]:
        save(name+'.csv',fields,table,OUT)


if __name__=='__main__':
    evaluate()
