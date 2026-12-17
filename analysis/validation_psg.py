"""Rebuild public PSG fluorescence queries, excluding observed spectra."""
import argparse
import io
import re
import subprocess
import zipfile
from pathlib import Path
from urllib.parse import urlencode
import numpy as np
from validation_io import rows,save,OUT
from psg_grid import configs,SERVER,digest
from miri_repeat import EPOCHS


def requests(work):
    archive=work/'zen86.zip'
    water=next(configs(archive))[-1]  # verifies the archive SHA-256
    def change(cfg,updates):
        for key,value in updates.items():
            cfg,n=re.subn('<'+key+'>.*','<'+key+'>'+str(value),cfg)
            assert n==1
        assert '<DATA>' not in cfg and '<RETRIEVAL-' not in cfg
        return cfg
    with zipfile.ZipFile(archive) as z:
        key,=[n for n in z.namelist() if n.startswith('data/') and '3.47um' in n and n.endswith('G395H.cfg')]
        base=z.read(key).decode().split('<RETRIEVAL-')[0]
        for t in [27,34,41]:
            yield 'blend',t,change(base,{'ATMOSPHERE-TEMPERATURE':t,'GENERATOR-RANGE1':3.465,
                                          'GENERATOR-RANGE2':3.625,'GENERATOR-RESOLUTION':.30})
    date,rh,dist,solar,observer,_,q,_,_=EPOCHS[15]
    for t in [10,15,20,30,40]:
        yield 'water',t,change(water,{'OBJECT-DATE':date,'OBJECT-STAR-DISTANCE':rh,'OBJECT-STAR-VELOCITY':solar,
                        'OBJECT-OBS-VELOCITY':observer,'GEOMETRY-OBS-ALTITUDE':dist,
                        'ATMOSPHERE-TEMPERATURE':t,'ATMOSPHERE-PRESSURE':q*1e27,
                        'ATMOSPHERE-WEIGHT':round(800/np.sqrt(rh),3),
                        'GENERATOR-RANGE1':6.0,'GENERATOR-RANGE2':6.54,'GENERATOR-RESOLUTION':.10})


def generate(work,request):
    log,blend,water=[],[],[]
    for gas,t,cfg in requests(work):
        key=digest(cfg.encode())
        file=work/(key+'.rad')
        if not file.exists() and request:
            raw=subprocess.run(['curl','-fsS','--retry','2','--max-time','120','--data-binary','@-',SERVER],
                input=urlencode({'file':cfg,'type':'rad'}).encode(),capture_output=True,check=True).stdout
            if b'ERROR' in raw or b'Molecular column densities' not in raw:raise ValueError(raw[:300])
            file.write_bytes(raw)
        raw=file.read_bytes()
        a=np.loadtxt(io.BytesIO(raw))
        print(gas,t,a.shape,raw.splitlines()[:2],flush=True)
        assert np.isfinite(a).all()
        log.append([gas,t,key,digest(raw)])
        if gas=='blend':
            assert a.shape[1]>=9 and b'GSFC[OHP]' in raw and b'Dust H2O OH CH3OH H2CO' in raw
            blend.extend([t,r[0],*r[-4:]] for r in a if any(r[-4:]))
        else:
            assert a.shape[1]==7 and b'GSFC[H2O_ortho]' in raw
            water.extend([t,r[0],*r[5:]] for r in a if r[5] or r[6])
    save('responses.csv','gas T config_sha256 response_sha256',log)
    save('blends.csv','T um H2O OH CH3OH H2CO',blend)
    save('pumping.csv','T um ortho para',water)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('work',type=Path)
    p.add_argument('--request',action='store_true')
    args=p.parse_args()
    generate(args.work,args.request)
