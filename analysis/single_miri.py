"""Repeat the MIRI extraction before combining positions. Predict the withheld blend."""
import argparse
from pathlib import Path
import warnings

from astropy.io import fits
import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.optimize import least_squares
from validation_io import save,rows,verify,sha,OUT
from jwst_audit import LINES

TRAIN=(6.117,6.185)
TEST=6.391


def manifest(work):
    for path in sorted(work.glob('jw09442*mirifushort_s3d.fits')):
        with fits.open(path) as h:
            f=h[0].header
            if int(f['OBSERVTN']) not in [15,16]:continue
            yield [path.name,sha(path),'https://stpubdata.s3.amazonaws.com/jwst/public/jw09442/'+
                   path.name.split('_')[0]+'/'+path.name,*[f[k] for k in
                   ['OBSERVTN','PATT_NUM','TARGPROP','DATE-BEG','CAL_VER','CRDS_CTX']]]


def cube(path):
    with fits.open(path) as h:
        hdr=h['SCI'].header
        assert hdr['CTYPE3']=='WAVE-TAB' and hdr['BUNIT']=='MJy/sr'
        x=h['WCS-TABLE'].data[0][0].ravel().astype(float)
        sel=(x>6)&(x<6.54)
        assert np.all(np.diff(x[sel])>0)
        a=h['SCI'].data[sel].astype(float)
        a[(h['DQ'].data[sel]&1)!=0]=np.nan
        return x[sel],a,round(abs(hdr['CDELT1'])*3600,5)


def locate(x,a):
    pixels=a[(x>6.21)&(x<6.31)]
    with warnings.catch_warnings():
        warnings.simplefilter('ignore',RuntimeWarning)
        image=np.nanmedian(pixels,axis=0)
    ok=np.isfinite(pixels).mean(axis=0)>.8
    med=np.nanmedian(image[ok])
    smooth=gaussian_filter(np.where(ok,image-med,0),1)
    cy,cx=np.unravel_index(smooth.argmax(),image.shape)
    y,x=np.indices(image.shape)
    w=np.maximum(smooth,0)*(np.hypot(x-cx,y-cy)<3.5)
    return np.average(x,weights=w),np.average(y,weights=w)


def channels(work):
    files=rows('validation/miri_files.csv')
    sky=[cube(work/r['file']) for r in files if int(r['visit'])==16]
    for r in files:
        if int(r['visit'])!=15:continue
        x,a,step=cube(work/r['file'])
        assert len(sky)==2 and all(np.array_equal(x,t[0]) for t in sky)
        bg=[np.nanmedian(t[1],axis=(1,2)) for t in sky]
        cx,cy=locate(x,a)
        ygrid,xgrid=np.indices(a.shape[1:])
        for centre,dx,dy in [('base',0,0),('right',1,0),('left',-1,0),('up',0,1),('down',0,-1)]:
            radius=np.hypot(xgrid-cx-dx,ygrid-cy-dy)*step
            yy,xx=np.mgrid[-15:a.shape[1]+15,-15:a.shape[2]+15]
            full=np.hypot(xx-cx-dx,yy-cy-dy)*step
            for lam in LINES[15]:
                use=abs(x-lam)<=.010
                params=[]
                for lo,hi in [(0,.5),(1,1.5)]:
                    aperture=(radius>=lo)&(radius<hi)
                    total=np.count_nonzero((full>=lo)&(full<hi))
                    group=a[use][:,aperture]
                    valid=np.isfinite(group).all(axis=0)
                    assert valid.sum()>=5
                    params.extend([valid.sum(),valid.sum()/total,group[:,valid].mean(axis=1)])
                n,fc,core,m,fr,ring=params
                for j,i in enumerate(np.flatnonzero(use)):
                    yield [r['position'],centre,cx+dx,cy+dy,lam,n,fc,m,fr,x[i],np.gradient(x)[i]*1000,
                           core[j],ring[j],bg[0][i],bg[1][i]]


def area(x,y,step):
    wing=abs(x)>=6
    line=abs(x)<=4
    assert line.sum()>=8 and wing.sum()>=7
    return np.sum((y[line]-np.polyval(np.polyfit(x[wing],y[wing],1),x[line]))*step[line])


def extract():
    groups={}
    for r in rows('validation/miri_pixels.csv'):
        key=r['position'],r['centre'],float(r['line'])
        groups.setdefault(key,[]).append([float(r[k]) for k in ('um','step_nm','core','ring','blank1','blank2')])
    spectra={}
    results=[]
    for (p,c,lam),v in groups.items():
        x,step,core,ring,a,b=np.asarray(v).T
        for label,bg in [('none',0),('first',a),('second',b),('both',(a+b)/2)]:
            dx=(x-lam)*1000
            u,w=[area(dx,z-bg,step) for z in (core,ring)]
            results.append([p,c,lam,label,u,w,w/u,int(u>0 and w>0)])
            if c=='base' and label=='both':
                for aperture,y in [('core',core),('ring',ring)]:
                    spectra.setdefault((p,aperture),{})[lam]=(dx,y-bg,step)
    save('exposures.csv','position centre line sky core ring ratio positive',results)
    return spectra


def effective(spectra,*,fixed_nm=None):
    # Local convolution at 0.01 nm sampling. Empty PSG bins are exactly zero.
    from scipy.signal import fftconvolve
    pump=np.array([[float(r[k]) for k in ('T','um','ortho','para')] for r in rows('validation/pumping.csv')])
    axis=np.arange(-2000,2001)*.01
    offsets=np.arange(-900,901)*.01
    def curved(x,y):
        return y-np.polyval(np.polyfit(x,y,1),x)
    for temp in np.unique(pump[:,0]):
        _,wave,o,p=pump[pump[:,0]==temp].T
        dense=[]
        for line in (*TRAIN,TEST):
            k=np.rint((wave-line)*1e5).astype(int)
            valid=abs(k)<=2000
            v=np.zeros(axis.size)
            v[k[valid]+2000]=(.75*o+.25*p)[valid]
            dense.append(v)
        def blur(width):
            kernel=np.exp(-4*np.log(2)*offsets**2/(width**2-.1**2))
            return fftconvolve(dense,(kernel/kernel.sum())[None,:],mode='same',axes=1)
        for (pos,region),bands in spectra.items():
            data=np.concatenate([curved(*bands[line][:2]) for line in TRAIN])
            def fit(params,forecast=False):
                width,shift=params
                grid=blur(width)
                def evaluate(i,line):
                    return np.interp(bands[line][0]+shift,axis,grid[i])
                shape=np.concatenate([curved(bands[line][0],evaluate(i,line)) for i,line in enumerate(TRAIN)])
                amplitude=max(0,data@shape/(shape@shape))
                if not forecast:return data-amplitude*shape
                x,y,step=bands[TEST]
                return area(x,y,step),area(x,amplitude*evaluate(2,TEST),step)
            if fixed_nm is None:
                opt=least_squares(fit,[2.,0.],bounds=([1.,-1.],[4.,1.]))
                params=opt.x
            else:
                opt=least_squares(lambda shift:fit([fixed_nm,shift[0]]),[0.],bounds=(-1.,1.))
                params=[fixed_nm,opt.x[0]]
            assert opt.success
            obs,pred=fit(params,True)
            yield [pos,region,temp,*params,np.sqrt(np.mean(opt.fun**2)),int(any(opt.active_mask)),obs,pred,obs-pred]


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--work',type=Path)
    work=parser.parse_args().work
    if work:
        if (OUT/'miri_files.csv').exists():verify(work,'miri_files.csv')
        save('miri_files.csv','file sha256 url visit position target start pipeline context',manifest(work))
        save('miri_pixels.csv','position centre x y line n_core f_core n_ring f_ring um step_nm core ring blank1 blank2',channels(work))
    spectra=extract()
    save('effective.csv','position region T width_nm shift_nm rms boundary measured predicted residual',effective(spectra))
