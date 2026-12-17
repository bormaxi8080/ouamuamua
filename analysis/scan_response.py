"""SWAN time-of-passage photometry and multistep radiation pressure sensitivity."""
from datetime import datetime,timedelta
from pathlib import Path
import argparse

import numpy as np
from scipy.stats import qmc
from calibration_io import rows,save
from hydrogen import DAY,TP,RECOIL,sun,irradiance,fluorescence,direction
from swan_maps import geometry,photometry,days,ORIGIN,AU

GOES19='https://data.ngdc.noaa.gov/platforms/solar-space-observing-satellites/goes/goes19/l2/data/euvs-l2-avg1d_science/sci_euvs-l2-avg1d_g19_s20240920_e20261212_v1-0-7.nc'
SHA19='98760c8034785ab970752714bb38c19744ee10f11a5349b4f776a8f6147c79ab'


def local_signal(rec,pos):
    field=np.full((32,71),np.nan)
    x,y=int(float(rec['lon']))-145,int(np.floor(float(rec['lat'])))+16
    for row in rows('reduction/fields.csv'):
        if row['date']==rec['date']:
            field[y+int(row['dy']),x-5:x+6]=[float(z) if z else np.nan for z in list(row.values())[2:]]
    return photometry(field,[pos],0,5e6)


def lag(passage,pos):
    # Rigid synodic rotation, short signed arc. No assumption about active-region lifetime.
    lon,lat,_,delta=pos
    a,b=np.radians([float(passage['solar_lon']),float(passage['solar_lat'])])
    def vec(x,y):
        return np.array([np.cos(x)*np.cos(y),np.sin(x)*np.cos(y),np.sin(y)])
    observer=vec(a,b)
    comet=observer*float(passage['R_AU'])+vec(*np.radians([lon,lat]))*delta
    pole=vec(1.31982-np.pi/2,np.pi/2-.126536)
    x=observer-pole*(pole@observer)
    return -np.arctan2(np.cross(x,comet)@pole,x@comet)*27.2753/(2*np.pi)


def trajectory(t,r,dist,light,shift,sample,steps):
    # Time before the observed crossing, tabulated from 0 to 140 days.
    grid=np.linspace(0,140,2801)
    h=np.interp(t-grid-TP,np.arange(len(sun()))-179,sun())
    v=-np.gradient(h,grid)*AU/DAY
    fluence=np.interp(t-grid+shift,*light)
    hazard=DAY/h**2
    hazard=np.r_[0,np.cumsum((hazard[1:]+hazard[:-1])*.025)]
    a,w,z,u1,u2,u3,u4,u5,u6=sample
    age=a*140
    prod=np.interp(age,grid,h)
    prior=(prod/sun()[179])**np.where(t-age<TP,-5.9,-3.3)/(r/sun()[179])**-3.3
    e1=np.interp(age,grid,hazard)+82000*np.log1p(-w)
    e2=e1+225000*np.log1p(-z)
    first=.85*direction(u1,u2)
    unit=direction(u3,u4)
    oh=-1.2*unit
    birth=np.interp(e1,hazard,grid)
    cosine=(r*r+dist*dist-.99**2)/(2*r*dist)
    axis=np.array([np.sqrt(1-cosine*cosine),0,cosine])
    # Interpolate g at 1 au in irradiance and velocity. Apply radial dilution at each step.
    velocities=np.arange(-140,321,.25)
    bins=np.linspace(fluence.min(),fluence.max(),41)
    table=np.array([fluorescence(velocities,f,1.) for f in bins])
    def g(ahead,vr):
        from scipy.ndimage import map_coordinates
        index=ahead*20
        radial,velocity,flux=[np.interp(index,np.arange(len(x)),x) for x in [h,v,fluence]]
        x=(flux-bins[0])/(bins[-1]-bins[0])*40
        y=(velocity+vr-velocities[0])*4
        if y.min()<0 or y.max()>=len(velocities):raise ValueError('Expand velocity grid')
        return map_coordinates(table,[x,y],order=1,mode='nearest')/radial**2
    counts=0
    for slow,(excess,velocity) in enumerate([(e1,first+20*unit),(e2,first+oh+8*direction(u5,u6))]):
        elapsed=np.interp(excess,hazard,grid)
        survive=np.where(excess>0,np.exp(-excess/1.5e6),0)
        xy=first[:2]*((age-elapsed)*DAY)+velocity[:2]*(elapsed*DAY)
        if slow:xy+=oh[:2]*((birth-elapsed)*DAY)
        vr=axis@velocity
        duration=elapsed*DAY/steps
        push=np.zeros_like(vr)
        displacement=np.zeros_like(vr)
        for j in range(steps):
            left=elapsed*(1-j/steps)
            mid=left-.5*elapsed/steps
            estimate=RECOIL*g(left,vr+push)*duration
            change=RECOIL*g(mid,vr+push+.5*estimate)*duration
            displacement+=duration*(push+.5*change)
            push+=change
        projected=xy+axis[:2,None]*displacement
        inside=np.hypot(*projected)<5e6
        counts+=(survive*inside*g(np.zeros_like(vr),vr+push)*prior).mean()*140*DAY
    return counts,fluence[0]


def main(path,power):
    if path:
        save('goes19.csv','date day W_m2 photons',irradiance(path/'s19',SHA19))
    solar={key:np.array([[float(r[k]) for r in rows(file)] for k in ('day','photons')])
           for key,file in [(18,'retrieval/solar.csv'),(19,'calibration/goes19.csv')]}
    pos=geometry([[float(r[k]) for k in ('day','ra_icrs','dec_icrs','rh','delta')] for r in rows('reduction/soho.csv')])
    sig={r['date']:r for r in rows('reduction/signal.csv') if r['radius_km']=='5000000'}
    sample=qmc.Sobol(9,scramble=True,seed=1985).random_base2(power).T
    results=[]
    for p in rows('calibration/passages.csv'):
        if not p['mid']:continue
        rec=sig[p['date']]
        t=float(p['mid'])
        position=pos(t)
        shift=lag(p,position)
        value,coverage=local_signal(rec,position)
        assert abs(local_signal(rec,[float(rec[k]) for k in ('lon','lat','rh','delta')])[0]-float(rec['static']))<1e-5
        utc=(ORIGIN+timedelta(days=t)).isoformat(timespec='seconds')
        difference=(t-days(datetime.fromisoformat(rec['mid_utc'])))*24
        print(p['date'],utc,value,flush=True)
        for source,delay,steps in [(18,0,1),(18,0,4),(18,0,16),(18,shift,16),(19,0,16),(19,shift,16)]:
            counts,flux=trajectory(t,*position[2:],solar[source],delay,sample,steps)
            q=value*(np.pi/180)**2*1e6*(position[3]*AU*1e5)**2/counts/1e28
            results.append([p['date'],p['side'],utc,difference,value,coverage,source,delay,steps,2**power,
                            flux,counts,q,q/1.28,float(rec['published'])])
    save('scan.csv','date side utc shift_h signal coverage goes lag_d steps particles photons response Q28 adjusted published',results)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--work',type=Path)
    parser.add_argument('--power',type=int,default=16)
    args=parser.parse_args()
    main(args.work,args.power)
