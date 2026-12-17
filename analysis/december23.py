"""Compare 23 Dec annular spectra on a sparse PSG grid. A diagnostic, not the C03 inversion."""
from pathlib import Path
import argparse
import csv
import io
import re
import time
import zipfile
from urllib.request import urlopen
from urllib.parse import urlencode

import numpy as np
from scipy.optimize import least_squares

from psg_grid import ROOT,OUT,SERVER,save,digest
from water_columns import SCALE,production

TEMPS=[28,38,48,58,68]


def parameters(archive):
    with (ROOT/'data/audit/products.csv').open() as f:
        sha,=[r['sha256'] for r in csv.DictReader(f) if r['file']=='zen86.zip']
    assert digest(archive.read_bytes())==sha
    with zipfile.ZipFile(archive) as z:
        cfg,=[k for k in z.namelist() if k.startswith('data/') and k.endswith('G395H-mask-CO-OCS.cfg')]
        base=z.read(cfg).decode().split('<RETRIEVAL-')[0]
        assert '<DATA>' not in base
    for gas in ['co2','hot']:
        co=gas=='co2'
        for t in TEMPS if co else [10,13,17]:
            for q in ([.02,1.] if co else [.32]):
                changes={'ATMOSPHERE-TEMPERATURE':t,'ATMOSPHERE-PRESSURE':q*1e27,
                         'ATMOSPHERE-NGAS':1 if co else 2,'ATMOSPHERE-GAS':'CO2' if co else 'H2O,H2O',
                         'ATMOSPHERE-TYPE':'GSFC[CO2]' if co else 'GSFC[H2O_ortho],GSFC[H2O_para]',
                         'ATMOSPHERE-UNIT':'scl' if co else 'scl,scl',
                         'ATMOSPHERE-ABUN':'1' if co else '1,1',
                         'ATMOSPHERE-TAU':'500000' if co else '45390,45390',
                         'GENERATOR-RANGE1':4.17 if co else 4.44,'GENERATOR-RANGE2':4.37 if co else 5.11}
                s=base
                for k,v in changes.items():
                    s,num=re.subn('<'+k+'>.*','<'+k+'>'+str(v),s)
                    assert num
                yield gas,t,q,s


def grid(archive,folder,request):
    folder.mkdir(exist_ok=True,parents=True)
    rows,log=[],[]
    for gas,t,q,cfg in parameters(archive):
        file=folder/(digest(cfg.encode())+'.rad')
        if not file.exists():
            if not request:raise FileNotFoundError(file)
            time.sleep(.75)
            with urlopen(SERVER,urlencode({'file':cfg,'type':'rad'}).encode(),timeout=60) as response:
                raw=response.read()
            if b'ERROR' in raw or b'Molecular column densities' not in raw:raise ValueError(raw[:400])
            file.write_bytes(raw)
        raw=file.read_bytes()
        print(gas,t,q,flush=True)
        n=float(re.search(rb'column densities .*?: ([\d.E+-]+)',raw).group(1))
        flux=np.loadtxt(io.BytesIO(raw))
        assert flux.shape[1]==(6 if gas=='co2' else 7) and flux[:,-1].max()>0
        log.append([gas,t,q,n,file.stem,digest(raw)])
        for r in flux:
            rows.append([gas,t,n,r[0],r[-1] if gas=='co2' else r[-2],0 if gas=='co2' else r[-1]])
    save('bands.csv','gas T_K N_m2 um first_Jy second_Jy',rows)
    save('band_models.csv','gas T_K Q27 N_m2 config_sha256 response_sha256',log)


def invert(archive):
    with zipfile.ZipFile(archive) as z:
        f,=[k for k in z.namelist() if k.startswith('data/') and k.endswith('G395H-mask-CO-OCS.txt')]
        mask=np.loadtxt(io.BytesIO(z.read(f)))
    with (OUT/'bands.csv').open() as f:models=list(csv.DictReader(f))
    def load(gas,n):
        return np.array([[float(r[k]) for k in ('N_m2','um','first_Jy','second_Jy')]
                         for r in models if r['gas']==gas]).reshape(n,-1,4)
    co=load('co2',10)
    hot=load('hot',3)
    ref=np.genfromtxt(OUT/'zones.csv',delimiter=',',names=True)[-4]
    obs=np.genfromtxt(ROOT/'data/audit/annulus.csv',delimiter=',',names=True)
    results=[]
    for visit in np.unique(obs['visit']):
        rows=obs[obs['visit']==visit]
        w,y=rows['wavelength_um'],rows['MJy_sr']*SCALE
        ci=(w>4.19)&(w<4.35)
        wi=(w>4.45)&(w<5.10)
        idx=np.searchsorted(mask[:,0],w[wi]-.000001)
        assert np.allclose(w[wi],mask[idx,0],rtol=0,atol=1e-6)
        wi[wi]=mask[idx,2]<.0001
        for degree in (2,3):
            def remove(values,axis):
                x=(axis-np.mean(axis))/np.ptp(axis)
                return values-np.polyval(np.polyfit(x,values,degree),x)
            def carbon(par,thin):
                t,n,delta=par
                a=min(3,max(0,int((t-28)//10)))
                u=(t-TEMPS[a])/10
                b=co[2*a:2*a+4]
                curves=b[:,:,2]/(b[:,:,0]*1e-18)
                weight=0 if thin else np.clip((n-b[0,0,0]*1e-18)/((b[1,0,0]-b[0,0,0])*1e-18),0,1)
                pair=(1-u)*curves[:2]+u*curves[2:]
                line=(1-weight)*pair[0]+weight*pair[1]
                return remove(y[ci]-n*np.interp(w[ci]+delta*.001,b[0,:,1],line),w[ci])*1e6
            for thin in [False,True]:
                fitted=least_squares(carbon,[42,.5,.3],bounds=([28,.033,-.9],[68,1.635,.9]),args=(thin,))
                t,n,delta=fitted.x
                qc=production(n*1e18,16,18,tau=500000*2.41**2)*1e-27
                for tw in [10,ref['T_K'],17]:
                    # Preserve the spin-corrected total when changing the ratio.
                    p=ref['opr']
                    x=np.interp(tw,[10,13,17],[0,1,2])
                    k=min(int(x),1)
                    h=(1-x+k)*hot[k]+(x-k)*hot[k+1]
                    template=(h[:,2]*(4*p/(3*(p+1)))+h[:,3]*(4/(p+1)))/(h[:,0]*1e-18)
                    line=remove(np.interp(w[wi]+delta*.001,h[:,1],template),w[wi])
                    signal=remove(y[wi],w[wi])
                    nw=signal@line/(line@line)
                    qw=production(nw*1e18,16,18,tau=45390*2.41**2)*1e-27
                    results.append([int(visit),degree,int(thin),tw,t,delta,n,nw,qc,qw,qc/qw,ci.sum(),wi.sum(),
                                    np.std(fitted.fun),np.std(signal-line*nw)*1e6,int(np.any(fitted.active_mask))])
    save('quotient.csv','visit degree thin_CO2 T_water T_CO2 shift_nm NC18 NW18 QC27 QW27 ratio nc nw rmsC_uJy rmsW_uJy boundary',results)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('archive',type=Path)
    p.add_argument('folder',type=Path)
    p.add_argument('--request',action='store_true')
    args=p.parse_args()
    grid(args.archive,args.folder,args.request)
    invert(args.archive)
