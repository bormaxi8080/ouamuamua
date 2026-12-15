"""Limited, conditional Gaia DR2 backtracking experiment in a smooth Galactic field."""
import csv
from pathlib import Path
import numpy as np
from astropy.coordinates import SkyCoord
from astropy import units as u

D=Path(__file__).resolve().parents[1]/'data/galaxy'
N=256
K=1.022712165  # km/s to pc/Myr
AU=149597870.7
NAMES={'2525688198820543360':'HIP 3757','3107000885484340224':'HD 292249',
       '2502921019565490176':'home-3','3666992950762141312':'home-4'}
R0=8200.
VC=230.
SUN=np.array([-R0,0.,20.])
SUN_V=K*np.array([11.,VC+12.,7.])


def sample(rows,parallax_offset=.029):
    rng=np.random.default_rng(20170909)
    draws=[]
    for r in rows:
        if not r['radial_velocity']:
            assert NAMES[r['source_id']]=='home-4'
            r.update(radial_velocity='7.5',radial_velocity_error='2.9')
        keys=['parallax','pmra','pmdec','radial_velocity']
        mean=np.array([float(r[k]) for k in keys])
        mean[0]+=parallax_offset
        sd=np.array([float(r[k+'_error']) for k in keys])
        cor=np.eye(4)
        for a,b in [(0,1),(0,2),(1,2)]:
            cor[a,b]=cor[b,a]=float(r[keys[a]+'_'+keys[b]+'_corr'])
        X=rng.multivariate_normal(mean,cor*np.outer(sd,sd),size=N+1)
        X[0]=mean
        draws.append(X)
    par,u1,u2,rv=np.vstack(draws).T
    assert min(par)>0
    angles=[np.repeat([float(r[c]) for r in rows],N+1)*u.deg for c in ('ra','dec')]
    stars=SkyCoord(*angles,distance=1000/par*u.pc,pm_ra_cosdec=u1*u.mas/u.yr,
                   pm_dec=u2*u.mas/u.yr,radial_velocity=rv*u.km/u.s).galactic
    return stars.cartesian.xyz.to_value(u.pc).T,stars.velocity.d_xyz.to_value(u.km/u.s).T


def acceleration(x):
    # Flattened logarithmic potential with a 100 pc core.
    weights=np.array([1.,1.,1/.85**2])
    return -(K*VC)**2*(x*weights)/(100**2+np.sum(x*x*weights,axis=1)[:,None])


def disk(x):
    # Local separable vertical oscillator, an illustrative alternative field.
    acc=-(K*VC)**2*x/(100**2+np.sum(x[:,:2]**2,axis=1)[:,None])
    acc[:,2]=-(K*.074)**2*x[:,2]
    return acc


def integrate(x,v,steps=1600,field=disk):
    # Last two rows are 1I and the Sun. Keep their common Galactic motion.
    dt=-16/steps
    best=np.full((len(x)-2,3),np.inf)
    track=[]
    a=field(x)
    for i in range(steps+1):
        if i%(steps//320)==0:
            track.append(np.vstack((x[-2:],x[:-2:N+1])))
        if i==steps:
            break
        mid=v+.5*dt*a
        rel=x[:-2]-x[-2]
        dv=mid[:-2]-mid[-2]
        # Closest point on the drift segment, including either endpoint.
        offset=np.clip(-np.sum(rel*dv,axis=1)/np.sum(dv*dv,axis=1),dt,0.)
        dist=np.linalg.norm(rel+dv*offset[:,None],axis=1)
        new=dist<best[:,1]
        best[new]=np.column_stack((-(i*dt+offset[new]),dist[new],np.linalg.norm(dv[new],axis=1)/K))
        x=x+dt*mid
        a=field(x)
        v=mid+.5*dt*a
    return best.reshape(-1,N+1,3),np.array(track)


def main(dr3=False):
    with (D/'gaia-dr2.csv').open() as f:
        rows=sorted(csv.DictReader(f),key=lambda r:r['source_id'])
    if dr3:
        from collections import Counter
        with (D/'gaia-dr3.csv').open() as f:
            crossmatch=list(csv.DictReader(f))
        counts=Counter(r['dr2_source_id'] for r in crossmatch)
        rows=sorted([r for r in crossmatch if counts[r['dr2_source_id']]==1 and r['radial_velocity']
                     and r['pmra'] and r['parallax']], key=lambda r:r['dr2_source_id'])
    positions,velocities=sample(rows,0 if dr3 else .029)
    inbound=np.loadtxt(D/'inbound.csv',skiprows=1,delimiter=',')
    p=inbound[1:4]
    v=inbound[4:]*AU/86400
    speed=np.sqrt(v@v-2*132712440041.28/(np.linalg.norm(p)*AU))
    direction=SkyCoord(*v,unit='pc',representation_type='cartesian').galactic.cartesian.xyz.value
    iso=direction*speed/np.linalg.norm(direction)
    print('UVW (km/s)',iso)
    x=np.vstack((positions,np.zeros((2,3))))+SUN
    v=np.vstack((velocities,iso,np.zeros(3)))*K+SUN_V
    summary,track=integrate(x,v)
    alternative,_=integrate(x,v,field=acceleration)
    if dr3:
        with (D/'dr3-test.csv').open('w',newline='') as f:
            w=csv.writer(f,lineterminator='\n')
            w.writerow(['dr2','dr3','star','ruwe','p05_pc','p50_pc','p95_pc','alternate_pc','lookback_myr'])
            for row,s,alt in zip(rows,summary,alternative,strict=True):
                key=row['dr2_source_id']
                vals=[*np.percentile(s[1:,1],[5,50,95]),np.median(alt[1:,1]),np.median(s[1:,0])]
                w.writerow([key,row['source_id'],NAMES.get(key,''),row['ruwe'],*[f'{a:.5f}' for a in vals]])
        return
    print('max difference in nominal distances at half step',
          np.max(abs(integrate(x,v,3200)[0][:,0,1]-summary[:,0,1])))
    with (D/'encounters.csv').open('w',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(['source_id','name']+[k+'_'+q for k in ['lookback_myr','distance_pc','speed_kms']
                                        for q in ['nominal','p05','p50','p95']]+['log_p50_pc','boundary_fraction'])
        for r,s,alt in zip(rows,summary,alternative):
            key=r['source_id']
            values=np.vstack((s[0],np.percentile(s[1:],[5,50,95],axis=0))).T.ravel()
            w.writerow([key,NAMES.get(key,'')]+[f'{x:.6f}' for x in values]+[f'{np.median(alt[1:,1]):.6f}',np.mean(s[1:,0]>=15.99999)])
            if key in NAMES:
                print(NAMES[key],values.round(3))
    with (D/'tracks.csv').open('w',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(['lookback_myr','object','x_pc','y_pc','z_pc'])
        for i,points in enumerate(track):
            for name,point in zip(['1I','Sun']+[r['source_id'] for r in rows],points,strict=True):
                w.writerow([f'{i*.05:.2f}',name,*[f'{x:.6f}' for x in point]])


if __name__=='__main__':
    main()
    main(dr3=True)
