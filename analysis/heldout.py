"""Predict the error on a separate G235H continuum interval before fitting water."""
import argparse
from pathlib import Path
import warnings
from astropy.io import fits
import numpy as np
from scipy.linalg import solve_triangular
from validation_io import save,rows,check
from kernel_errors import residuals,correlation
from dithers import locate
from water_columns import SCALE,Grid,production

LAGS=8


def noise(data,err,wl):
    result=np.zeros_like(data)
    x=np.polynomial.legendre.legvander((wl-2.4975)/.0175,2)
    missing=[]
    for i,y in enumerate(data.T):
        keep=np.isfinite(y)
        if keep.sum()<50:
            missing.append(i)
            continue
        fit=x[keep]/err[keep,i,None]
        f=y[keep]/err[keep,i]
        residual=f-fit@np.linalg.lstsq(fit,f,rcond=None)[0]
        result[keep,i]=residual/np.sqrt(keep.sum()-3)
    return result,missing


def extract(work):
    meta,profiles,matrix=[],[],[]
    for r in rows('repeat/inputs.csv'):
        if r['visit']!='5':continue
        pos=int(r['position'])
        with fits.open(check(work/r['file'],r['sha256'])) as hd:
            h=hd['SCI'].header
            assert hd[0].header['CAL_VER']=='3.0.0' and hd[0].header['CRDS_CTX']=='jwst_1584.pmap'
            assert abs(h['CDELT2']*3600-.1)<1e-5 and h['BUNIT']=='MJy/sr'
            w=h['CRVAL3']+(np.arange(h['NAXIS3'])+1-h['CRPIX3'])*h['CDELT3']
            use=(w>2.48)&(w<2.759)
            w=w[use]
            im,err=[hd[k].data[use].astype(float)*SCALE for k in ('SCI','ERR')]
            im[((hd['DQ'].data[use]&1)>0)|~np.isfinite(err)|(err<=0)]=np.nan
        train=w<2.515
        with warnings.catch_warnings():
            warnings.simplefilter('ignore',RuntimeWarning)
            cx,cy=locate(np.nanmedian(im[train],axis=0))
        y,x=np.indices(im.shape[1:])
        dx,dy=x-cx,y-cy
        u=(np.arange(16)+.5)/16-.5
        area=sum(((dx+i)**2+(dy+j)**2<100).astype(float) for i in u for j in u)/256
        inside=area>0
        z,n=residuals(w[train],im[train],err[train],inside)
        rx,ry,rl=[correlation(a,b) for a,b in ((z[:,:,1:],z[:,:,:-1]),(z[:,1:],z[:,:-1]),(z[1:],z[:-1]))]
        spatial=rx**abs(np.subtract.outer(x[inside],x[inside]))*ry**abs(np.subtract.outer(y[inside],y[inside]))
        residual,missing=noise(im[train][:,inside],err[train][:,inside],w[train])
        meta.append([pos,cx,cy,train.sum(),inside.sum(),n,len(missing),rx,ry,rl])
        for part,mask in [('train',train),('test',(w>2.525)&(w<2.56)),('water',w>2.571)]:
            data=im[mask][:,inside]
            e=err[mask][:,inside]
            area_used=np.where(np.isfinite(data),area[inside],0.)
            coverage=area_used.sum(axis=1)/area.sum()
            assert coverage.min()>.85
            weight=area_used/area_used.sum(axis=1)[:,None]
            signal=np.nansum(weight*data,axis=1)
            a=np.where(weight>0,weight*e,0.)
            variance=(a*a).sum(axis=1)
            profiles.extend([pos,part,i,*row] for i,row in enumerate(zip(w[mask],signal,np.sqrt(variance),coverage)))
            space=a@spatial@a.T
            # Project the full training residual field through each channel's own footprint.
            b=a@residual.T
            for lag in range(LAGS+1):
                end=len(a)-lag
                joint=np.einsum('ij,ij->i',b[:end,:len(z)-lag],b[lag:,lag:])
                if lag==0:joint+=(a[:,missing]**2).sum(axis=1)
                # Bartlett window preserves positive semidefiniteness.
                taper=1-lag/(LAGS+1)
                joint=.9*taper*joint+(.1*variance if lag==0 else 0)
                ar=taper*np.diag(space,lag)*rl**lag
                matrix.extend([pos,part,lag,i,c,d] for i,(c,d) in enumerate(zip(ar,joint)))
    save('training.csv','position cx cy channels cells complete skipped rx ry rl',meta)
    save('channels.csv','position part i um Jy sigma coverage',profiles)
    save('covariance.csv','position part lag start separable joint',matrix)


def continuum(w,y,c):
    poly=np.polynomial.legendre.legvander((w-w.mean())/.025,2)
    projection=np.eye(len(w))-poly@np.linalg.pinv(poly)
    residual=projection@y
    observed=np.linalg.norm(residual)
    model=np.sqrt(np.trace(projection@c))
    return observed/np.sqrt(len(w)),model/np.sqrt(len(w))


def evaluate():
    from collections import defaultdict
    spectra=defaultdict(list)
    matrices=defaultdict(list)
    for r in rows('validation/channels.csv'):spectra[r['position'],r['part']].append(r)
    for r in rows('validation/covariance.csv'):matrices[r['position'],r['part']].append(r)
    checks,water=[],[]
    stored={}
    for pos in '1234':
        scales={}
        for part in ['train','test','water']:
            w,y,s=np.array([[float(r[k]) for k in ('um','Jy','sigma')] for r in spectra[pos,part]]).T
            blocks={'diagonal':np.diag(s*s),'separable':np.zeros((len(w),len(w))),'joint':np.zeros((len(w),len(w)))}
            for r in matrices[pos,part]:
                i=int(r['start'])
                j=i+int(r['lag'])
                for k in ['separable','joint']:blocks[k][i,j]=blocks[k][j,i]=float(r[k])
            if part=='water':grid=Grid(w)
            else:stored[pos,part]=w,y,blocks
            for method,c in blocks.items():
                L=np.linalg.cholesky(c)
                def whiten(v):return solve_triangular(L,v,lower=True)
                if part=='water':
                    n,t,_,_,opr,q,chi,shift,flag=grid.fit(y,s,free=True,whiten=whiten)
                    water.append([pos,method,n,t,opr,q*production(1e18,0,10)*1e-27,chi,shift,flag])
                else:
                    observed,model=continuum(w,y,c)
                    if part=='train':scales[method]=observed/model
                    scale=scales[method]
                    checks.append([pos,part,method,len(w),observed*1e6,model*1e6,scale,observed/model,observed/model/scale])
    # Subtract at the same wavelengths to suppress features shared across pointings.
    from itertools import combinations
    pairs=[]
    for a,b in combinations('1234',2):
        scales={}
        for part in ['train','test']:
            w,x,ca=stored[a,part]
            v,y,cb=stored[b,part]
            assert np.allclose(w,v,rtol=0,atol=1e-8)
            for method in ca:
                cov=ca[method]+cb[method]
                L=np.linalg.cholesky(cov)
                u=solve_triangular(L,x-y,lower=True)
                poly=np.polynomial.legendre.legvander((w-w.mean())/.025,2)
                design=solve_triangular(L,poly,lower=True)
                res=u-design@np.linalg.lstsq(design,u,rcond=None)[0]
                factor=np.linalg.norm(res)/np.sqrt(len(u)-3)
                if part=='train':scales[method]=factor
                pairs.append([a,b,part,method,len(w)-3,factor,scales[method],factor/scales[method]])
    save('differences.csv','a b part method dof scatter scale calibrated',pairs)
    save('prediction.csv','position part method channels observed_uJy predicted_uJy scale raw calibrated',checks)
    save('gls.csv','position method channels T_K opr Q27 chi2_red shift_nm flags',water)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--work',type=Path)
    args=p.parse_args()
    if args.work:extract(args.work)
    evaluate()
