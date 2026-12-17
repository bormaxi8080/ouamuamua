"""Replay the radius and rotation comparisons from stored intensities with NumPy."""
from itertools import product
import numpy as np
from calibration_io import ROOT, rows, save
from dust_integral import (CARBON, CENTRE, FRACTIONS, LIMIT, RADII, SEEDS, SHAPES,
                           SLOPES, interval, load, pol, project, weights)

RUNS = SEEDS+(5011,6029,7043,8089)
GRIDS = {5: RADII[::2], 9: RADII, 11: np.arange(8,29,2)/100,
         17: np.sort(np.r_[RADII,(RADII[1:]+RADII[:-1])/2]),
         21: np.arange(8,29)/100, 41: np.arange(16,57)/200}
MODELS = ('filter','system')
GROUPS = {'first':slice(4),'last':slice(4,None),'all':slice(None)}
BOUND_FIELDS = 'model shape carbon slope run vs vp vS vP rs rp rS rP vlo vhi rlo rhi lo hi'
KEY = 'model shape carbon slope fraction '


def read_grid(axis=False):
    stem = 'axis' if axis else 'spectrum'
    fields = 's12 p12 s24 p24 s40 p40 S P' if axis else 's p s128 p128 S P'
    records = iter(rows('radii/'+stem+'.csv'))
    layout = (65,41,2,8) if axis else (65,2,21,2,8,6)
    values = np.empty(layout)
    for idx in np.ndindex(*layout[:-1]):
        r = next(records)
        if axis:
            i,a,k = idx
        else:
            i,j,a,k,h = idx
            assert (r['shape'],int(r['seed']))==(SHAPES[j],RUNS[h])
        assert int(r['i'])==2*i and abs(float(r['um'])-(.34+.54*i/64))<1e-9
        assert (float(r['a']),float(r['carbon']))==(GRIDS[41 if axis else 21][a],CARBON[k])
        values[idx] = [float(r[z]) for z in fields.split()]
    assert next(records,None) is None
    assert np.isfinite(values).all() and values.min()>0
    return values


def indices(n,total):
    grid = GRIDS[n]
    pos = np.argmin(abs(GRIDS[total][None,:]-grid[:,None]),axis=1)
    np.testing.assert_allclose(GRIDS[total][pos],grid,atol=1e-13)
    return pos


def reference(old,new,ax):
    # Compare every channel and every shared wavelength at the original rotations.
    common = np.take(new,indices(9,21),axis=2)[:,:,:,:,:4]
    err = abs(common/old[::2]-1)
    assert err.max()<1e-6, "Common intensity grids disagree"
    large = np.take(ax,indices(21,41),axis=1)[...,6:]
    np.testing.assert_allclose(large,new[:,0,:,:,0,4:],rtol=1e-9)
    for i,j in product(range(65),range(2)):
        yield [2*i,SHAPES[j],*err[i,j].max(axis=(0,1,2))]


def average(sample,n,slope):
    # sample axes: band, radius, ... . Projected area multiplies the size law.
    grid = GRIDS[n]
    edges = np.r_[grid[0],(grid[1:]+grid[:-1])/2,grid[-1]]
    w = np.diff(edges)*grid**(2-slope)
    return np.average(np.take(sample,indices(n,sample.shape[1]),axis=1),axis=1,weights=w)


def folded(model,old,new,ax):
    curves = [{k:(nm,w) for k,nm,w in weights(b)}[model] for b in 'VR']
    def fold(src,n):
        stride = (len(src)-1)//(n-1)
        coef = [project(*c,n) for c in curves]
        return np.tensordot(coef,src[::stride],axes=1)
    return (fold(old,129),fold(old,65),fold(new,65),fold(new,33),fold(ax,65),fold(ax,33))


def compare(values,model):
    # Each paired difference holds all other discretisations fixed.
    pairs = [('old129','old65'),('old65','first'),('first','all'),('last','all'),
             ('wave33','all'),('half','all'),('r5','all'),('r9','all'),('r11','all'),
             ('r17','all'),('all','axis21'),('axis11','axis21'),('axis21','axis41'),
             ('n12','n24'),('n24','axis41'),('axis33wave','axis41')]
    for before,after in pairs:
        dest = values[after]
        src = values[before]
        assert dest.keys()<=src.keys()
        b = np.array(list(dest.values()))
        a = np.array([src[key] for key in dest])
        delta = abs(a-b)
        yield [model,before,after,len(b),*np.array([np.median(delta,axis=0),delta.max(axis=0)]).T.ravel(),
               *(a*b<0).sum(axis=0),np.all(delta<=.1*LIMIT,axis=1).sum(),
               np.all(abs(b-CENTRE)<=LIMIT,axis=1).sum()]


def evaluate(old,new,ax):
    steps,series,angles,bounds,singles,stability = [],[],[],[],[],[]
    for model in MODELS:
        orig,base,x,x33,y,y33 = folded(model,old,new,ax)
        values = {}
        for j,k,q in product(range(2),range(2),SLOPES):
            key = [model,SHAPES[j],CARBON[k],q]
            sizes = {n:average(x[:,j,:,k],n,q) for n in (5,9,11,17,21)}
            v = sizes[21]
            pools = {name:v[:,sl].mean(axis=1) for name,sl in GROUPS.items()}
            per_run = dict(zip(RUNS,v.transpose(1,0,2),strict=True))
            means = {name:average(data[:,j,:,k],9,q).mean(axis=1)
                     for name,data in [('old129',orig),('old65',base)]}
            means.update(pools)
            axes = {}
            if j==0:
                def axis(data,n,h):
                    channels = [2*h,2*h+1,2*h,2*h+1,6,7]
                    return average(data[:,:,k],n,q)[:,channels]
                axes = {(n,m):axis(y,n,h) for n,m,h in
                        [(11,40,2),(21,40,2),(41,12,0),(41,24,1),(41,40,2)]}
                means.update(axis21=axes[21,40],axis41=axes[41,40])
            for target,samples in [(bounds,means),(singles,per_run)]:
                for run,u in samples.items():
                    target.append([*key,run,*u[:,[0,1,4,5]].ravel(),*interval(u)])
            trials = dict(means)
            trials.update(wave33=average(x33[:,j,:,k],21,q).mean(axis=1),
                          half=pools['all'][:,[2,3,0,1,4,5]])
            trials.update({'r'+str(n):u.mean(axis=1) for n,u in sizes.items()})
            if j==0:
                trials.update(axis11=axes[11,40],n12=axes[41,12],n24=axes[41,24],
                              axis33wave=axis(y33,41,2))
            for f in FRACTIONS:
                def append_result(target,params,u):
                    z = pol(u,f)
                    target.append([*key,f,*params,*z,int(np.all(abs(z-CENTRE)<=LIMIT))])
                for tag,u in trials.items():
                    values.setdefault(tag,{})[j,k,q,f] = pol(u,f)
                for n,u in sizes.items():
                    append_result(steps,[n,*pol(u,f).std(axis=0,ddof=1)],u.mean(axis=1))
                for run,u in {**per_run,**pools}.items():
                    append_result(series,[run,*pol(u[:,[2,3,0,1,4,5]],f)],u)
                if j==0:
                    append_result(angles,[21,'sobol',2048],pools['all'])
                    for (n,m),u in axes.items():
                        append_result(angles,[n,'axis',m*m],u)
        stability.extend(compare(values,model))
    out = ROOT/'data/radii'
    for name,fields,table in [
        ('reference','i shape ds dp ds128 dp128 dS dP',reference(old,new,ax)),
        ('steps',KEY+'radii sdV sdR V R match',steps),
        ('series',KEY+'run V128 R128 V R match',series),
        ('angles',KEY+'radii method directions V R match',angles),
        ('bounds',BOUND_FIELDS,bounds),('singles',BOUND_FIELDS,singles),
        ('stability','model before after cases medV maxV medR maxR flipsV flipsR within hits',stability)]:
        save(name+'.csv',fields,table,out)


if __name__=='__main__':
    evaluate(load()[10,'grid'],read_grid(),read_grid(True))
