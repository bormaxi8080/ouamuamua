"""Conditional absolute water production from merged SWAN maps. No fit to published Q."""
import argparse
from datetime import datetime,timedelta
from pathlib import Path

from astropy.io import fits
import h5py
import numpy as np
from scipy.stats import qmc
from psg_grid import ROOT, save, digest
from swan_maps import AU, days, ORIGIN
from water_response import rows, sun

GOES='https://data.ngdc.noaa.gov/platforms/solar-space-observing-satellites/goes/goes18/l2/data/euvs-l2-avg1d_science/sci_euvs-l2-avg1d_g18_s20220909_e20261212_v1-0-7.nc'
SHA='84e15f1fbc742ffb90b2954f262a7b5ae29d8c9813942529b0658dc079efc46b'
L1='https://swan.projet.latmos.ipsl.fr/data/L1/fullsky/'
DAY=86400
TP=days(datetime(2025,10,29,11,34,35))
WAVE=121.567e-9
H=6.62607015e-34
RECOIL=H/WAVE/1.6735575e-27/1000  # km/s per scattered photon


def scans(path,r):
    name='fsky'+r['file'][16:22]+'.fits'
    f=path/name
    with fits.open(f) as hd:
        assert hd[1].header['XTENSION']=='detsuz' and hd[9].header['XTENSION']=='detsu_z'
        start=datetime.fromisoformat(hd[0].header['DATE_OBS'])
        clock=hd[20].data.view('>i4').astype(float)
        ti=np.array([hd[i].data.view('>i2') for i in (8,16)])
        good=(ti==13).all(axis=0)
        valid=np.unique(clock[good])
        centres=days(start)+(valid-clock.min()+6.5)/DAY
        fields=[]
        for i in (1,9):
            values=hd[i].data.view('>f4').reshape(27,len(clock))
            fields.append(np.nanmedian(values[:,good]))
        return [r['date'],name,digest(f.read_bytes()),start.isoformat(),len(clock),int(sum(~good)),
                len(valid),np.diff(valid).max(),*fields,*np.quantile(centres,[1/6,.5,5/6])]


def irradiance(file,expected=SHA):
    if digest(file.read_bytes())!=expected:raise ValueError('Check GOES science file revision')
    table=[]
    with h5py.File(file) as h:
        for sec,irr,flag in zip(h['time'][:],h['irr_1216_1nm'][:],h['irr_1216_flag'][:]):
            t=datetime(2000,1,1,12)+timedelta(seconds=float(sec))
            if -100<=days(t)<=80:
                if flag or irr<=0:continue
                photons=float(irr)*WAVE/(H*299792458)*1e-4
                table.append([t.date().isoformat(),days(t)+.5,float(irr),photons])
    return table


def profile(v,fluence):
    beta=np.array([6.523,5.143,38.008,2.165,580.37,-.344,32.439,.035,.411e-4])
    alpha=np.array([.619,-1.081,.104,-.301,.28,-.828,-.049,.184,-1.333])
    a,u,w,k,b,d,s,c,m=beta*(1+alpha*fluence/4.25e11)
    return a*(1+(v-u)**2/(2*w*w*k))**(-k-1)-b*np.exp(-.5*((v-u-d)/s)**2)/(s*np.sqrt(2*np.pi))+c+m*v


def fluorescence(v,flux,r):
    # Normalise at +/- 0.15 nm. d(v in km/s)/d(nu in Hz) = lambda(cm)/10^5.
    vlim=299792.458*.15/(WAVE*1e9)
    grid=np.linspace(-vlim,vlim,2001)
    norm=np.trapezoid(profile(grid,flux),grid)
    return .02654*.41641*WAVE/1000*flux*profile(v,flux)/norm/r**2


def direction(a,b):
    z=2*a-1
    d=np.sqrt(1-z*z)
    return np.array([d*np.cos(2*np.pi*b),d*np.sin(2*np.pi*b),z])


def model(t,sample,light,ephem):
    # Axes x anti-solar in projection, z along the SOHO-comet vector.
    days0,rh,delta=ephem
    r=np.interp(t,days0,rh)
    dist=np.interp(t,days0,delta)
    v=np.interp(t,days0,np.gradient(rh,days0))*AU/DAY
    cos=(r*r+dist*dist-.99**2)/(2*r*dist)
    axis=np.array([np.sqrt(1-cos*cos),0,cos])
    flux=np.interp(t,*light)
    g0=fluorescence(0,flux,r)
    gnu=fluorescence(v,flux,r)
    grid=np.linspace(0,140,2801)
    h=np.interp(t-grid-TP,np.arange(len(sun()))-179,sun())
    exposure=DAY/h**2
    integral=np.r_[0,np.cumsum((exposure[1:]+exposure[:-1])*.025)]
    a,w,z,u1,u2,u3,u4,u5,u6=sample
    age=a*140
    prod=np.interp(age,grid,h)
    prior=(prod/sun()[179])**np.where(t-age<TP,-5.9,-3.3)/(r/sun()[179])**-3.3
    e1=np.interp(age,grid,integral)+82000*np.log1p(-w)
    e2=e1+225000*np.log1p(-z)
    first=.85*direction(u1,u2)
    unit=direction(u3,u4)
    oh=-1.2*unit
    birth=np.interp(e1,integral,grid)
    kernel=np.zeros((3,len(a)))
    for excess,velocity in ((e1,first+20*unit),(e2,first+oh+8*direction(u5,u6))):
        # Remaining time since H release. Includes displacement of the parent.
        elapsed=np.interp(excess,integral,grid)*DAY
        survive=np.where(excess>0,np.exp(-excess/1.5e6),0)
        xy=first[:2]*(age*DAY-elapsed)+velocity[:2]*elapsed
        if excess is e2:xy+=oh[:2]*(birth*DAY-elapsed)
        def inside(pos):
            return np.hypot(*pos)<5e6
        vr=v+axis@velocity
        kernel[0]+=survive*inside(xy)*g0
        kernel[1]+=survive*inside(xy)*fluorescence(vr,flux,r)
        # One midpoint step of differential radiation pressure in the comet frame.
        acc=RECOIL*fluorescence(vr,flux,r)
        dv=RECOIL*fluorescence(vr+.5*elapsed*acc,flux,r)*elapsed
        pos=xy+axis[:2,None]*(.5*elapsed*dv)
        kernel[2]+=survive*inside(pos)*fluorescence(vr+dv,flux,r)
    counts=np.array([kernel.mean(axis=1),(kernel*prior).mean(axis=1)])*140*DAY
    return np.array([r,dist,v,flux,g0,gnu]),counts


def compute(sensors,solar,power):
    light=np.array([[float(r[k]) for r in solar] for k in ('day','photons')])
    ephem=np.array([[float(r[k]) for r in rows('reduction/soho.csv')] for k in ('day','rh','delta')])
    signals={r['date']:r for r in rows('reduction/signal.csv') if r['radius_km']=='5000000'}
    sample=qmc.Sobol(9,scramble=True,seed=1985).random_base2(power).T
    for s in sensors:
        r=signals[s['date']]
        ts=[float(s[k]) for k in ('early','middle','late')]
        meta,counts=zip(*(model(t,sample,light,ephem) for t in ts))
        # A map measures a mean flux. Average responses before inverting.
        resp=np.array(counts)/(np.array(meta)[:,1,None,None]*AU*1e5)**2
        numerator=float(r['signal'])*(np.pi/180)**2*1e6/1e28
        q=numerator/resp.mean(axis=0)
        for i,history in enumerate(('steady','power')):
            yield [r['date'],history,2**power,*np.mean(meta,axis=0),*q[i],
                   q[i,2]/1.28,numerator/resp[1,i,2]/1.28,float(r['published'])]


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--work',type=Path,help='Refresh sensor and solar inputs from FITS and netCDF')
    parser.add_argument('--power',type=int,default=17)
    args=parser.parse_args()
    if args.work:
        sensors=[scans(args.work,r) for r in rows('reduction/signal.csv') if r['radius_km']=='5000000']
        save('sensors.csv','date file sha256 start packets invalid unique gap_s plus minus early middle late',sensors)
        save('solar.csv','date day W_m2 photons',irradiance(args.work/'euvs.nc'))
    save('hydrogen.csv','date history particles rh delta vr_kms photons g0 g_comet fixed swings pressure kappa middle published',
         compute(rows('retrieval/sensors.csv'),rows('retrieval/solar.csv'),args.power))
