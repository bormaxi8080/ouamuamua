"""Pointing-by-pointing sensitivity in JWST stage-2 NIRSpec data."""
import argparse
from pathlib import Path
import subprocess
import warnings

import numpy as np
from astropy.io import fits
from scipy.ndimage import gaussian_filter
from scipy.optimize import least_squares
from calibration_io import check,rows,sha
from repeat_io import save,OUT
from water_columns import Grid,production,SCALE

BASE='https://stpubdata.s3.amazonaws.com/jwst/public/jw05094/'
VISITS=(5,7,71,72,73,74)


def inputs(folder,download):
    manifest={r['file']:r for r in rows('repeat/inputs.csv')} if (OUT/'inputs.csv').exists() else {}
    sources=[]
    for visit in VISITS:
        for pos in range(1,5):
            group=f'jw05094{visit:03d}001'
            name=f'{group}_02101_{pos:05d}_nrs{2 if visit==5 else 1}_s3d.fits'
            url=BASE+group+'/'+name
            path=folder/name
            if download and not path.exists():
                subprocess.run(['curl','-fsS','--retry','2',url,'-o',str(path)],check=True)
            if manifest:check(path,manifest[name]['sha256'])
            with fits.open(path) as hd:
                h=hd[0].header
                assert h['CAL_VER']=='3.0.0' and h['CRDS_CTX']=='jwst_1584.pmap'
                assert h['PATT_NUM']==pos and h['S_IFUCUB']=='COMPLETE'
                sources.append([visit,pos,h['DATE-BEG'],name,sha(path),url])
                p=hd['SCI'].header
                assert p['BUNIT']=='MJy/sr' and abs(p['CDELT2']*3600-.1)<1e-5
                x=p['CRVAL3']+(np.arange(p['NAXIS3'])+1-p['CRPIX3'])*p['CDELT3']
                keep=(x>2.45)&(x<2.77) if visit==5 else (x>3.15)&(x<3.38)
                im,e=[hd[k].data[keep].astype(float)*SCALE for k in ('SCI','ERR')]
                bad=((hd['DQ'].data[keep]&1)>0)|~np.isfinite(e)|(e<=0)
                im[bad]=np.nan
                yield visit,pos,x[keep],im,e
    save('inputs.csv','visit position utc file sha256 url',sources)


def locate(image):
    y,x=np.indices(image.shape)
    inner=np.hypot(y-image.shape[0]//2,x-image.shape[1]//2)<8
    smooth=gaussian_filter(np.nan_to_num(image)*inner,1)
    j,i=np.unravel_index(smooth.argmax(),image.shape)
    mask=(np.hypot(y-j,x-i)<6)&np.isfinite(image)
    data=image[mask]/np.median(image[mask])
    # Robust radial profile with a constant sky. No extrapolation to the detector edges.
    def residual(p):
        a,b,peak,width,power,sky=p
        r2=(x[mask]-a)**2+(y[mask]-b)**2
        return sky+peak*(1+r2/width**2)**(-power)-data
    fit=least_squares(residual,[i,j,3,1,.6,.1],loss='soft_l1',f_scale=.06,
                      bounds=([i-2,j-2,0,.3,.1,-2],[i+2,j+2,20,5,3,2]))
    assert fit.success and not np.any(fit.active_mask[:2])
    return fit.x[:2]


def aperture(image,error,center,radius):
    y,x=np.indices(image.shape[1:])
    dx,dy=x-center[0],y-center[1]
    u=(np.arange(16)+.5)/16-.5
    area=sum(((dx+i)**2+(dy+j)**2<radius**2).astype(float) for i in u for j in u)/256
    w=np.where(np.isfinite(image),area,0.)
    total=w.sum(axis=(1,2))
    assert total.min()>.85*area.sum()
    weight=w/total[:,None,None]
    return (np.nansum(weight*image,axis=(1,2)),np.sqrt(np.nansum((weight*error)**2,axis=(1,2))),
            total.min()/area.sum())


def water(pos,w,im,e,centres):
    grid=Grid(w)
    def fitted(flux,err):
        k,t,_,_,opr,n,chi,shift,flag=grid.fit(flux,err,free=True)
        return [t,opr,production(n*1e18,0,10)*1e-27,chi,shift,flag]
    for name,c in centres:
        flux,sig,coverage=aperture(im,e,c,10)
        result=fitted(flux,sig)
        yield [pos,name,*c,coverage,*result],flux,sig,fitted


def maps(pos,w,im,e,c,shift):
    from scipy.ndimage import map_coordinates
    grid=Grid(w)
    y,x=np.mgrid[-9:10,-9:10]
    inside=x*x+y*y<100
    y,x=y[inside],x[inside]
    center=np.rint(c).astype(int)
    # Fit native spectra first. Interpolate fitted maps, never interpolate across wavelengths.
    params=np.full((3,21,21),np.nan)
    for i,j in np.ndindex(21,21):
        a,b=center[1]+i-10,center[0]+j-10
        fit=grid.fit(im[:,a,b],e[:,a,b],shift)
        if fit is not None and not fit[-1]:
            params[:,i,j]=fit[1],fit[4],production(fit[5]*1e18,0,10)*1e-27
    for label,offset in [('integer',np.zeros(2)),('profile',c-center)]:
        target=[y+10+offset[1],x+10+offset[0]]
        values=np.array([map_coordinates(layer,target,order=1) for layer in params])
        for a,b,vector in zip(x,y,values.T):
            if np.isfinite(vector).all():yield [pos,label,a,b,*vector]


def summarize():
    from itertools import combinations
    estimates=rows('repeat/water.csv')
    draws=rows('repeat/draws.csv')
    pixels=rows('repeat/cells.csv')
    blocks=rows('calibration/blocks.csv')
    for key in ('T_K','opr','Q27'):
        series=lambda name:np.array([float(r[key]) for r in estimates if r['center']==name])
        ref=series('profile')
        sig=[np.std([float(r[key]) for r in draws if r['position']==str(p)],ddof=1) for p in range(1,5)]
        field={(r['position'],r['center'],int(r['x']),int(r['y'])):float(r[key]) for r in pixels}
        coords=set((x,y) for _,_,x,y in field)
        groups=[(str(p),m) for m in ['profile','integer'] for p in range(1,5)]
        common=sorted((x,y) for x,y in coords if all((p,m,x,y) in field for p,m in groups))
        cube=np.array([[field[p,m,x,y] for x,y in common] for p,m in groups])
        rms=[np.mean([np.mean((a-b)**2) for a,b in combinations(data,2)])**.5 for data in [cube[:4],cube[4:]]]
        old,=[float(r['se']) for r in blocks if (r['quantity'],r['lo'],r['hi'],r['block'])==(key,'0','10','4')]
        yield [key,ref.mean(),ref.std(ddof=1),np.median(sig),max(abs(ref-series('integer'))),
               max(abs(ref-series('alternate'))),len(common),*rms,cube[:4].mean(axis=1).std(ddof=1),old]


def main(folder,download):
    output,mc,methane,cells=[],[],[],[]
    for visit,pos,w,im,e in inputs(folder,download):
        with warnings.catch_warnings():
            warnings.simplefilter('ignore',RuntimeWarning)
            centres=[]
            for left,right in ([(2.48,2.52),(2.52,2.56)] if visit==5 else [(3.20,3.24),(3.34,3.38)]):
                centres.append(locate(np.nanmedian(im[(w>=left)&(w<right)],axis=0)))
        c,d=centres
        choices=[('profile',c),('integer',np.rint(c)),('alternate',d)]
        print(visit,pos,c,d,flush=True)
        if visit==5:
            use=(w>=2.57)&(w<=2.76)
            for rec,flux,sig,fit in water(pos,w[use],im[use],e[use],choices):
                output.append(rec)
                if rec[1]=='profile':
                    cells.extend(maps(pos,w[use],im[use],e[use],c,rec[-2]))
                    rng=np.random.default_rng(20251222+pos)
                    for i in range(128):
                        mc.append([pos,i,*fit(flux+rng.normal(size=len(sig))*sig,sig)])
        else:
            target=3.31495139
            j=np.argmin(abs(w+.000399-target))
            assert abs(w[j]+.000399-target)<1e-8
            window=slice(j-5,j+6)
            for name,centre in choices:
                flux,err,cov=aperture(im[window],e[window],centre,7.5)
                for i,(x,y,s) in enumerate(zip(w[window],flux,err)):
                    methane.append([visit,pos,name,*centre,cov,i-5,x,x+.000399,y*1e6,s*1e6])
    fields='T_K opr Q27 chi2 shift_nm boundary'
    save('water.csv','position center cx cy coverage '+fields,output)
    save('draws.csv','position draw '+fields,mc)
    save('cells.csv','position center x y T_K opr Q27',cells)
    save('scatter.csv','quantity mean sd noise rounded alternate common rms_profile rms_integer maps_sd block4',summarize())
    save('methane.csv','visit position center cx cy coverage offset native_um um raw_uJy err_uJy',methane)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder',type=Path)
    p.add_argument('--download',action='store_true')
    args=p.parse_args()
    main(args.folder,args.download)
