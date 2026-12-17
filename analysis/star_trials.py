"""Test the colour response on CALSPEC stars excluded from the gain fit."""
import argparse
from pathlib import Path

from astropy.coordinates import SkyCoord
from astropy.io import fits
import numpy as np
from scipy.spatial import cKDTree

from calibration_io import check
from seasonal_swan import STARS,BASE,CAL,spectra,project,vec
from validation_io import save,rows,verify,sha,OUT

CAT={'10Lac':('10lac_stis_008.fits','22 39 15.679','+39 03 00.97'),
     'EtaUMa':('etauma_stis_008.fits','13 47 32.438','+49 18 47.76'),
     'HD93521':('hd93521_stis_007.fits','10 48 23.512','+37 34 13.09'),
     'LamLep':('lamlep_stis_008.fits','05 19 34.524','-13 10 36.44'),
     'MuCol':('mucol_stis_008.fits','05 45 59.895','-32 18 23.16')}


def catalogue():
    stars=STARS.copy()
    for key,(name,ra,dec) in CAT.items():
        c=SkyCoord(ra,dec,unit=('hourangle','deg')).barycentricmeanecliptic
        stars[key]=name,c.lon.deg,c.lat.deg
    return stars


def files(work):
    for name,_,_ in CAT.values():
        yield [name,sha(work/name),CAL+name]
    for r in rows('systematics/sky_files.csv'):
        if not r['file'].startswith('fsky25'):continue
        day=r['file'][6:10]
        if day in ('0422','0722'):continue
        for kind,n in [('L1/fullsky/','fsky20'+day+'.fits'),('L2/FSKMAPS/','swan_bckgn_sm_2020'+day+'_0001.fts')]:
            yield [n,sha(work/n),BASE+kind+n]


def measure(work,stars):
    maps={r['file']:r['sha256'] for r in rows('systematics/sky_files.csv')+rows('validation/star_files.csv')}
    omega=2*np.pi*(1-np.cos(np.pi/90))
    def unused(t):return t*0+720,t*0,t*0,t*0+1
    for name in sorted(maps):
        if not name.startswith('fsky'):continue
        start=fits.getheader(work/name)['DATE_OBS']
        rec=dict(file=name,start=start,sha256=maps[name])
        other='swan_bckgn_sm_20'+name[4:10]+'_0001.fts'
        for side in [1,-1]:
            c,L,mask,_,_,_,x,y,h=project(work,rec,side,unused,ecliptic=True,map_digest=maps[other])
            raw=c.ravel()
            gains=np.nanmedian(np.where(mask,L/np.maximum(c,.01),np.nan),axis=0)
            radiance=(c*gains).ravel()
            rays=vec(x.ravel(),y.ravel())
            tree=cKDTree(rays)
            for star,(_,lon,lat) in stars.items():
                z=vec(lon,lat)[0]
                ids=np.asarray(tree.query_ball_point(z,2*np.sin(np.pi/90)),dtype=int)
                dist=2*np.degrees(np.arcsin(np.linalg.norm(rays[ids]-z,axis=1)/2))
                core=ids[(dist<=2)&(radiance[ids]>0)]
                sky=ids[(dist>=2.5)&(radiance[ids]>0)]
                if len(core)<6 or len(sky)<15:continue
                background=np.median(radiance[sky])
                mad=1.4826*np.median(abs(radiance[sky]-background))
                peak=radiance[core].max()-background
                signal=omega*(raw[core].mean()-np.median(raw[sky]))
                yield [start[:10],side,star,lon,lat,len(core),len(sky),peak,mad,int(peak>=max(100,5*mad)),signal]


def estimate():
    values=rows('validation/starlight.csv')
    model=rows('validation/colours.csv')
    for year in ['2015','2020','2025']:
        for side in ['1','-1']:
            for tilt in ['-0.25','0','0.25']:
                targets=[]
                for r in model:
                    if r['tilt']!=tilt:continue
                    sample=[m for m in values if m['date'][:4]==year and m['side']==side and m['star']==r['star']]
                    if not sample:continue
                    q=np.percentile([float(m['counts_sr']) for m in sample],[25,50,75])
                    targets.append([r['star'],len(sample),sum(int(m['detected']) for m in sample),
                                    float(r['equivalent_R_sr']),*q])
                scale=[f/med for star,_,_,f,_,med,_ in targets if star in STARS and med>0]
                if not scale:continue
                gain=np.mean(scale)
                for star,n,det,f,lo,med,hi in targets:
                    yield [year,side,tilt,star,int(star in STARS),len(scale),n,det,f,lo,med,hi,gain,f/gain,med*gain/f]


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--work',type=Path)
    w=p.parse_args().work
    if w:
        if (OUT/'star_files.csv').exists():verify(w,'star_files.csv')
        for r in rows('systematics/sky_files.csv'):
            check(w/r['file'],r['sha256'])
        save('star_files.csv','file sha256 url',files(w))
        stars=catalogue()
        save('colours.csv','star tilt photons equivalent_R_sr',spectra(w,stars))
        save('starlight.csv','date side star lon lat core sky peak mad detected counts_sr',measure(w,stars))
    save('stars.csv','year side tilt star training anchors n detected flux q25 median q75 gain prediction ratio',estimate())
