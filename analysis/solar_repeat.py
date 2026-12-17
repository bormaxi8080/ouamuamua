"""Compare EXIS to PROBA2/LYRA and propagate the revised SWAN passage times."""
from datetime import date,datetime,timedelta
from pathlib import Path
import argparse

from astropy.io import fits
import numpy as np
from scipy.stats import qmc
from calibration_io import rows,sha
from repeat_io import save,OUT
from hydrogen import H,WAVE
from scan_response import local_signal,trajectory
from swan_maps import days,geometry,ORIGIN

BASE='https://proba2.sidc.be/lyra/data/bsd/'


def lyra(folder):
    known={r['date']:r['sha256'] for r in rows('repeat/lyra.csv')} if (OUT/'lyra.csv').exists() else {}
    for row in rows('retrieval/solar.csv'):
        t=date.fromisoformat(row['date'])
        name=t.strftime('lyra_%Y%m%d-000000_lev3_std.fits')
        path=folder/name
        digest=sha(path)
        if known:assert known[row['date']]==digest
        with fits.open(path) as f:
            assert f[0].header['INSTRUME']=='LYRA' and f[1].header['TUNIT2']=='W/M**2'
            a=f[1].data
            s=a['CHANNEL1']
            good=np.isfinite(s)&(s>0)
            subset=good&(a['WARNING']=='40000')
            med=np.median(s[subset])
            yield [row['date'],row['day'],len(a),subset.sum(),np.median(s[good]),med,row['W_m2'],
                   int(subset.sum()>=720),digest,BASE+t.strftime('%Y/%m/%d/')+name]


def schedule():
    footprint=rows('repeat/footprint.csv')
    signal={r['date']:r for r in rows('reduction/signal.csv') if r['radius_km']=='5000000'}
    place=geometry([[float(r[k]) for k in ('day','ra_icrs','dec_icrs','rh','delta')] for r in rows('reduction/soho.csv')])
    for epoch,r in sorted(signal.items()):
        beams=[s for s in footprint if s['date']==epoch]
        t,side,area,edge,center=np.array([[float(b[k]) for b in beams] for k in ('day','side','area','edge','center')])
        mean=np.average(t,weights=area)
        pos=place(mean)
        value,cov=local_signal(r,pos)
        midpoint=days(datetime.fromisoformat(r['mid_utc']))
        utc=(ORIGIN+timedelta(days=mean)).isoformat(timespec='seconds')
        by_side=[np.average(t[side==s],weights=area[side==s]) for s in [-1,1] if s in side]
        yield [epoch,utc,mean,(mean-midpoint)*24,len(t),int(sum(center)),np.average(side==1,weights=area),
               np.average(edge,weights=area),(mean-np.average(t,weights=center))*1440,
               (mean-np.mean(by_side))*1440,value,cov,*pos]


def simulate():
    solar=rows('repeat/lyra.csv')
    a=np.array([[float(r[k]) for r in solar if r['use']=='1'] for k in ('day','W_m2','goes_W_m2')])
    factor=np.median(a[2]/a[1])
    ref=np.array([[float(r[k]) for r in rows('retrieval/solar.csv')] for k in ('day','photons')])
    rays=np.array([a[0],a[1]*WAVE/(H*299792458)/1e4])
    models=[('EXIS',ref),('LYRA',rays),('scaled',rays*np.array([[1],[factor]]))]
    sample=qmc.Sobol(9,scramble=True,seed=1985).random_base2(16).T
    old={r['date']:r for r in rows('calibration/scan.csv') if (r['goes'],r['lag_d'],r['steps'])==('18','0','16')}
    for r in rows('repeat/schedule.csv'):
        p=old[r['date']]
        time,rh,delta=[float(r[k]) for k in ['day','rh','delta']]
        print(r['date'],flush=True)
        for model,light in models:
            assert light[0].min()<=time-140 and time<=light[0].max()
            response,flux=trajectory(time,rh,delta,light,0,sample,16)
            from swan_maps import AU
            q=float(r['signal'])*(np.pi/180)**2*1e6*(delta*AU*1e5)**2/response/1e28
            yield [r['date'],model,factor if model=='scaled' else 1.,flux,response,q,q/1.28,p['Q28'],p['published']]


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--work',type=Path)
    folder=p.parse_args().work
    if folder:save('lyra.csv','date day minutes kept all_W_m2 W_m2 goes_W_m2 use sha256 url',lyra(folder))
    save('schedule.csv','date utc day shift_h n centers plus edge vs_center_min vs_equal_min signal coverage lon lat rh delta',schedule())
    save('rates.csv','date source scale photons response Q28 adjusted legacy published',simulate())
