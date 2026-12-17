"""Compare SWAN L2 maps at the moving SOHO-centred sight line and neighbouring controls."""
import argparse
import csv
from datetime import datetime, timedelta
import hashlib
from pathlib import Path
import warnings
import urllib.request

from astropy.io import fits
import numpy as np

from methane_weights import DATA, OUT, write

MAPS = 'https://swan.projet.latmos.ipsl.fr/data/L2/FSKMAPS/'
QUERY = "https://ssd.jpl.nasa.gov/api/horizons.api?format=text&COMMAND='DES%3D3I%3B'&CENTER='500%40-21'&MAKE_EPHEM='YES'&EPHEM_TYPE='OBSERVER'&START_TIME='2025-10-01'&STOP_TIME='2026-01-10'&STEP_SIZE='6h'&QUANTITIES='1,19,20,31'&CSV_FORMAT='YES'&ANG_FORMAT='DEG'"
ORIGIN = datetime(2025,10,1)
AU = 149597870.7


def days(t):
    return (t-ORIGIN).total_seconds()/86400


def ephemeris(source):
    s = source.read_text()
    if 'SOHO (spacecraft) (-21)' not in s or 'ATLAS (C/2025 N1)' not in s:
        raise ValueError('Wrong target or observer')
    rows = csv.reader(s.split('$$SOE')[1].split('$$EOE')[0].strip().splitlines())
    return [[days(datetime.strptime(r[0].strip(),'%Y-%b-%d %H:%M')),
             *map(float,[r[3],r[4],r[5],r[7]])] for r in rows]


def geometry(grid):
    from astropy.coordinates import SkyCoord
    from astropy import units as u
    times,ra,dec,rh,delta=np.array(grid).T
    ecl=SkyCoord(ra*u.deg,dec*u.deg,frame='icrs').barycentricmeanecliptic
    def position(t):
        return [np.interp(t,times,values) for values in (ecl.lon.deg,ecl.lat.deg,rh,delta)]
    return position


def manifest(cache):
    entries=[]
    for p in sorted(cache.glob('swan_bckgn_sm_2025????_0001.fts')):
        if not '1104'<=p.name[18:22]<='1227':
            continue
        h=fits.getheader(p)
        start,end=[datetime.fromisoformat(h[k]) for k in ('OBSSTART','OBSSTOP')]
        entries.append([p.name,hashlib.sha256(p.read_bytes()).hexdigest(),
                        start.isoformat(),end.isoformat(),h['ABSCAL'],h['SUCAL'],MAPS+p.name])
    return entries


def download(cache):
    cache.mkdir(exist_ok=True,parents=True)
    with (OUT/'maps.csv').open() as f:
        for r in csv.DictReader(f):
            path=cache/r['file']
            if not path.exists():
                with urllib.request.urlopen(r['url'],timeout=120) as response:
                    content=response.read()
                if hashlib.sha256(content).hexdigest()!=r['sha256']:
                    raise ValueError('Archive changed: '+path.name)
                path.write_bytes(content)


def background_level(image,lon,lat):
    y,x=np.indices(image.shape)
    d=np.hypot((x+145.5-lon)*np.cos(np.deg2rad(lat)),y-15.5-lat)
    sky=image[(d>2.5)&(d<=4.5)]
    if np.isfinite(sky).sum()<20:
        raise ValueError('Insufficient local sky')
    return np.nanmedian(sky)


def photometry(image, path, offset, radius):
    # Bins are one degree. Small field around the ecliptic, use a local tangent plane.
    j,i=np.indices(image.shape)
    x,y=i+145.5,j-15.5
    cx,cy=path[len(path)//2][:2]
    cy+=offset
    d=np.hypot((x-cx)*np.cos(np.deg2rad(cy)),y-cy)
    sky=background_level(image,cx,cy)
    near=d<2.25
    area=np.cos(np.deg2rad(y[near]))
    xx,yy=x[near],y[near]
    q=(np.arange(16)+.5)/16-.5
    w=np.zeros_like(xx)
    for lon,lat,_,delta in path:
        angle=np.rad2deg(np.arctan(radius/AU/delta))
        dx=(xx[:,None,None]+q[None,:,None]-lon)*area[:,None,None]
        dy=yy[:,None,None]+q-lat-offset
        w+=(dx**2+dy**2<angle**2).mean(axis=(1,2))*area/len(path)
    vals=image[near]-sky
    good=np.isfinite(vals)
    coverage=w[good].sum()/w.sum()
    if coverage<.75:
        return np.nan,coverage
    return np.nansum(vals*w)/coverage,coverage


def analyse(cache,geometry_fn,files,fields):
    times=[]
    maps=[]
    for name,sha,start,stop,*_ in files:
        f=cache/name
        if hashlib.sha256(f.read_bytes()).hexdigest()!=sha:
            raise ValueError(name)
        t0,t1=map(lambda s:days(datetime.fromisoformat(s)),(start,stop))
        times.append([t0,(t0+t1)/2,t1])
        image=fits.getdata(f).astype(float)
        if image.shape!=(180,360): raise ValueError(name)
        maps.append(image[74:106,145:216])
    t=np.array(times)
    maps=np.array(maps)
    maps[maps<=0]=np.nan
    ref_lon=np.array([geometry_fn(mid)[0] for mid in t[:,1]])
    with (DATA/'comparison/atlas.csv').open() as f:
        source=[r for r in csv.DictReader(f) if r['id'].startswith('swan-')]
    for row in source:
        day=row['start']
        frac=.5 if day[5:7]=='12' else .1 if int(day[-2:])>=25 else .3
        target=days(datetime.fromisoformat(day))+frac
        idx=np.argmin(abs(t[:,1]-target))
        begin,mid,end=t[idx]
        if abs(mid-target)>.11:
            raise ValueError((day,mid,target,'No matching map'))
        path=[geometry_fn(begin+(end-begin)*u) for u in [1/6,1/2,5/6]]
        lon,lat,rh,delta=path[1]
        with warnings.catch_warnings():
            warnings.simplefilter('ignore',RuntimeWarning)
            background=np.nanmedian(maps[abs(ref_lon-lon)>6],axis=0)
        diff=maps[idx]-background
        # Integer offsets from the cell containing the ephemeris, no image interpolation.
        center_i,center_j=int(lon)-145,int(np.floor(lat))+16
        local=diff-background_level(diff,lon,lat)
        for dy in range(-5,6):
            strip=local[center_j+dy,center_i-5:center_i+6]
            assert len(strip)==11
            fields.append([day,dy,*[v if np.isfinite(v) else '' for v in strip]])
        for radius in (4e6,5e6,6e6):
            signal,cover=photometry(diff,path,0,radius)
            controls=[photometry(diff,path,u,radius)[0] for u in (-9,-6,-3,3,6,9)]
            still=photometry(diff,[path[1]],0,radius)[0]
            yield [day,files[idx][0],(ORIGIN+timedelta(days=mid)).isoformat(timespec='seconds'),
                   lon,lat,rh,delta,int(radius),cover,signal,still,np.nanmedian(controls),
                   np.nanmedian(abs(np.array(controls)-np.nanmedian(controls))),*controls,
                   float(row['value'])/1e28]


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('cache',type=Path)
    cli.add_argument('--download', action='store_true')
    cli.add_argument('--snapshot',type=Path,help='Freeze local FITS and a new Horizons text response')
    args=cli.parse_args()
    if args.snapshot:
        files=manifest(args.cache)
        if len(files)!=48: raise ValueError('Expected 48 maps')
        write('maps.csv','file sha256 start stop abscal sucal url',files)
        write('soho.csv','day ra_icrs dec_icrs rh delta',ephemeris(args.snapshot))
    if args.download: download(args.cache)
    with (OUT/'maps.csv').open() as f:
        files=list(csv.reader(f))[1:]
    grid=np.loadtxt(OUT/'soho.csv',delimiter=',',skiprows=1)
    fields=[]
    write('signal.csv','date file mid_utc lon lat rh delta radius_km coverage signal static control mad m9 m6 m3 p3 p6 p9 published',
          list(analyse(args.cache,geometry(grid),files,fields)))
    write('fields.csv','date dy m5 m4 m3 m2 m1 center p1 p2 p3 p4 p5',fields)
