"""Check the roll convention across seasons and estimate empirical SWAN response."""
import argparse
from pathlib import Path
from collections import defaultdict

import numpy as np
from astropy.io import fits
from scipy.spatial import cKDTree
from calibration_io import sha,check
from systematics_io import save,rows,OUT
from swan_pointing import project
from swan_repeat import vec

STARS={'Sirius':('sirius_stis_005.fits',104.08167,-39.60524),
       'Vega':('alpha_lyr_stis_012.fits',285.31640,61.73285)}
BASE='https://swan.projet.latmos.ipsl.fr/data/'
CAL='https://ssb.stsci.edu/trds/calspec/'
# Read by hand from Fig. 13.4 of Radiometric Calibration of SOHO, p. 208.
# The logarithmic ordinate is log10 counts/s in the monochromator experiment.
CURVE=np.array([[115,4.95],[116,5.07],[118,5.13],[120,5.15],[121,5.22],[121.567,5.23],
    [123,5.27],[125,4.9],[125.5,5.34],[128,5.40],[129,4.15],[129.4,5.42],[131,5.56],
    [134,5.61],[137,5.67],[140,5.69],[145,5.69],[150,5.68],[155,5.63],[160,5.47],
    [165,5.38],[170,5.33],[175,5.15],[180,4.86],[185,4.50],[190,3.95],[195,3.35],
    [200,3.22],[205,3.12]])


def sources(work):
    known={r['file']:r['sha256'] for r in rows('systematics/sky_files.csv')} if (OUT/'sky_files.csv').exists() else {}
    files=[]
    if known:files=[(k,check(work/k,d)) for k,d in known.items()]
    else:
        for f in sorted(work.glob('fsky[12]5????.fits')):
            other=work/('swan_bckgn_sm_20'+f.name[4:10]+'_0001.fts')
            if other.exists():files.extend([(f.name,f),(other.name,other)])
        files.extend((n,work/n) for n,_,_ in STARS.values())
    for name,f in files:
        if name.startswith('fsky'):url=BASE+'L1/fullsky/'+name
        elif name.startswith('swan'):url=BASE+'L2/FSKMAPS/'+name
        else:url=CAL+name
        yield [name,sha(f),url]


def spectra(work,stars=STARS):
    for star,(name,_,_) in stars.items():
        data=fits.getdata(work/name)
        wave=data['WAVELENGTH'].astype(float)
        flux=data['FLUX'].astype(float)
        nm=np.arange(115.1,205.001,.01)
        photons=np.interp(nm*10,wave,flux)*10*nm*1e-9/(6.62607015e-27*299792458)
        for tilt in [-.25,0,.25]:
            relative=10**(np.interp(nm,*CURVE.T)-5.23)*(1+tilt*(nm-121.567)/50)
            # Equivalent line flux in photons cm^-2 s^-1. Multiply by 4π/10^6 to get R sr.
            integral=np.trapezoid(photons*relative,nm)
            yield [star,tilt,integral,4*np.pi*1e-6*integral]


def trial(work):
    files={r['file']:r['sha256'] for r in rows('systematics/sky_files.csv')}
    cat=rows('repeat/standards.csv')
    lon,lat=np.array([[float(r[k]) for r in cat] for k in ('lon','lat')])
    tree=cKDTree(vec(lon,lat))
    sky,stars,fields=[],[],defaultdict(list)
    for name in files:
        if not name.startswith('fsky'):continue
        start=fits.getheader(work/name)['DATE_OBS']
        rec=dict(file=name,start=start,sha256=files[name])
        other='swan_bckgn_sm_20'+name[4:10]+'_0001.fts'
        day=start[:10]
        print(day,flush=True)
        # No comet ephemeris is needed for these tests.
        def unused(t):return np.zeros_like(t)+720,t*0,t*0,t*0+1
        for side in [1,-1]:
            for frame in [False,True]:
                c,L,mask,_,_,_,x,y,h=project(work,rec,side,unused,ecliptic=frame,map_digest=files[other])
                idx=np.argsort(c.ravel())[-200:]
                chord=tree.query(vec(x.ravel()[idx],y.ravel()[idx]))[0]
                gains=np.nanmedian(np.where(mask,L/np.maximum(c,.01),np.nan),axis=0)
                assert np.isfinite(gains).all()
                calibrated=c*gains
                nominal=h['ABSCAL']*(1 if side==1 else h['SUCAL'])
                sky.append([day,side,int(frame),h['ROLL'],int(sum(chord<2*np.sin(np.pi/360))),
                            np.median(gains),nominal,np.median(abs(calibrated[mask]/L[mask]-1))])
            rays=cKDTree(vec(x.ravel(),y.ravel()))
            for label,l,b in [(r['hd'],l,b) for r,l,b in zip(cat,lon,lat)]+[(k,l,b) for k,(_,l,b) in STARS.items()]:
                ids=np.array(rays.query_ball_point(vec(l,b)[0],2*np.sin(np.pi/90)),dtype=int)
                if not ids.size:continue
                dx=((x.ravel()[ids]-l+180)%360-180)*np.cos(np.deg2rad(b))
                dy=y.ravel()[ids]-b
                radius=np.hypot(dx,dy)
                source=calibrated.ravel()[ids]
                bg=(radius>=2.5)&(source>0)
                core=(radius<=2)&(source>0)
                if bg.sum()<15 or core.sum()<6:continue
                background=np.median(source[bg])
                noise=1.4826*np.median(abs(source[bg]-background))
                net=source-background
                peak=max(net[core])
                good=peak>=max(5*noise,100)
                if label in STARS:
                    raw=c.ravel()[ids]
                    omega=2*np.pi*(1-np.cos(np.pi/90))
                    stars.append([day,side,label,int(core.sum()),int(bg.sum()),int(good),peak,noise,
                                  omega*net[core].mean(),omega*(raw[core].mean()-np.median(raw[bg]))])
                elif good:
                    for j in np.where((radius<=2.5)&(source>0))[0]:
                        fields[day[:4],side,ids[j]%25,int(radius[j]*2)].append(net[j]/peak)
    save('seasons.csv','date side ecliptic roll matches gain nominal error',sky)
    save('photometry.csv','date side star n sky detected peak mad R_sr counts_sr',stars)
    save('profiles.csv','year side pixel lo hi n p25 median p75',
         ([year,side,pix,k/2,(k+1)/2,len(a),*np.percentile(a,[25,50,75])]
          for (year,side,pix,k),a in sorted(fields.items())))


def transfer():
    measurements=rows('systematics/photometry.csv')
    for source in rows('systematics/response.csv'):
        for side in ['1','-1']:
            def series(year):
                return np.array([float(r['counts_sr']) for r in measurements if r['star']==source['star']
                                 and r['side']==side and r['date'].startswith(year) and r['detected']=='1'])
            early,late=map(series,['2015','2025'])
            assert min(early.min(),late.min())>0
            a,b=np.median(early),np.median(late)
            flux=float(source['equivalent_R_sr'])
            yield [source['star'],side,source['tilt'],len(early),len(late),a,b,b/a,flux/a,flux/b]


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('work',type=Path)
    args=parser.parse_args()
    save('sky_files.csv','file sha256 url',sources(args.work))
    save('response.csv','star tilt photons equivalent_R_sr',spectra(args.work))
    trial(args.work)
    save('standards.csv','star side tilt n15 n25 signal15 signal25 ratio gain15 gain25',transfer())
