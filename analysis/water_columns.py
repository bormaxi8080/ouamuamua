"""Joint temperature and spin fit in JWST/NIRSpec G235H, with tabulated PSG fluorescence."""
from pathlib import Path
import argparse
import warnings
from astropy.io import fits
import numpy as np
from scipy.integrate import quad
from scipy.optimize import least_squares

from psg_grid import OUT,T_WATER,Q_WATER,save,digest

NAME='jw05094-o005_t003_nirspec_g235h-f170lp_s3d.fits'
URL='https://stpubdata.s3.amazonaws.com/jwst/public/jw05094/L3/t/o005/'+NAME
SHA='a84e03aade932f225f2b4de882724b1610932f883470f38d45870c3914706bf8'
PIX=.1
ARC=np.pi/648000
DIST=1.8013*149597870700
BEAM=np.pi*(.75*ARC)**2
SCALE=BEAM*1e6   # MJy/sr -> Jy in the PSG beam
BANDS=[(0,3),(3,6),(6,10),(10,13),(13,16),(16,18)]


def read(path):
    if digest(path.read_bytes())!=SHA:raise ValueError('Unexpected G235H product')
    return extract(path)


def extract(path):
    with fits.open(path) as hd:
        h=hd['SCI'].header
        assert h['BUNIT']=='MJy/sr' and abs(h['CDELT2']*3600-PIX)<1e-6
        wave=h['CRVAL3']+(np.arange(h['NAXIS3'])+1-h['CRPIX3'])*h['CDELT3']
        image=hd['SCI'].data
        image[(hd['DQ'].data&1)!=0]=np.nan
        with warnings.catch_warnings():
            warnings.simplefilter('ignore',RuntimeWarning)
            center=np.nanmedian(image[(wave>2.18)&(wave<2.22)],axis=0)
        cy,cx=np.unravel_index(np.nanargmax(center),center.shape)
        idx=(wave>=2.57)&(wave<=2.76)
        y,x=np.indices(center.shape)
        return wave[idx],image[idx].astype(float)*SCALE,hd['ERR'].data[idx].astype(float)*SCALE,x-cx,y-cy


def fraction(r,scale):
    # Integral over emission direction of a stationary Haser parent in a projected disc.
    if not r:return 0.
    return quad(lambda t:-np.expm1(-r/scale/np.sqrt(1-t*t)),0,1,epsabs=1e-11)[0]


def production(n,lo,hi,v=.310,tau=45390*2.37281**2):
    a,b=np.array([lo,hi])*PIX*ARC*DIST
    filling=fraction(b,v*1000*tau)-fraction(a,v*1000*tau)
    return n*np.pi*(b*b-a*a)/(tau*filling)


class Grid:
    def __init__(self,x):
        rows=np.loadtxt(OUT/'water_grid.csv',skiprows=1,delimiter=',')
        data=rows.reshape(len(T_WATER),len(Q_WATER),-1,5)
        self.temp=np.array(T_WATER)
        self.logn=np.log(data[0,:,0,1]*1e-18)
        self.w=data[0,0,:,2]
        assert np.allclose(data[:,:,:,2],self.w)
        # Scale relative to 10^18 molecules/m². Separate opacity of each spin component.
        self.f=data[:,:,:,3:]/(data[:,:,:,1:2]*1e-18)
        self.x=x
        self.channels=(x>2.571)&(x<2.759)

    def sample(self,shift_nm):
        points=self.x[self.channels]+shift_nm*.001
        if points[0]<self.w[0] or points[-1]>self.w[-1]:raise ValueError('Wavelength grid')
        pos=np.interp(points,self.w,np.arange(len(self.w)))
        k=pos.astype(int)
        return self.f[:,:,k,:]+(self.f[:,:,k+1,:]-self.f[:,:,k,:])*(pos-k)[None,None,:,None]

    def fit(self,spectrum,sigma,shift_nm=0,degree=2,thin=False,free=False,residuals=None,whiten=None):
        a,b=spectrum[self.channels],sigma[self.channels]
        ok=np.isfinite(a)&np.isfinite(b)&(b>0)
        if ok.mean()<.9:return None
        y,e=a[ok],b[ok]
        pol=np.polynomial.legendre.legvander((self.x[self.channels][ok]-2.665)/.095,degree)
        # GLS must apply the same whitening transform to the continuum and to the lines.
        if whiten is not None and not ok.all():raise ValueError('Mask the covariance before fitting')
        design=pol/e[:,None] if whiten is None else whiten(pol)
        q=np.linalg.qr(design,mode='reduced')[0]
        def remove(v):
            z=v/e if whiten is None else whiten(v)
            return z-q@(q.T@z)
        target=remove(y)
        cache=self.sample(shift_nm)[:,:,ok,:]
        def residual(par):
            t,ln_o,ln_p=par[:3]
            grid=self.sample(par[3])[:,:,ok,:] if free else cache
            j=np.searchsorted(self.temp,t,side='right')-1
            j=min(j,len(self.temp)-2)
            u=(t-self.temp[j])/(self.temp[j+1]-self.temp[j])
            def part(i,ln):
                k=0 if thin else min(np.searchsorted(self.logn,ln,side='right')-1,len(self.logn)-2)
                f=0 if thin else (ln-self.logn[k])/(self.logn[k+1]-self.logn[k])
                m=grid[j:j+2,k:k+2,:,i]
                lines=(1-u)*m[0]+u*m[1]
                return np.exp(ln)*((1-f)*lines[0]+f*lines[1])
            return target-remove(part(0,ln_o)+part(1,ln_p))
        x0=[20.,0.,0.]+([0.] if free else [])
        low=[self.temp[0],self.logn[0],self.logn[0]]+([-.4] if free else [])
        high=[self.temp[-1],self.logn[-1],self.logn[-1]]+([.4] if free else [])
        result=least_squares(residual,x0,bounds=(low,high),x_scale=[15,1,1]+([.2] if free else []),ftol=1e-7)
        if residuals is not None:
            residuals[ok]=result.fun
        t,ln_o,ln_p=result.x[:3]
        no,np_=np.exp([ln_o,ln_p])
        return [ok.sum(),t,no,np_,3*no/np_,.75*no+.25*np_,2*result.cost/(len(target)-len(x0)-degree-1),
                result.x[3] if free else shift_nm,int((not result.success) or np.any(result.active_mask))]


def mean_spectrum(img,err,mask):
    x,e=img[:,mask],err[:,mask]
    valid=np.isfinite(x)&np.isfinite(e)&(e>0)
    n=valid.sum(axis=1).astype(float)
    n[n<.7*len(x[0])]=np.nan
    return np.where(valid,x,0).sum(axis=1)/n,np.sqrt(np.where(valid,e**2,0).sum(axis=1))/n


def analyse(folder):
    w,im,err,x,y=read(folder/NAME)
    grid=Grid(w)
    r=np.hypot(x,y)
    central=mean_spectrum(im,err,r<7.5)
    ref=grid.fit(*central,free=True)
    shift=ref[-2]
    print('Central fit',ref,flush=True)
    save('g235.csv','um beam_Jy sigma_Jy',zip(w,*central))
    rows=[]
    for lo,hi in BANDS:
        y0,e=mean_spectrum(im,err,(r>=lo)&(r<hi))
        for degree,thin,offset in [(2,False,shift),(2,True,shift),(3,False,shift),(2,False,0.)]:
            fit=grid.fit(y0,e,offset,degree,thin)
            rows.append([lo,hi,degree,int(thin),*fit,production(fit[5]*1e18,lo,hi)*1e-27])
    names='channels T_K No18 Np18 opr N18 chi2_red shift_nm boundary'
    save('zones.csv','inner_px outer_px degree thin '+names+' Q27',rows)
    pixels=[]
    for iy,ix in zip(*np.where(r<18)):
        fit=grid.fit(im[:,iy,ix],err[:,iy,ix],shift)
        if fit is not None:pixels.append([x[iy,ix],y[iy,ix],*fit])
    save('spaxels.csv','x y '+names,pixels)
    for lo,hi in BANDS:
        sample=np.array([a for a in pixels if lo<=np.hypot(*a[:2])<hi])
        print(lo,len(sample),np.sum(sample[:,-1]),np.median(sample[:,3]),np.median(sample[:,6]),production(np.mean(sample[:,7])*1e18,lo,hi)*1e-27)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder',type=Path)
    p.add_argument('--download',action='store_true')
    args=p.parse_args()
    if args.download and not (args.folder/NAME).exists():
        from urllib.request import urlopen
        args.folder.mkdir(exist_ok=True,parents=True)
        with urlopen(URL,timeout=180) as response:raw=response.read()
        if digest(raw)!=SHA:raise ValueError('Unexpected G235H product')
        (args.folder/NAME).write_bytes(raw)
    analyse(args.folder)
