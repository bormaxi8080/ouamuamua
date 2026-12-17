"""Inventory PHEBUS metadata and TD-1 sources without assuming a Ly-alpha calibration."""
import argparse
import csv
import hashlib
import json
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen

from astropy import units as u
from astropy.coordinates import SkyCoord
import numpy as np

from calibration_io import ROOT, rows, save as write

OUT = ROOT/'data/swan'
TARGETS = {'10Lac':214680, 'EtaUMa':120315, 'Sirius':48915, 'Vega':172167}
TAP = 'https://psa.esa.int/psa-tap/tap/sync?LANG=ADQL&REQUEST=doQuery&FORMAT=json&QUERY='
QUERIES = {
    'pha': "select granule_uid, time_min,time_max, access_url, label_url, datalabs_path, processing_level, target_name, release_date from psa.epn_core where instrument_name='PHEBUS' and time_min >= 2458849.5 and time_min < 2459215.5 order by time_min",
    'phb': "select granule_gid,processing_level,count(*),min(time_min),max(time_max),count(access_url) from psa.epn_core where instrument_name='PHEBUS' group by granule_gid,processing_level",
}
TD = 'https://vizier.cfa.harvard.edu/viz-bin/asu-tsv?-source=II/59B&-out.max=unlimited&-out.all=1'
SOURCES = {**{k:TAP+quote(q,safe='') for k,q in QUERIES.items()}, 'td':TD,
           'datacite':'https://api.datacite.org/dois?query=PHEBUS%20AND%20BepiColombo&page%5Bsize%5D=100'}


def save(name, cols, data):
    write(name+'.csv', cols, data, OUT)


def archive(work):
    products, groups = [json.loads((work/key).read_bytes())['data'] for key in QUERIES]
    def present(v):
        return int(bool(v))
    assert len(products)==len({r[0] for r in products})
    save('phebus','uid start_jd stop_jd access label path level target release',
         ([uid,str(a),str(b),present(url),present(label),present(path),level,target,release[:10]]
          for uid,a,b,url,label,path,level,target,release in sorted(products)))
    save('collections','collection level products start_jd stop_jd urls',
         ([name.split(':')[-1],level,n,str(a),str(b),links]
          for name,level,n,a,b,links in sorted(groups)))
    result = json.loads((work/'datacite').read_bytes())
    assert result['meta']['total']==len(result['data'])
    save('deposits','doi title',sorted([r['id'],r['attributes']['titles'][0]['title']] for r in result['data']))


def sources(work):
    # VizieR calculated ICRS columns. Retain negative values, catalogue errors and nulls.
    data = [r for r in csv.reader((work/'td').open(),delimiter='\t') if r]
    header, = [r for r in data if r[0]=='recno']
    keys = 'TD1 HD _RA.icrs _DE.icrs F1565 e_F1565 F1965 e_F1965'.split()
    ids = [header.index(k) for k in keys]
    tab = [[r[i].strip() for i in ids] for r in data if r[0].strip().isdigit()]
    coords = SkyCoord([float(r[2]) for r in tab],[float(r[3]) for r in tab],unit='deg').barycentricmeanecliptic
    sample = rows('validation/starlight.csv')
    for star, hd in TARGETS.items():
        ref = next(r for r in sample if r['star']==star)
        centre = SkyCoord(float(ref['lon'])*u.deg,float(ref['lat'])*u.deg,frame='barycentricmeanecliptic')
        east,north = centre.spherical_offsets_to(coords)
        radius = centre.separation(coords).deg
        for i in np.argsort(radius):
            if radius[i]>5:
                break
            yield [star,*tab[i],int(tab[i][1]==str(hd)),east.deg[i],north.deg[i],radius[i]]


def summarize():
    cat = rows('swan/td1.csv')
    for star in TARGETS:
        field = [r for r in cat if r['star']==star]
        target, = [r for r in field if r['target']=='1']
        for band in ('1565','1965'):
            for lo,hi in [(0,1),(1,2),(2,2.5),(2.5,4),(4,5)]:
                group = [r for r in field if r['target']=='0' and lo<float(r['r'])<=hi]
                valid = [r for r in group if r['f'+band]]
                flux = sum(float(r['f'+band]) for r in valid)
                sigma = sum(float(r['e'+band])**2 for r in valid)**.5
                bright = max(valid,key=lambda r:float(r['f'+band]),default={})
                yield [star,band,lo,hi,len(group),len(valid),flux,float(sigma),float(target['f'+band]),
                       flux/float(target['f'+band]),bright.get('hd',''),bright.get('r','')]


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--work', type=Path, help='rebuild tables from four saved replies')
    cli.add_argument('--fetch', type=Path, help='download current replies into a NEW folder, without changing tables')
    args = cli.parse_args()
    if args.fetch:
        args.fetch.mkdir(parents=True,exist_ok=False)
        for name,url in SOURCES.items():
            with urlopen(url,timeout=150) as response:
                (args.fetch/name).write_bytes(response.read())
        return
    if args.work:
        archive(args.work)
        save('td1','star td1 hd ra dec f1565 e1565 f1965 e1965 target east north r',sources(args.work))
        save('archive','file sha256 url',([name,hashlib.sha256((args.work/name).read_bytes()).hexdigest(),url]
                                        for name,url in SOURCES.items()))
    save('rings','star band low high n valid flux sigma primary ratio hd distance',summarize())


if __name__=='__main__':
    main()
