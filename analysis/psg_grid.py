"""NASA PSG forward grid from the publisher's public parameter files, no observed DATA sent."""
import argparse
import csv
import hashlib
import io
from pathlib import Path
import re
import time
from urllib.parse import urlencode
from urllib.request import urlopen
import zipfile

import numpy as np

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'data/retrieval'
T_WATER=[6,9,12,15,18,21,24,27,30,35,40,50]
T_METHANE=[25,30,35,38,40,41,43,46,50,55,60]
Q_WATER=[.01,.5,2,8,32]
SERVER='https://psg.gsfc.nasa.gov/api.php'


def digest(data):
    return hashlib.sha256(data).hexdigest()


def save(name,header,rows):
    with (OUT/name).open('w',newline='') as f:
        writer=csv.writer(f,lineterminator='\n')
        writer.writerow(header.split())
        for row in rows:
            writer.writerow([f'{x:.10g}' if isinstance(x,(float,np.floating)) else x for x in row])


def configs(archive):
    with (ROOT/'data/audit/products.csv').open() as f:
        sha,=[r['sha256'] for r in csv.DictReader(f) if r['file']=='zen86.zip']
    if digest(archive.read_bytes())!=sha:raise ValueError('Unexpected archive')
    with zipfile.ZipFile(archive) as z:
        for gas in ('water','CH4','CH3D'):
            prefix='data/'+('H2O-' if gas=='water' else gas+'/')
            suffix='G235H.cfg' if gas=='water' else '-residuals.masked.ret.cfg'
            name,=[k for k in z.namelist() if k.startswith(prefix) and k.endswith(suffix)]
            base=z.read(name).decode().split('<RETRIEVAL-')[0]
            assert '<DATA>' not in base and '<GENERATOR-BEAM>1.50000' in base
            for t in T_WATER if gas=='water' else T_METHANE:
                for q in Q_WATER if gas=='water' else [3.5]:
                    abundance={'water':'1,1','CH4':'100,5.3021','CH3D':'100,1081.1'}[gas]
                    cfg=base
                    for key,value in [('ATMOSPHERE-TEMPERATURE',t),('ATMOSPHERE-PRESSURE',q*1e27),
                                      ('ATMOSPHERE-ABUN',abundance)]:
                        cfg,n=re.subn('<'+key+'>.*','<'+key+'>'+str(value),cfg)
                        assert n==1
                    yield gas,t,q,cfg


def query(archive,folder,request):
    folder.mkdir(exist_ok=True,parents=True)
    for gas,t,q,cfg in configs(archive):
        name=folder/(digest(cfg.encode())+'.rad')
        if not name.exists():
            if not request:raise FileNotFoundError(name)
            time.sleep(.6)
            with urlopen(SERVER,urlencode({'file':cfg,'type':'rad'}).encode(),timeout=90) as response:
                raw=response.read()
            if b'ERROR' in raw or b'Molecular column densities' not in raw:
                raise ValueError(raw[:250])
            name.write_bytes(raw)
            print(gas,t,q,flush=True)
        raw=name.read_bytes()
        flux=np.loadtxt(io.BytesIO(raw))
        a,b=map(float,re.search(rb'column densities .*?: ([\d.E+-]+),([\d.E+-]+)',raw).groups())
        assert flux.shape[1]==(7 if gas=='water' else 6) and np.isfinite(flux).all()
        assert ('GSFC['+('H2O_ortho' if gas=='water' else gas)+']').encode() in raw
        yield (gas,t,q,a,b,name.stem,digest(raw)),flux[:,[0,-2,-1]]


def main(archive,folder,request):
    manifest,water,methane=[],[],[]
    for record,values in query(archive,folder,request):
        gas,t,q,a,b,*_=record
        manifest.append(record)
        if gas=='water':
            assert a==b
            water.extend([t,a,*row] for row in values)
        else:
            methane.extend([gas,t,row[0],row[2]*1e6] for row in values)
    save('models.csv','species T_K Q27 N1_m2 N2_m2 config_sha256 response_sha256',manifest)
    save('water_grid.csv','T_K N_m2 um ortho_Jy para_Jy',water)
    save('methane_grid.csv','species T_K um uJy',methane)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('archive',type=Path)
    p.add_argument('folder',type=Path)
    p.add_argument('--request',action='store_true',help='Contact NASA PSG for up to 82 missing models')
    a=p.parse_args()
    main(a.archive,a.folder,a.request)
