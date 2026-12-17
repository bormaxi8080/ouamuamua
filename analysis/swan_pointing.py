"""Reconstruct SWAN look directions and compare gains on held-out sky maps."""
import argparse
from datetime import datetime
from pathlib import Path

from astropy.io import fits
import numpy as np
from scipy.io import readsav
from scipy.ndimage import map_coordinates
from scipy.stats import spearmanr
from calibration_io import rows,save,check
from swan_maps import geometry,days,AU

OFFSETS=['7619db89e37781d3beb3140eed125614220ae88b3c8bdc82292e6762d7f12f06',
         '7b788b2483170f061f7c521d34ed348ebbeca04dca548f08592970ae2009541b']


def directions(out,inn,side,tables):
    # Sensor angles from engineering readout, including the legacy -Z alignment.
    if side<0:
        inn=inn+np.where(out<0,-4.11-.0497*out-.000321*out**2,.17-.0484*out+.000312*out**2)
        out=out+np.where(out<0,-.181-.0137*out,-.125-.0103*out)
    suffix='z' if side>0 else '_z'
    col=np.where(abs(out)<5,np.where(out<0,8,9),9+out/10)
    def correct(axis):
        return map_coordinates(tables[axis+'off'+suffix],[9+inn/10,col],order=1,mode='nearest')/40
    o,i=out+correct('out'),inn+correct('inn')
    a,t=np.radians(o),np.radians(i)
    c,s=np.cos(t),np.sin(t)
    n=np.stack([c,s,-np.ones_like(t)],axis=1)/np.sqrt(2)
    m=np.stack([-c+s*np.sin(a),-s-c*np.sin(a),np.cos(a)],axis=1)/np.sqrt(2)
    # Two plane reflections of each ray from the 5 x 5 array.
    k=np.arange(25)
    rays=np.array([(2-k//5)*1.78,(k%5-2)*1.78,np.full(25,108.)]).T
    rays=rays/np.linalg.norm(rays,axis=1)[:,None]
    for norm in [n,m]:
        rays=rays-2*norm[:,None,:]*np.sum(rays*norm[:,None,:],axis=-1)[:,:,None]
    return rays*np.array([1,side,side])


def sky(rays,h,t,*,ecliptic=False):
    # Linear longitude drift about the L2 pointing. Project solar north on the sky.
    mid=np.mean([days(datetime.fromisoformat(h[k])) for k in ('OBSSTART','OBSSTOP')])
    lon=np.radians(h['SOHOLON']+.9856*(t-mid))
    lat=np.radians(h['SOHOLAT'])
    e=-np.stack([np.cos(lon)*np.cos(lat),np.sin(lon)*np.cos(lat),np.full_like(lon,np.sin(lat))],axis=1)
    a,b=1.31982,.126536
    pole=np.array([np.sin(a)*np.sin(b),-np.cos(a)*np.sin(b),np.cos(b)])
    # Preserve the 2.10 experiment for reproducibility. The TD-1 check uses ecliptic north.
    if ecliptic:pole=np.array([0.,0.,1.])
    y=np.cross(pole,e)
    y/=np.linalg.norm(y,axis=1)[:,None]
    y=y*np.cos(h['ROLL'])+np.cross(e,y)*np.sin(h['ROLL'])
    p=rays@np.stack([e,y,np.cross(e,y)],axis=1)
    return np.degrees(np.arctan2(p[:,:,1],p[:,:,0]))%360,np.degrees(np.arcsin(np.clip(p[:,:,2],-1,1)))


def project(folder,rec,side,position,*,ecliptic=False,map_digest=None):
    ix=int(side<0)
    v=ix*8
    tables=readsav(check(folder/['pos','neg'][ix],OFFSETS[ix]))
    name='swan_bckgn_sm_20'+rec['file'][4:10]+'_0001.fts'
    if map_digest is None:
        meta,=[r for r in rows('reduction/maps.csv') if r['file']==name]
        map_digest=meta['sha256']
    im,h=fits.getdata(check(folder/name,map_digest),header=True)
    with fits.open(check(folder/rec['file'],rec['sha256'])) as f:
        def data(i,fmt='>f4'):
            return f[i+v].data.view(fmt).astype(float)
        clock=f[20].data.view('>i4').astype(float)
        counts=data(1).reshape(27,-1)[:25].T
        angles=np.stack([data(2),data(3)])
        motors=np.stack([data(4,'>i2'),data(5,'>i2')])
        if abs(angles-motors).mean()>abs(angles-motors[::-1]).mean():motors=motors[::-1]
        ok=(data(7)>1900)&((data(6,'>i4').astype(int)&56)==0)&(data(8,'>i2')==13)
        ok&=(abs(motors-6000)<=4000).all(axis=0)&(abs(angles-motors)<160).all(axis=0)
        # Each detector packet has a sec_det stamp. Ignore duplicate timestamps.
        good=np.flatnonzero(ok)[np.unique(clock[ok],return_index=True)[1]]
        t=days(datetime.fromisoformat(rec['start']))+(clock[good]-clock.min()+6.5)/86400
        rays=directions(*((angles[:,good]-6000)/40),side,tables)
        lon,lat=sky(rays,h,t,ecliptic=ecliptic)
        counts=counts[good]
    l,b,_,delta=position(t)
    radius=np.degrees(np.arctan(5e6/(delta*AU)))
    dist=np.hypot((lon-l[:,None])*np.cos(np.radians(b[:,None])),lat-b[:,None])
    close=(dist<=radius[:,None])&(counts>0)
    # Use only the inner sky away from the solar avoidance zone for the transfer.
    level=im[np.floor(lat+90).astype(int).clip(0,179),lon.astype(int)]
    mask=(dist>8)&(abs(lat)<70)&(level>100)&(level<1600)&(counts>0)&(counts<1000)
    return counts,level,mask,dist,close,t,lon,lat,h


def main(folder):
    position=geometry([[float(r[k]) for k in ('day','ra_icrs','dec_icrs','rh','delta')] for r in rows('reduction/soho.csv')])
    gains,summary,near=[],[],[]
    for side in (1,-1):
        reference=[]
        for rec in rows('retrieval/sensors.csv'):
            counts,level,mask,dist,close,t,lon,lat,h=project(folder,rec,side,position)
            epoch=rec['date']
            train=epoch<'2025-12'
            gain=np.nanmedian(np.where(mask,level/np.maximum(counts,.01),np.nan),axis=0)
            if train:reference.append(gain)
            applied=np.median(reference,axis=0)
            for j,g in enumerate(gain):gains.append([epoch,side,j,mask[:,j].sum(),g,applied[j]])
            pred=counts*applied
            err=np.median(abs(pred[mask]/level[mask]-1))
            rho=spearmanr(pred[mask],level[mask]).statistic
            for i,j in zip(*np.where(close)):
                near.append([epoch,side,j,t[i],lon[i,j],lat[i,j],dist[i,j],counts[i,j],pred[i,j],level[i,j]])
            times=np.broadcast_to(t[:,None],close.shape)[close]
            span=[times.min(),np.median(times),times.max()] if len(times) else ['']*3
            summary.append([epoch,side,int(train),len(t),mask.sum(),np.median(gain),h['ABSCAL']*(1 if side>0 else h['SUCAL']),
                            err,rho,dist.min(),len(times),*span,h['SOHOLON'],h['SOHOLAT'],h['RSOHO'],h['ROLL']])
            print(epoch,side,len(t),len(times),round(err,3),round(rho,3),round(np.median(gain),2),flush=True)
    save('gains.csv','date side pixel n gain applied',gains)
    save('passages.csv','date side train packets n median_gain nominal error rho closest_deg hits first mid last solar_lon solar_lat R_AU roll_rad',summary)
    save('rays.csv','date side pixel day lon lat sep_deg counts predicted_R map_R',near)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('work',type=Path)
    main(p.parse_args().work)
