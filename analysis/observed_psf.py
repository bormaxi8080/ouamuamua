"""Measure a MIRI point response and integrate the shifted annuli for ten features."""
import argparse
import csv
from pathlib import Path
import warnings

import numpy as np
from astropy.io import fits
from scipy.special import roots_legendre
from scipy.optimize import brentq
from psg_grid import ROOT, save, digest

STAR='https://stpubdata.s3.amazonaws.com/jwst/public/jw06607/L3/t/o109/jw06607-o109_t003_miri_ch1-'
FILES={6:('long','53aea700312addf57f13faeed8e14ed9a3c024c6ab5e7a12393daa08281021f0'),
       15:('medium','8aa6a0960e06d8ffb59e1cad66c0bbc1a1730bd0da02f6854cc5b5e833793320')}


def stamp(cube,lam):
    h=cube['SCI'].header
    wave=h['CRVAL3']+h['CDELT3']*(np.arange(h['NAXIS3'])+1-h['CRPIX3'])
    use=abs(wave-lam)<.008
    assert use.sum()>=18
    with warnings.catch_warnings():
        warnings.filterwarnings('ignore',message='All-NaN slice encountered')
        image=np.nanmedian(np.where(cube['DQ'].data[use]==0,cube['SCI'].data[use],np.nan),axis=0)
    image=image.astype(float)
    y,x=np.indices(image.shape,dtype=float)
    x*=3600*h['CDELT1']
    y*=3600*h['CDELT2']
    i=np.unravel_index(np.nanargmax(image),image.shape)
    cx,cy=x[i],y[i]
    for _ in range(5):
        r=np.hypot(x-cx,y-cy)
        background=np.nanmedian(image[(r>1.7)&(r<2.1)])
        f=np.maximum(0,np.nan_to_num(image-background))
        weight=f*(r<.45)
        cx,cy=(np.average(u,weights=weight) for u in [x,y])
    keep=(np.hypot(x-cx,y-cy)<=1.5)&(f>0)
    return x[keep]-cx,y[keep]-cy,f[keep]/f[keep].sum()


def integrate(visit,dx,dy,weights,step):
    # A point on a circle of radius b with a PSF shift d falls within R
    # for this fraction of angles. No extra Gaussian or pixel smoothing.
    b=np.arange(step/2,3,step)
    d=np.hypot(dx,dy)
    def disk(radius):
        with np.errstate(divide='ignore',invalid='ignore'):
            cosine=(b**2+d[:,None]**2-radius**2)/(2*d[:,None]*b)
        angle=np.where(d[:,None]==0,b<radius,np.arccos(np.clip(cosine,-1,1))/np.pi)
        return weights@angle
    inner,outer=disk(.5),disk(1.5)-disk(1)
    rh,delta=(2.202,1.799) if visit==6 else (2.541,1.826)
    x,w=roots_legendre(256)
    r=b[:,None]*(delta*149597870.7*np.pi/648000)/np.cos(np.pi/4*(x+1))
    decay=.85*82000*rh**2
    for length in (0,500,2000,10000):
        density=np.exp(-r/decay)
        if length:
            density=(density-np.exp(-r/length))*decay/(decay-length)
        col=(density@w)/(2*b)
        profile=col/np.interp(.25,b,col)
        def ratio(tau,profile=profile):
            flux=b*(-np.expm1(-tau*profile)/tau if tau else profile)
            return (flux@outer)/(5*(flux@inner))
        yield length,ratio


def main(path):
    with (ROOT/'data/audit/miri.csv').open() as f:
        lines={(int(r['visit']),float(r['centre_um']),float(r['r0'])):float(r['line_MJy_sr_nm'])
               for r in csv.DictReader(f)}
    pixels,results=[],[]
    for visit,(name,sha) in FILES.items():
        file=path/(name+'.fits')
        if digest(file.read_bytes())!=sha:raise ValueError('Check '+STAR+name+'_s3d.fits')
        with fits.open(file) as cube:
            for v,lam,start in lines:
                if visit!=v or start!=0:continue
                measured=lines[v,lam,1]/lines[v,lam,0]
                x,y,w=stamp(cube,lam)
                pixels.extend([v,lam,*pixel] for pixel in zip(x,y,w))
                d=np.hypot(x,y)
                ix=np.argsort(d)
                ee=d[ix[np.searchsorted(np.cumsum(w[ix]),[.5,.8])]]
                for length,ratio in integrate(v,x,y,w,.001):
                    tau=brentq(lambda t:ratio(t)-measured,0,10) if ratio(0)<=measured<=ratio(10) else ''
                    results.append([v,lam,*ee,length,measured,*(ratio(t) for t in (0,.3,1,3)),tau])
    save('psf.csv','visit um x_as y_as weight',pixels)
    save('blur.csv','visit um r50_as r80_as length_km measured thin tau03 tau1 tau3 tau_match',results)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('work',type=Path)
    main(parser.parse_args().work)
