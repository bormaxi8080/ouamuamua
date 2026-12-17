"""Estimate separable noise correlations and propagate them through the water fit."""
import argparse
from pathlib import Path
import warnings
import numpy as np
from astropy.io import fits

from dithers import locate,aperture
from systematics_io import rows,save
from water_columns import SCALE,Grid,production

MODES=('drizzle','emsm','msm')


def correlation(a,b):
    sel=np.isfinite(a)&np.isfinite(b)
    values=np.corrcoef(a[sel],b[sel])[0,1]
    if not abs(values)<1:raise ValueError('Undefined correlation')
    return values


def residuals(w,im,err,inner):
    # Fit the smooth continuum in each fully sampled cell. Limit outliers to 4 robust deviations.
    idx=(w>2.48)&(w<2.56)
    ok=inner&np.isfinite(im[idx]).all(axis=0)
    x=np.polynomial.legendre.legvander((w[idx]-2.52)/.04,2)
    data=im[idx][:,ok]
    noise=(data-x@np.linalg.lstsq(x,data,rcond=None)[0])/err[idx][:,ok]
    noise-=np.median(noise,axis=0)
    mad=1.4826*np.median(abs(noise),axis=0)
    out=np.full_like(im[idx],np.nan)
    out[:,ok]=np.clip(noise/np.where(mad>0,mad,np.nan),-4,4)
    return out,int(ok.sum())


def extract(path,mode,pos):
    with fits.open(path) as hd:
        h=hd['SCI'].header
        assert hd[0].header['PATT_NUM']==pos and h['BUNIT']=='MJy/sr'
        assert abs(h['CDELT2']*3600-.1)<1e-6
        w=h['CRVAL3']+(np.arange(h['NAXIS3'])+1-h['CRPIX3'])*h['CDELT3']
        im,e=[hd[k].data.astype(float)*SCALE for k in ['SCI','ERR']]
        im[((hd['DQ'].data&1)>0)|~np.isfinite(e)|(e<=0)]=np.nan
    with warnings.catch_warnings():
        warnings.simplefilter('ignore',RuntimeWarning)
        center=locate(np.nanmedian(im[(w>2.48)&(w<2.52)],axis=0))
    y,x=np.indices(im.shape[1:])
    dx,dy=x-center[0],y-center[1]
    z,n=residuals(w,im,e,np.hypot(dx,dy)<10)
    if n<60:raise ValueError('Insufficient continuum coverage')
    rx=correlation(z[:,:,1:],z[:,:,:-1])
    ry=correlation(z[:,1:],z[:,:-1])
    rl=correlation(z[1:],z[:-1])
    use=(w>2.571)&(w<2.759)
    w,im,e=w[use],im[use],e[use]
    flux,sigma,coverage=aperture(im,e,center,10)
    # Propagate w^T C w through the true fractional aperture, including missing cells.
    u=(np.arange(16)+.5)/16-.5
    area=sum(((dx+i)**2+(dy+j)**2<100).astype(float) for i in u for j in u)/256
    ix=area>0
    wt=np.where(np.isfinite(im[:,ix]),area[ix],0.)
    wt/=wt.sum(axis=1)[:,None]
    a=wt*np.nan_to_num(e[:,ix])
    assert np.allclose(np.linalg.norm(a,axis=1),sigma,rtol=1e-8,atol=0)
    # Project the full separable covariance onto every pair of spectral channels.
    def offsets(j):return np.abs(np.subtract.outer(j,j))
    spatial=rx**offsets(x[ix])*ry**offsets(y[ix])
    projected=a@spatial@a.T
    without=a@a.T
    lag=offsets(np.arange(len(w)))
    kernels={'diagonal':np.diag(sigma**2),'space':np.diag(np.diag(projected)),
             'spectrum':without*rl**lag,'both':projected*rl**lag}
    fluxrows=[[mode,pos,*r] for r in zip(w,flux,sigma,np.sqrt(np.diag(projected)))]
    # Store the banded covariance, normalised by its own standard deviations. Beyond
    # the truncation the absolute correlations are bounded by |rl|^band.
    band=max(1,int(np.ceil(np.log(1e-7)/np.log(max(abs(rl),1e-9)))))
    arrays=[]
    for key in ['spectrum','both']:
        a=kernels[key]
        d=np.sqrt(np.diag(a))
        corr=a/d[:,None]/d[None,:]
        for k in range(1,min(band,len(d))):
            arrays.append([mode,pos,key,k,*np.diag(corr,k)])
    return [mode,pos,*center,n,coverage,rx,ry,rl,band],fluxrows,arrays


def build(work):
    settings,signals,terms=[],[],[]
    for mode in MODES:
        for pos in range(1,5):
            print(mode,pos,flush=True)
            meta,flux,diags=extract(work/f'{mode}-{pos}.fits',mode,pos)
            settings.append(meta)
            signals.extend(flux)
            for a,b,key,lag,*values in diags:
                terms.extend([a,b,key,lag,i,value] for i,value in enumerate(values))
    save('kernels.csv','kernel position cx cy cells coverage rx ry rl band',settings)
    save('spectra.csv','kernel position um Jy sigma sigma_xy',signals)
    save('lags.csv','kernel position kind lag start corr',terms)


def fits_with_errors(draws):
    from collections import defaultdict
    signals=defaultdict(list)
    diagonals=defaultdict(list)
    for r in rows('systematics/spectra.csv'):signals[r['kernel'],r['position']].append(r)
    for r in rows('systematics/lags.csv'):diagonals[r['kernel'],r['position'],r['kind']].append(r)
    for (mode,pos),channels in signals.items():
        w,flux,sig,spatial=np.array([[float(r[k]) for k in ['um','Jy','sigma','sigma_xy']] for r in channels]).T
        grid=Grid(w)
        assert grid.channels.all()
        factor=production(1e18,0,10)*1e-27
        def fit(f):
            _,t,_,_,opr,n,chi,shift,flag=grid.fit(f,sig,free=True)
            return [t,opr,n*factor,shift,chi,flag]
        base=fit(flux)
        rng=np.random.default_rng(20251222+int(pos))
        normals=rng.standard_normal((draws,len(w)))
        for key in ['diagonal','space','spectrum','both']:
            print(mode,pos,key,flush=True)
            matrix=np.eye(len(w))
            for r in diagonals[mode,pos,key]:
                i=int(r['start'])
                j=i+int(r['lag'])
                matrix[i,j]=matrix[j,i]=float(r['corr'])
            d=spatial if key in ('space','both') else sig
            noise=(normals@np.linalg.cholesky(matrix).T)*d
            results=np.array([fit(flux+n) for n in noise])
            errors=results[:,:3].std(axis=0,ddof=1)
            cor=np.corrcoef(results[:,:3].T)
            yield [mode,pos,key,len(w),draws,*base,*errors,cor[0,1],cor[0,2],cor[1,2],int(results[:,-1].sum())]


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--work',type=Path)
    args=p.parse_args()
    if args.work:build(args.work)
    save('uncertainty.csv','kernel position kind channels draws T_K opr Q27 shift_nm chi2 boundary sdT sdOPR sdQ corrTO corrTQ corrOQ flags',
         fits_with_errors(128))
