"""Comet-centred MIRI photometry using fractional areas on the same sky in all four exposures."""
import argparse
from pathlib import Path

from astropy.io import fits
from astropy.wcs import WCS
import numpy as np

from calibration_io import check,rows
from miri_response import save
from single_miri import cube,locate,area,LINES

BANDS=LINES[15]
POSITIONS=range(1,5)
STEP=.13
REGIONS={'core':(0.,.5),'ring':(1.,1.5)}


def reference(header):
    # Extract the spatial TAN axes without approximating the spectral WAVE-TAB axis.
    h=header
    assert [h['CTYPE1'],h['CTYPE2']]==['RA---TAN','DEC--TAN']
    np.testing.assert_allclose([[h[f'PC{i}_{j}'] for j in (1,2,3)] for i in (1,2)],[[-1,0,0],[0,1,0]])
    wcs=WCS(naxis=2)
    for key in ['crpix','crval','ctype','cdelt']:
        setattr(wcs.wcs,key,[h[key.upper()+str(i)] for i in (1,2)])
    wcs.wcs.pc=np.diag([-1.,1.])
    np.testing.assert_allclose(wcs.wcs.cdelt*3600,STEP,atol=1e-7)
    return [float(z) for z in wcs.world_to_pixel_values(h['MT_RA'],h['MT_DEC'])]


def extract(work):
    centres=[]
    sky=[]
    images={}
    for r in rows('validation/miri_files.csv'):
        path=check(work/r['file'],r['sha256'])
        x,a,step=cube(path)
        assert step==STEP
        if int(r['visit'])==16:
            sky.append((x,np.nanmedian(a,axis=(1,2))))
            continue
        pos=int(r['position'])
        h=fits.getheader(path,extname='SCI')
        cx,cy=locate(x,a)
        mx,my=reference(h)
        centres.append([pos,cx,cy,mx,my,(cx-mx)*step,(my-cy)*step,h['MT_RA'],h['MT_DEC']])
        assert np.hypot(mx-cx,my-cy)<5
        images[pos]=x,a
    save('centres.csv','position cx cy mx my east_as north_as mt_ra mt_dec',centres)
    blanks=[]
    pixels=[]
    for lam in BANDS:
        use=abs(x-lam)<=.010
        wave=x[use]
        widths=np.gradient(x)[use]*1000
        offset=(wave-lam)*1000
        assert len(sky)==2 and all(np.array_equal(x,w) for w,_ in sky)
        blanks.append([lam,*[area(offset,b[use],widths) for _,b in sky]])
        for pos,(w,a) in images.items():
            assert np.array_equal(w,x)
            yy,xx=np.where(np.all(np.isfinite(a[use]),axis=0))
            spec=a[use][:,yy,xx]
            # Apply the same linear operator to each pixel as to the mean spectrum.
            weights=np.array([area(offset,v,widths) for v in np.eye(len(wave))])
            power=weights@spec
            pixels.extend([pos,lam,i,j,flux] for i,j,flux in zip(xx,yy,power))
    save('blanks.csv','line first second',blanks)
    save('pixels.csv','position line x y integral',pixels)
    return images,sky


def load():
    centres=rows('miri/centres.csv')
    grids=np.full((len(BANDS),4,64,64),np.nan)
    for r in rows('miri/pixels.csv'):
        grids[BANDS.index(float(r['line'])),int(r['position'])-1,int(r['y']),int(r['x'])]=float(r['integral'])
    return centres,grids


def points(region,n):
    lo,hi=REGIONS[region]
    # East and north are positive. Use midpoint quadrature of the sky solid angle.
    side=int(np.ceil(hi/STEP))*n
    axis=(np.arange(-side,side)+.5)*STEP/n
    east,north=np.meshgrid(axis,axis)
    d=np.hypot(east,north)
    keep=(d>=lo)&(d<hi)
    return east[keep],north[keep]


def masks(centres,grids,anchor,east,north):
    xy=np.array([[float(r[anchor+'x']),float(r[anchor+'y'])] for r in centres])
    x=np.floor(xy[:,0,None]-east/STEP+.5).astype(int)
    y=np.floor(xy[:,1,None]+north/STEP+.5).astype(int)
    assert x.min()>=0 and y.min()>=0 and x.max()<64 and y.max()<64
    samples=grids[:,np.arange(4)[:,None],y,x]
    # Use every wavelength window, even for each position alone, to isolate the spatial selection.
    valid=np.isfinite(samples).all(axis=0)
    shared=valid.all(axis=0)
    assert shared.any()
    return x,y,samples,valid,shared


def compute(images=None,sky=None):
    centres,grids=load()
    blanks=rows('miri/blanks.csv')
    spectra=[]
    records=[]
    tiles=[]
    for n in [4,8,16]:
        for anchor,name in [('c','peak'),('m','track')]:
            measurements={}
            for region in REGIONS:
                east,north=points(region,n)
                x,y,values,valid,shared=masks(centres,grids,anchor,east,north)
                if n==16:
                    # Coarsen only the visual map. Each row contains actual subpixel counts.
                    ix,iy=[np.floor(z/STEP+12).astype(int) for z in (east,north)]
                    for k in np.unique(24*iy+ix):
                        test=24*iy+ix==k
                        tiles.append([name,region,k%24,k//24,test.sum(),shared[test].sum(),
                                      *valid[:,test].sum(axis=1)])
                for p in POSITIONS:
                    i=p-1
                    for kind,mask in [('own',valid[i]),('common',shared)]:
                        v=values[:,i][:,mask].mean(axis=1)
                        for j,lam in enumerate(BANDS):
                            measurements[p,kind,region,lam]=(len(east),int(mask.sum()),v[j])
                            if n!=16 or kind!='common' or images is None:continue
                            w,a=images[p]
                            use=abs(w-lam)<=.010
                            ids,count=np.unique(y[i,mask]*64+x[i,mask],return_counts=True)
                            intensity=np.average(a[use][:,ids//64,ids%64],axis=1,weights=count)
                            bg=np.mean([z[use] for _,z in sky],axis=0)
                            step=np.gradient(w)[use]*1000
                            np.testing.assert_allclose(area((w[use]-lam)*1000,intensity,step),v[j],atol=2e-7)
                            spectra.extend([name,p,lam,region,*row] for row in zip(w[use],step,intensity,bg))
            for lam,blank in zip(BANDS,blanks):
                assert lam==float(blank['line'])
                b1,b2=map(float,[blank['first'],blank['second']])
                for p in POSITIONS:
                    for kind in ['own','common']:
                        nc,mc,u=measurements[p,kind,'core',lam]
                        nr,mr,v=measurements[p,kind,'ring',lam]
                        for field,bg in [('both',(b1+b2)/2),('first',b1),('second',b2),('none',0)]:
                            core,ring=u-bg,v-bg
                            records.append([n,name,kind,p,lam,field,mc,nc,mr,nr,mc/nc,mr/nr,
                                            core,ring,ring-core,ring/core,int(min(core,ring)>0)])
    save('overlap.csv','samples anchor mask position line sky used_core total_core used_ring total_ring f_core f_ring core ring difference ratio positive',records)
    save('tiles.csv','anchor region col row total common p1 p2 p3 p4',tiles)
    if images is not None:
        save('matched.csv','anchor position line region um step_nm brightness background',spectra)


def stress():
    """Repeat the sign test with no dependence on the other five windows."""
    centres,grids=load()
    index=BANDS.index(6.391)
    for n in (8,16,32,64):
        for anchor,name in [('c','peak'),('m','track')]:
            for mode in ['all','single']:
                bands=grids if mode=='all' else grids[index:index+1]
                result=[]
                for region in REGIONS:
                    east,north=points(region,n)
                    _,_,v,_,mask=masks(centres,bands,anchor,east,north)
                    flux=v[index if mode=='all' else 0][:,mask].mean(axis=1)
                    result.append((mask.mean(),flux))
                (fc,c),(fr,r)=result
                for i,diff in enumerate(r-c):
                    yield [n,name,mode,i+1,fc,fr,diff]


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--work',type=Path)
    folder=p.parse_args().work
    if folder:compute(*extract(folder))
    else:compute()

    save('stability.csv','samples anchor windows position f_core f_ring difference',stress())
