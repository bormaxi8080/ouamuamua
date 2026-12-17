"""Aperture and pipeline sensitivity of NRS2 line-shape amplitudes, not production rates."""
import argparse
import csv
import io
import warnings
import zipfile
from itertools import product
from pathlib import Path
import numpy as np
from astropy.io import fits
from astropy.wcs import WCS
from astropy.coordinates import SkyCoord

from methane_weights import DATA, write
from reduce_nrs2 import VISITS, checksum
from jwst_audit import centre

OFFSETS = [(0,0),(-1,0),(1,0),(0,-1),(0,1)]


def load(path):
    with fits.open(path) as hd:
        h=hd['SCI'].header
        w=h['CRVAL3']+(np.arange(h['NAXIS3'])+1-h['CRPIX3'])*h['CDELT3']
        use=(w>=4.17)&(w<=5.10)
        assert h['BUNIT']=='MJy/sr' and h['CUNIT3']=='um'
        assert abs(3600*h['CDELT1']-.1)<1e-6
        assert abs(3600*h['CDELT2']-.1)<1e-6
        assert h['PC1_1']==-1 and h['PC2_2']==1 and h['PC1_2']==h['PC2_1']==0
        info=hd[0].header
        data=hd['SCI'].data[use].astype(float)
        sigma=hd['ERR'].data[use].astype(float)
        data[(hd['DQ'].data[use]&1)!=0]=np.nan
        x,y=centre(data)
        coord=WCS(h,naxis=2,fix=False).pixel_to_world(x,y)
        fields=[info[k] for k in ('CAL_VER','CRDS_CTX','S_IFUCUB')]
        return w[use],data,sigma,(x,y),[*fields,f'{coord.ra.deg:.12f}',f'{coord.dec.deg:.12f}']


def reference(cache):
    with (DATA/'audit/products.csv').open() as stream:
        products=list(csv.DictReader(stream))
    z=cache/'zen86.zip'
    if checksum(z)!=products[-1]['sha256']: raise ValueError(z)
    with zipfile.ZipFile(z) as archive:
        key,=[k for k in archive.namelist() if k.startswith('data/') and k.endswith('G395H-mask-CO-OCS.txt')]
        mask=np.loadtxt(io.BytesIO(archive.read(key)))
    spectra=[]
    grid=None
    for r in products[:5]:
        p=cache/r['file']
        if checksum(p)!=r['sha256']: raise ValueError(p)
        wave,data,_,(cx,cy),_=load(p)
        if grid is None:grid=wave
        assert np.allclose(wave,grid,rtol=0,atol=1e-7)
        y,x=np.indices(data.shape[1:])
        with warnings.catch_warnings():
            warnings.simplefilter('ignore',RuntimeWarning)
            spectra.append(np.nanmean(data[:,np.hypot(x-cx,y-cy)<7.5],axis=1))
    profile=np.nanmedian(spectra,axis=0)
    water=(wave>4.45)&(wave<=5.10)
    assert np.allclose(wave[water],mask[:,0],rtol=0,atol=1e-7)
    water[water]=mask[:,2]<1e-4
    bands={'CO2':(wave>=4.19)&(wave<=4.35),'H2O':water}
    templates={}
    for gas,ix in bands.items():
        xx=wave[ix]
        xx=2*(xx-xx.min())/np.ptp(xx)-1
        template=profile[ix]
        assert np.isfinite(template).all()
        # Keep the same absolute template scale for both baseline orders.
        templates[gas]=(ix,np.column_stack([template,np.ones_like(xx),xx,xx*xx,xx**3]))
    return wave,templates


def solve(a,y,s,order):
    use=np.isfinite(y)&np.isfinite(s)&(s>0)
    if use.mean()<.8:return None
    m=a[use,:order+2]/s[use,None]
    b=y[use]/s[use]
    coef,_,rank,_=np.linalg.lstsq(m,b,rcond=None)
    if rank!=order+2:return None
    chi=np.sum((m@coef-b)**2)/(len(b)-rank)
    return coef[0],np.sqrt(np.linalg.inv(m.T@m)[0,0]*chi),use.sum()


def measure_pair(pair,templates):
    # Require the same spectral channels and the same spatial offsets on both sides.
    results={}
    union=set().union(*(annulus(dx,dy) for dx,dy in OFFSETS))
    for u,v in sorted(union):
        columns=[]
        for w,img,sigma,(cx,cy),info in pair:
            x,y=cx+u,cy+v
            if not (0<=x<img.shape[2] and 0<=y<img.shape[1]):break
            columns.append((img[:,y,x],sigma[:,y,x]))
        if len(columns)!=2:continue
        common=np.logical_and.reduce([np.isfinite(y)&np.isfinite(e)&(e>0) for y,e in columns])
        for order in (2,3):
            estimates=[]
            for (y,e),(ix,design) in product(columns,templates.values()):
                fit=solve(design,np.where(common[ix],y[ix],np.nan),e[ix],order)
                if fit is None:break
                estimates.extend(fit)
            if len(estimates)==12:
                results[order,u,v]=estimates
    return results


def annulus(dx,dy):
    return {(u,v) for u in range(-18,19) for v in range(-18,19)
            if 16**2 <= (u-dx)**2+(v-dy)**2 < 18**2}


def analyse(cache,visits):
    wave,templates=reference(cache)
    pixels,summary,log=[],[],[]
    for visit in visits:
        pair=[]
        archive,=cache.glob(f'jw05094-o{visit:03d}_*nirspec_g395h*s3d.fits')
        replay,=cache.glob(f'replay{visit:03d}*s3d.fits')
        for path,version in [(archive,'3.0.0'),(replay,'1.20.2')]:
            loaded=load(path)
            w,_,_,(cx,cy),info=loaded
            assert np.allclose(w,wave,rtol=0,atol=1e-7)
            assert info[0]==version and info[2]=='COMPLETE'
            log.append([visit,cx,cy,*info])
            pair.append(loaded)
        coords=SkyCoord([r[-2] for r in log[-2:]],[r[-1] for r in log[-2:]],unit='deg')
        separation=coords[0].separation(coords[1]).arcsec
        if separation>=.1:raise ValueError(('Centres differ by at least one pixel',visit,separation))
        results=measure_pair(pair,templates)
        pixels.extend([visit,*k,*vals] for k,vals in results.items())
        for order in (2,3):
            for dx,dy in OFFSETS:
                aperture=annulus(dx,dy)
                keys=sorted((order,u,v) for u,v in aperture if (order,u,v) in results)
                if not keys: raise ValueError((visit,order,dx,dy))
                c,w,r,s=np.mean([results[k] for k in keys],axis=0)[[0,3,6,9]]
                summary.append([visit,order,dx,dy,len(aperture),len(keys),c,w,r,s,
                                100*(r/c-1),100*(s/w-1),100*(r*w/(s*c)-1)])
    write('cube_centers.csv','visit x y version context cube ra_deg dec_deg',log)
    write('pixels.csv','visit order x y co2 err_c nc water err_w nw co2_old err_c_old nc_old water_old err_w_old nw_old',pixels)
    write('ring.csv','visit order dx dy total paired co2 water co2_old water_old change_c_pct change_w_pct ratio_change_pct',summary)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache', type=Path)
    args=parser.parse_args()
    analyse(args.cache,VISITS)
