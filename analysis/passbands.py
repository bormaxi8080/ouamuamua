"""FORS2 transmission, finite-band quadrature and sensitivity of the 2I sign."""
from pathlib import Path
import argparse
import numpy as np
from astropy.io import fits
from validation_io import OUT,rows,save,sha,verify
from aggregate import material,optics,coarse

URL='https://www.eso.org/sci/facilities/paranal/instruments/fors/inst/Filters/'
SUN='sun_reference_stis_002.fits'
FILTERS={'V':'v_HIGH+114COLL_SR.ascii','R':'R_SPECIAL+76COLL_SR.ascii'}
RADII=[.08,.10,.12,.14,.16,.18,.20,.24,.28]


def quadrature(work):
    sun=fits.getdata(work/SUN)
    for band,name in FILTERS.items():
        a,t=np.loadtxt(work/name).T
        assert a.min()>=sun['WAVELENGTH'].min() and a.max()<=sun['WAVELENGTH'].max()
        assert (np.diff(a)>0).all()
        w=np.maximum(t,0)*a*np.interp(a,sun['WAVELENGTH'],sun['FLUX'])*np.gradient(a)
        w[[0,-1]]*=.5
        w/=w.sum()
        x=a/1e4
        yield [band,'mono',0,dict(V=.55,R=.65)[band],1]
        # Gaussian quadrature of the discrete photon distribution.
        q=np.linalg.qr(np.sqrt(w[:,None])*np.vander(x-x.mean(),3,increasing=True))[0]
        nodes,u=np.linalg.eigh(q.T@(x[:,None]*q))
        weights=u[0]**2
        for k in range(6):
            np.testing.assert_allclose(w@x**k,weights@nodes**k,rtol=1e-10)
        for i,(z,c) in enumerate(zip(nodes,weights)):
            yield [band,'band',i,z,c]


def scatter(work):
    index=material(work/'sil')
    for order in [10,8]:
        for shape in ['chain','tetra']:
            for r in rows('validation/nodes.csv'):
                lam=float(r['um'])
                mat=index(lam)
                big=coarse(mat,[18.06])[:,0]
                for a in (RADII if order==10 else RADII[::2]):
                    key=[shape,order,r['band'],r['filter'],r['node'],a]
                    cache=work/('phase-'+'-'.join(map(str,[*key,lam]))+'.npy')
                    if not cache.exists():
                        print(*key,flush=True)
                        pair=optics(shape,a,mat,lam,[18.06],order,8,individual=True)[[1,3],0]
                        np.save(cache,pair,allow_pickle=False)
                    pair=np.load(cache,allow_pickle=False)
                    assert pair.shape==(2,256) and np.isfinite(pair).all()
                    for n in [128,256]:
                        yield [*key,n,*pair[:,:n].mean(axis=1),*big]


def generate(work):
    urls={name:URL+name for name in FILTERS.values()}
    urls[SUN]='https://ssb.stsci.edu/trds/calspec/'+SUN
    if (OUT/'filters.csv').exists():verify(work,'filters.csv')
    save('filters.csv','file sha256 url',([name,sha(work/name),url] for name,url in urls.items()))
    save('nodes.csv','band filter node um weight',quadrature(work))
    save('scattering.csv','shape order band filter node radius rotations s p S P',scatter(work))

def mixtures():
    nodes={(r['band'],r['filter'],r['node']):float(r['weight']) for r in rows('validation/nodes.csv')}
    samples={}
    for r in rows('validation/scattering.csv'):
        key=r['shape'],int(r['order']),int(r['rotations']),r['filter'],r['band'],float(r['radius'])
        weight=nodes[r['band'],r['filter'],r['node']]
        samples[key]=samples.get(key,0)+weight*np.array([float(r[z]) for z in ('s','p','S','P')])
    for shape in ('chain','tetra'):
        for order,radii in [(8,RADII[::2]),(10,RADII[::2]),(10,RADII)]:
            x=np.asarray(radii)
            width=np.diff(np.r_[x[0],(x[:-1]+x[1:])/2,x[-1]])
            for n in (128,256):
                for rule in ('mono','band'):
                    for slope in (2.5,3.5,4.5):
                        for fraction in (.05,.2,.5):
                            result=[]
                            for band in 'VR':
                                a,b,c,d=np.average([samples[shape,order,n,rule,band,r] for r in radii],
                                                   weights=width*x**(2-slope),axis=0)
                                s,p=fraction*a+(1-fraction)*c,fraction*b+(1-fraction)*d
                                result.append(100*(s-p)/(s+p))
                            v,r=result
                            yield [shape,order,len(x),n,rule,slope,fraction,v,r,int(abs(v+1.05)<=.15 and abs(r+.82)<=.13)]


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--work',type=Path)
    work=p.parse_args().work
    if work:generate(work)
    save('polarisation.csv','shape order radii rotations filter slope fraction V R match',mixtures())
