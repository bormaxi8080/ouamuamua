"""Test an external spectral width and a weak-pump, collisionally quenched water branch."""
import argparse
from pathlib import Path
import numpy as np
from scipy.signal import fftconvolve
from scipy.special import roots_legendre

from calibration_io import rows,check
from miri_response import save
from miri_overlap import STEP,REGIONS,load,points,masks
from single_miri import effective

RH=2.541235
DELTA=1.826427
SPEED=.8/np.sqrt(RH)
DISTANCE=DELTA*149597870.7*np.pi/648000  # km per arcsec
Q=1.05e27
B=.30
LIFETIME=82000*RH**2


def widths():
    values=[r for r in rows('miri/widths.csv') if r['line']=='H13-7' and r['flag']=='0']
    nominal=[float(r['width_nm']) for r in values if r['radius_nm']=='7' and r['weighted']=='0']
    assert len(nominal)==3
    return [('free',None),('nebula',np.median(nominal)),
            ('low',min(float(r['width_nm']) for r in values)),('high',max(float(r['width_nm']) for r in values))]


def forecast():
    for anchor in ('peak','track'):
        inputs={}
        for r in rows('miri/matched.csv'):
            if r['anchor']!=anchor:continue
            lam=float(r['line'])
            bands=inputs.setdefault((r['position'],r['region']),{})
            bands.setdefault(lam,[]).append([(float(r['um'])-lam)*1000,
                                             float(r['brightness'])-float(r['background']),float(r['step_nm'])])
        for bands in inputs.values():
            for line,a in bands.items():bands[line]=np.array(a).T
        for mode,width in widths():
            for row in effective(inputs,fixed_nm=width):
                yield [anchor,mode,*row]


def branches(work):
    source,=[r for r in rows('systematics/molecules.csv') if r['file']=='hit']
    for line in check(work/'hit',source['sha256']).read_text().splitlines():
        if line[67:82].strip()!='0 1 0' or line[82:97].strip()!='0 0 0':continue
        if line[97:112].split()!=['1','1','1']:continue
        yield [float(line[3:15]),float(line[25:35]),'_'.join(line[112:124].split()[:3])]


def aperture_weights(rho,n):
    # Adjoint convolution of each binary aperture with a fourfold-symmetrised PSF.
    # Preserve partial sky coverage and normalise each mean by its own area.
    x,y,w=np.array([[float(r[k]) for k in ('x_as','y_as','weight')] for r in rows('retrieval/psf.csv')
                    if r['visit']=='15' and r['um']=='6.391']).T
    centres,grids=load()
    h=STEP/n
    mid=int(np.ceil(np.hypot(x,y).max()/h))+1
    psf=np.zeros((2*mid+1,2*mid+1))
    for i in range(4):
        np.add.at(psf,(mid+np.rint(y/h).astype(int),mid+np.rint(x/h).astype(int)),w)
        x,y=-y,x
    psf/=psf.sum()
    weights={}
    for region in REGIONS:
        east,north=points(region,n)
        for anchor,name in [('c','peak'),('m','track')]:
            shared=masks(centres,grids,anchor,east,north)[-1]
            for kind in (['full',name] if name=='peak' else [name]):
                good=shared if kind!='full' else np.ones(len(east),bool)
                ap=np.zeros((24*n,24*n))
                ap[np.floor(north[good]/h).astype(int)+12*n,np.floor(east[good]/h).astype(int)+12*n]=1
                assert ap.sum()==good.sum()
                a=fftconvolve(ap/ap.sum(),psf,mode='full')
                axis=(np.arange(len(a))+.5-len(a)/2)*h
                # Subdivide the central 2×2 cells. Their native midpoint can be
                # farther from the nucleus than the radius of collisional quenching.
                centre=(abs(axis[:,None])<h)&(abs(axis[None,:])<h)
                assert centre.sum()==4
                fine=h*(np.arange(n)+.5)/n
                far=np.hypot(axis[:,None],axis)
                distance=np.r_[far[~centre],np.hypot(fine[:,None],fine).ravel()]
                mass=np.r_[a[~centre],np.full(n*n,a[centre].sum()/(n*n))]
                # Interpolate against a log-spaced radial profile.
                t=np.log(np.clip(distance,rho[0],rho[-1])/rho[0])/np.log(rho[1]/rho[0])
                j=np.clip(t.astype(int),0,len(rho)-2)
                f=np.clip(t-j,0,1)
                vec=np.bincount(j,weights=mass*(1-f),minlength=len(rho))
                vec+=np.bincount(j+1,weights=mass*f,minlength=len(rho))
                np.testing.assert_allclose(vec.sum(),1,atol=1e-9)
                weights[kind,region]=vec
    return weights


def radiance(rho,length,rate,A,tau,n):
    # Weak-pump limit: collisional de-excitation competes with spontaneous decay.
    # Integrate from the far side through shells of unequal angular weight.
    node,weight=roots_legendre(n)
    angles=node*np.pi/2
    r=DISTANCE*rho[:,None]/np.cos(angles)
    scale=SPEED*LIFETIME
    parent=np.exp(-r/scale)
    if length:parent=(parent-np.exp(-r/length))*scale/(scale-length)
    density=Q*parent/(4*np.pi*(r*1e5)**2*(SPEED*1e5))
    yield_factor=A/(A+rate*density)
    velocity=np.linspace(-SPEED-6*B,SPEED+6*B,129)
    profile=np.exp(-((velocity[None,:]-SPEED*np.sin(angles[:,None]))/B)**2)
    col=parent*(weight/2)[None,:]*(.25/rho[:,None])
    transparent=(col*yield_factor)@profile
    depth=tau*(col@profile)
    intensity=np.zeros_like(depth)
    for j in range(n):
        dt=tau*col[:,j,None]*profile[j]
        absorptance=-np.expm1(-dt)
        intensity+=absorptance*(yield_factor[:,j,None]/tau-intensity)
    if rate==0:
        np.testing.assert_allclose(intensity,-np.expm1(-depth)/tau,atol=1e-9)
    assert (intensity<=transparent+1e-9).all()
    return [np.trapezoid(v,velocity,axis=1) for v in (transparent,intensity)]


def solve():
    A=sum(float(r['A_s']) for r in rows('miri/branches.csv'))
    ref,=[r for r in rows('calibration/depth.csv') if r['visit']=='15' and r['um']=='6.391'
          and float(r['b_kms'])==B and r['rho_as']=='0.25']
    tau=float(ref['tau'])
    rho=np.geomspace(.00001,5,540)
    for n,samples in [(64,8),(128,16)]:
        weights=aperture_weights(rho,samples)
        for length in (0,500,2000):
            for k in (0,1e-10,1e-9):
                thin,full=radiance(rho,length,k,A,tau,n)
                for frame in ('full','peak','track'):
                    c,r=[weights[frame,reg] for reg in REGIONS]
                    yield [frame,n,samples,length,k,A,tau,(r@thin)/(c@thin),(r@full)/(c@full),
                           np.sqrt(Q*k/(4*np.pi*SPEED*1e5*A))/1e5]


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--work',type=Path)
    work=p.parse_args().work
    if work:save('branches.csv','wavenumber A_s lower',branches(work))
    save('excitation.csv','frame nodes samples km rate A_s tau thin ratio critical_km',solve())
    save('forecast.csv','anchor mode position region T width_nm shift_nm rms boundary measured predicted residual',forecast())
