"""Check the scanner frame against external ultraviolet stars and test finite pixel footprints."""
from pathlib import Path
import argparse
import csv

import numpy as np
import astropy.units as u
from astropy.coordinates import SkyCoord
from scipy.spatial import cKDTree
from calibration_io import rows
from repeat_io import save
from swan_pointing import project
from swan_maps import geometry,AU

CATALOG='https://vizier.cfa.harvard.edu/viz-bin/asu-tsv?-source=II/59B&-out.max=unlimited&F1565=%3E1e-10'


def vec(lon,lat):
    a,b=np.radians(lon),np.radians(lat)
    return np.column_stack((np.cos(a)*np.cos(b),np.sin(a)*np.cos(b),np.sin(b)))


def stars(path):
    with path.open() as f:
        data=[r for r in csv.reader(f,delimiter='\t') if r and r[0].strip().isdigit()]
    flux,ra,dec=np.array([[float(r[k]) for r in data] for k in (15,18,19)])
    sky=SkyCoord(ra*u.deg,dec*u.deg,frame='icrs').barycentricmeanecliptic
    for i in np.where((flux>3e-9)&(abs(sky.lat.deg)<70))[0]:
        around=sky.separation(sky[i]).deg<4
        if flux[around].sum()>1.25*flux[i]:continue
        yield [int(data[i][0]),data[i][2].strip(),ra[i],dec[i],flux[i],sky.lon.deg[i],sky.lat.deg[i]]


def checks(catalog,epoch,side,lon,lat,cal):
    tree=cKDTree(vec(lon.ravel(),lat.ravel()))
    for td,hd,ra,dec,flux,l,b in catalog:
        ix=tree.query_ball_point(vec(l,b)[0],2*np.sin(np.deg2rad(4)/2))
        if not ix:continue
        x=((lon.ravel()[ix]-l+180)%360-180)*np.cos(np.deg2rad(b))
        y=lat.ravel()[ix]-b
        z=cal.ravel()[ix]
        r=np.hypot(x,y)
        sky=z[(r>2.5)&(z>0)]
        core=(r<2)&(z>0)
        if len(sky)<15 or core.sum()<6:continue
        bg=np.median(sky)
        mad=1.4826*np.median(abs(sky-bg))
        if max(z[core])-bg<max(5*mad,100):continue
        weights=np.maximum(0,z-bg-2*mad)*core
        dx,dy=[np.average(q,weights=weights) for q in (x,y)]
        d=np.hypot(dx,dy)
        pix=np.array(ix)[weights.argmax()]%25
        edge=int(pix%5 in (0,4) or pix//5 in (0,4))
        yield [epoch,side,td,hd,core.sum(),bg,mad,max(z[core])-bg,dx,dy,d,edge]


def overlaps(epoch,side,t,lon,lat,counts,cal,position,nominal):
    l,b,_,delta=position(t)
    x=(lon-l[:,None])*np.cos(np.deg2rad(b[:,None]))
    y=lat-b[:,None]
    rho=np.degrees(np.arctan(5e6/(delta*AU)))
    r=np.hypot(x,y)
    ring=(r>2.5)&(r<=4.5)&(counts>0)
    good=(r<rho[:,None]+.75)&(counts>0)
    if not good.any():return
    i,j=np.where(good)
    u=(np.arange(32)+.5)/32-.5
    weight=((x[i,j,None,None]+u[:,None])**2+(y[i,j,None,None]+u)**2<rho[i,None,None]**2).mean(axis=(1,2))
    for ix in np.flatnonzero(weight>0):
        a,p=i[ix],j[ix]
        yield [epoch,side,t[a],p,r[a,p],rho[a],int(r[a,p]<=rho[a]),int(p%5 in (0,4) or p//5 in (0,4)),
               weight[ix],cal[a,p]-np.median(cal[ring]),(counts[a,p]-np.median(counts[ring]))*nominal]


def main(work):
    catalog=list(stars(work/'tdall'))
    if (Path(__file__).resolve().parents[1]/'data/repeat/standards.csv').exists():
        saved=rows('repeat/standards.csv')
        assert [int(s['td1']) for s in saved]==[s[0] for s in catalog]
        assert np.allclose([[float(r[k]) for k in ('ra','dec','flux1565')] for r in saved],
                           [s[2:5] for s in catalog],rtol=1e-8,atol=0)
    save('standards.csv','td1 hd ra dec flux1565 lon lat',catalog)
    position=geometry([[float(r[k]) for k in ('day','ra_icrs','dec_icrs','rh','delta')] for r in rows('reduction/soho.csv')])
    training={1:[],-1:[]}
    stars_out,beams,quality=[],[],[]
    tree=cKDTree(vec(*np.array(catalog,dtype=object)[:,5:].astype(float).T))
    for rec in rows('retrieval/sensors.csv'):
        epoch=rec['date']
        for side in [1,-1]:
            for new in [False,True]:
                counts,level,mask,dist,close,t,lon,lat,h=project(work,rec,side,position,ecliptic=new)
                ix=np.argsort(counts.ravel())[-200:]
                bright=vec(lon.ravel()[ix],lat.ravel()[ix])
                separation=2*np.degrees(np.arcsin(tree.query(bright)[0]/2))
                nominal=h['ABSCAL']*(1 if side==1 else h['SUCAL'])
                gain=np.nanmedian(np.where(mask,level/np.maximum(counts,.01),np.nan),axis=0)
                if new:
                    if epoch<'2025-12':training[side].append(gain)
                    applied=np.median(training[side],axis=0)
                else:
                    applied=np.array([float(r['applied']) for r in rows('calibration/gains.csv')
                                      if r['date']==epoch and int(r['side'])==side])
                cal=counts*applied
                err=np.median(abs(cal[mask]/level[mask]-1))
                centers=list(checks(catalog,epoch,side,lon,lat,cal))
                quality.append([epoch,side,int(new),sum(separation<1),len(centers),np.median(gain),nominal,err,
                                close.sum(),dist.min()])
            stars_out.extend(centers)
            beams.extend(overlaps(epoch,side,t,lon,lat,counts,cal,position,nominal))
        print(epoch,len(stars_out),len(beams),flush=True)
    save('alignment.csv','date side ecliptic matches peaks gain nominal error hits closest',quality)
    save('offsets.csv','date side td1 hd n sky_R mad_R peak_R dx_deg dy_deg sep_deg edge',stars_out)
    save('footprint.csv','date side day pixel sep_deg radius_deg center edge area excess_R nominal_R',beams)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('work',type=Path)
    main(p.parse_args().work)
