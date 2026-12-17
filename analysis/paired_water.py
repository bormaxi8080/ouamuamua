"""Common-channel G235H comparison and empirical visit covariance for the 23 December ratio."""
from collections import defaultdict
from itertools import product
from pathlib import Path
import argparse

from astropy.io import fits
import numpy as np
from calibration_io import rows,save,check
from water_columns import NAME,SHA,extract,production,Grid,mean_spectrum,BANDS


def visits():
    groups=defaultdict(list)
    for row in rows('retrieval/quotient.csv'):
        groups[row['degree'],row['thin_CO2'],row['T_water']].append(row)
    draws=np.array(list(product(range(5),repeat=5)))
    for key,group in groups.items():
        assert len({r['visit'] for r in group})==5
        c,w=np.array([[float(r[k]) for r in group] for k in ['QC27','QW27']])
        cov=np.cov(c,w)
        ratio=c.mean()/w.mean()
        independent=cov[0,0]+ratio**2*cov[1,1]
        scale=1/(w.mean()*np.sqrt(5))
        boot=c[draws].mean(axis=1)/w[draws].mean(axis=1)
        yield [*key,c.mean(),w.mean(),cov[0,0],cov[1,1],cov[0,1],np.corrcoef(c,w)[0,1],ratio,
               np.mean(c/w),np.sqrt(independent)*scale,np.sqrt(independent-2*ratio*cov[0,1])*scale,
               *np.quantile(boot,[.16,.84]),len(boot)]


def spectra(path):
    with fits.open(path) as hd:
        h=hd[0].header
        assert h['S_IFUCUB']=='COMPLETE' and h['GRATING']=='G235H'
        p=hd['SCI'].header
        assert abs(p['PC1_1']+1)<.001 and abs(p['PC2_2']-1)<.001
        assert abs(p.get('PC1_2',0))<.001 and abs(p.get('PC2_1',0))<.001
        assert abs(p['CDELT1']*3600-.1)<1e-6
        info=[h['CAL_VER'],h['CRDS_CTX']]
    w,img,err,x,y=extract(path)
    cy,cx=np.argwhere((x==0)&(y==0))[0]
    assert 17<=cy<img.shape[1]-17 and 17<=cx<img.shape[2]-17
    sl=np.s_[:,cy-17:cy+18,cx-17:cx+18]
    return info+[cx,cy],w,img[sl],err[sl]


def correlations(version,residual):
    """Same-wavelength neighbours or same-pixel spectral lags after continuum projection."""
    for dx,dy,lag in [(0,0,k) for k in (1,2,4,8)]+[(1,0,0),(0,1,0),(1,1,0),(2,0,0),(0,2,0),(4,0,0),(0,4,0)]:
        a=residual[:35-dy,:35-dx,:residual.shape[2]-lag]
        b=residual[dy:,dx:,lag:]
        ok=np.isfinite(a)&np.isfinite(b)
        keep=ok.sum(axis=2)>=400
        def center(v):
            z=np.where(ok[keep],v[keep],np.nan)
            return np.nan_to_num(z-np.nanmean(z,axis=1,keepdims=True))
        c,d=center(a),center(b)
        rho=(c*d).sum(axis=1)/(np.linalg.norm(c,axis=1)*np.linalg.norm(d,axis=1))
        assert len(rho)>0 and np.isfinite(rho).all()
        yield [version,dx,dy,lag,len(rho),*np.quantile(rho,[.16,.5,.84])]


def compare(folder):
    old,=[p for p in folder.glob('water005*s3d.fits')]
    products=[spectra(check(folder/NAME,SHA)),spectra(old)]
    assert [info[0] for info,*_ in products]==['3.0.0','1.20.2']
    assert np.allclose(products[0][1],products[1][1],rtol=0,atol=1e-8)
    wave=products[0][1]
    grid=Grid(wave)
    valid=np.logical_and.reduce([np.isfinite(a)&np.isfinite(e)&(e>0) for _,_,a,e in products])
    y,x=np.indices((35,35))-17
    rad=np.hypot(x,y)
    pixels=(rad<18)&(valid[grid.channels].mean(axis=0)>=.9)
    mask=valid&pixels[None,:,:]
    solutions=[]
    lags=[]
    for info,_,a,e in products:
        img=np.where(mask,a,np.nan)
        err=np.where(mask,e,np.nan)
        shift=grid.fit(*mean_spectrum(img,err,(rad<7.5)&pixels),free=True)[-2]
        print(info,shift,pixels.sum(),flush=True)
        result=[]
        residual=np.full((35,35,grid.channels.sum()),np.nan)
        for i,j in zip(*np.where(pixels)):
            fit=grid.fit(img[:,i,j],err[:,i,j],shift,residuals=residual[i,j])
            assert fit is not None
            result.append([*info,x[i,j],y[i,j],*fit])
        solutions.append(result)
        lags.extend(correlations(info[0],residual))
    save("lags.csv","version dx dy lag pairs p16 median p84",lags)
    save('paired.csv','version context cx cy x y channels T_K No18 Np18 opr N18 chi2_red shift_nm boundary',
         solutions[0]+solutions[1])
    summarize()


def summarize():
    paired=rows('calibration/paired.csv')
    old,new=[[p for p in paired if p['version']==v] for v in ('1.20.2','3.0.0')]
    assert [(p['x'],p['y'],p['channels']) for p in new]==[(p['x'],p['y'],p['channels']) for p in old]
    x,y=np.array([[int(p[k]) for p in new] for k in ('x','y')])
    out=[]
    for lo,hi in [*BANDS,(0,10)]:
        mask=(np.hypot(x,y)>=lo)&(np.hypot(x,y)<hi)
        for k in ('T_K','opr','Q27'):
            def values(data):
                z=np.array([float(p['N18' if k=='Q27' else k]) for p in data])[mask]
                return production(z*1e18,lo,hi)*1e-27 if k=='Q27' else z
            a,b=values(old),values(new)
            delta=b-a
            coords=list(zip(x[mask],y[mask]))
            for size in [1,2,4,6]:
                # Same blocks for both reductions. Vary the origin of the square tiling.
                errors=[]
                for i,j in product(range(size),repeat=2):
                    sums=defaultdict(float)
                    for (xx,yy),diff in zip(coords,delta-delta.mean()):
                        sums[(xx+i)//size,(yy+j)//size]+=diff
                    n=len(sums)
                    if n>1:errors.append(np.linalg.norm(list(sums.values()))*np.sqrt(n/(n-1))/len(a))
                out.append([lo,hi,k,size,len(a),a.mean(),b.mean(),delta.mean(),np.median(errors),
                            min(errors),max(errors),np.cov(a,b)[0,1],np.corrcoef(a,b)[0,1],len(errors)])
    save('blocks.csv','lo hi quantity block n replay archive delta se low high covariance corr tilings',out)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--work',type=Path)
    args=p.parse_args()
    save('visits.csv','degree thin T_K co2 water var_c var_w cov corr ratio mean_ratio naive paired p16 p84 samples',visits())
    if args.work:compare(args.work)
    elif any(r.name=='paired.csv' for r in (Path(__file__).resolve().parents[1]/'data/calibration').iterdir()):summarize()
