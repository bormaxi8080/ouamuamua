"""Response of a finite beam to water and of a moving aperture to hydrogen."""
import csv
from datetime import datetime
from functools import lru_cache
import numpy as np
from scipy.stats import ncx2
from methane_weights import DATA, OUT, write


def rows(path):
    with (DATA/path).open() as f:
        return list(csv.DictReader(f))


def radial(visit, dr=.005):
    # Midpoint annuli in arcsec, line-of-sight integral in z=b*tan(theta).
    lines=[r for r in rows('audit/miri.csv') if int(r['visit'])==visit]
    wavelengths=[float(r['centre_um']) for r in lines if r['r0']=='0']
    rh,delta=(2.202,1.799) if visit==6 else (2.541,1.826)
    b=np.arange(dr/2,3,dr)
    km=delta*149597870.7*np.pi/648000
    from scipy.special import roots_legendre
    x,w=roots_legendre(512)
    radius=km*b[:,None]/np.cos(np.pi/4*(x+1))
    decay=.85*82000*rh*rh
    for blurred in (False,True):
        # Average the band response over the selected lines, equal weight.
        if blurred:
            sigma=(.033*np.array(wavelengths)[:,None]+.106)/np.sqrt(8*np.log(2))
            def circle(r):
                return ncx2.cdf((r/sigma)**2,2,(b/sigma)**2).mean(axis=0)
        else:
            def circle(r):
                return (b<r).astype(float)
        core,ring=circle(.5),circle(1.5)-circle(1)
        for length in (0,500,2000,10000,50000):
            density=np.exp(-radius/decay)
            if length:
                density=(density-np.exp(-radius/length))*decay/(decay-length)
            col=(density@w)/(2*b)
            profile=col/np.interp(.25,b,col)
            for tau in (0,.3,1.,3.):
                flux=b*(-np.expm1(-tau*profile)/tau if tau else profile)
                yield [visit,int(blurred),length,tau,flux@ring/(flux@core*5)]


@lru_cache(maxsize=1)
def sun():
    series=[r for r in rows('comparison/orbits.csv') if r['object']=='3I']
    return np.array([float(r['sun_au']) for r in series])


def yield_seconds(utc,aperture,history,dt=.25):
    # For unit present-day Q, accumulate H in the aperture at mid-exposure.
    d=(datetime.fromisoformat(utc)-datetime(2025,10,29,11,34,35)).total_seconds()/86400
    times=np.arange(-140+dt/2,0,dt)
    r=np.interp(times+d,np.arange(len(sun()))-179,sun())
    source=np.ones_like(r)
    if history=='power':
        source=(r/sun()[179])**np.where(times+d<0,-5.9,-3.3)
        source/=(np.interp(d,np.arange(len(sun()))-179,sun())/sun()[179])**-3.3
    step=dt*86400
    def dissociate(input_rate,tau):
        # Exact loss in each bin for a constant input rate and lifetime.
        reservoir=0.
        output=[]
        for rate,lifetime in zip(input_rate,tau*r*r):
            lost=-np.expm1(-step/lifetime)
            new=reservoir*(1-lost)+rate*lifetime*lost
            output.append(rate+(reservoir-new)/step)
            reservoir=new
        return np.array(output)
    fast=dissociate(source,82000)
    slow=dissociate(fast,225000)
    hazard=step/(1.5e6*r*r)
    survival=np.exp(-np.cumsum(hazard[::-1])[::-1]+hazard/2)
    def resident(speed):
        x=np.minimum(1,aperture/(-times*86400*speed))
        return 1-np.sqrt(1-x*x)
    return (survival@(fast*resident(20)+slow*resident(8)))*step


def recover():
    allrows=rows('reduction/signal.csv')
    for radius in (4000000,5000000,6000000):
        data=[r for r in allrows if int(r['radius_km'])==radius]
        for history in ('steady','power'):
            counts=np.array([yield_seconds(r['mid_utc'],radius,history) for r in data])
            x=np.array([float(r['signal'])*(float(r['rh'])*float(r['delta']))**2 for r in data])/counts
            q=np.array([float(r['published']) for r in data])
            train=np.array([r['date']<'2025-12' for r in data])
            # Fitted scale absorbs the undetermined absolute g-factor and map units.
            scale=np.median(q[train]/x[train])
            for i,r in enumerate(data):
                yield [r['date'],radius,history,int(train[i]),counts[i],x[i]*scale,q[i],x[i]*scale/q[i]-1]


if __name__=='__main__':
    write('transfer.csv','visit psf length_km tau ratio',list(radial(6))+list(radial(15)))
    write('recovery.csv','date radius_km history train h_seconds scaled_Q published relative_error',recover())
