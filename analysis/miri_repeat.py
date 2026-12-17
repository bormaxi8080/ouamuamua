"""Forward fluorescence and a spatial response for the MIRI water blends."""
import argparse
from pathlib import Path
import io
import re
import subprocess
from urllib.parse import urlencode
import numpy as np
from psg_grid import configs,digest,SERVER
from calibration_io import rows
from repeat_io import save
from observed_psf import integrate
from jwst_audit import LINES

# Horizons at JWST, observing midpoints of C106 Table 1, velocities in km/s.
EPOCHS={6:('2025/12/16 06:22',2.201949,1.799072,48.94044,-4.64465,16.9,3.78,6.59,6.91),
        15:('2025/12/27 20:20',2.541235,1.826427,52.24170,13.58965,10.,1.05,6.,6.54)}


def grid(archive,folder,request):
    original=next(configs(archive))[-1]
    for v,(date,rh,dist,solar,observer,t,q,start,end) in EPOCHS.items():
        for scale in (1,.01):
            cfg=original
            for key,value in [('OBJECT-DATE',date),('OBJECT-STAR-DISTANCE',rh),('OBJECT-STAR-VELOCITY',solar),
                              ('OBJECT-OBS-VELOCITY',observer),('GEOMETRY-OBS-ALTITUDE',dist),
                              ('ATMOSPHERE-TEMPERATURE',t),('ATMOSPHERE-PRESSURE',scale*q*1e27),
                              ('ATMOSPHERE-WEIGHT',round(800/np.sqrt(rh),3)),
                              ('GENERATOR-RANGE1',start),('GENERATOR-RANGE2',end),('GENERATOR-RESOLUTION',.10)]:
                cfg,n=re.subn('<'+key+'>.*','<'+key+'>'+str(value),cfg)
                assert n==1
            assert '<DATA>' not in cfg
            path=folder/(digest(cfg.encode())+'.rad')
            if not path.exists() and request:
                raw=subprocess.run(['curl','--retry','2','--max-time','120','-fsS','--data-binary','@-',SERVER],
                    input=urlencode({'file':cfg,'type':'rad'}).encode(),capture_output=True,check=True).stdout
                if b'ERROR' in raw or b'GSFC[H2O_ortho]' not in raw:raise ValueError(raw[:550])
                path.write_bytes(raw)
            raw=path.read_bytes()
            data=np.loadtxt(io.BytesIO(raw))
            assert data.shape[1]==7 and np.isfinite(data).all()
            print(v,scale,path.name,data.shape,data[:,5:].max(),flush=True)
            yield [v,scale,t,q*scale,path.stem,digest(raw)],data[:,[0,5,6]]


def generate(archive,work,request):
    models,points=[],[]
    for meta,data in grid(archive,work,request):
        models.append(meta)
        points.extend([*meta[:2],*r] for r in data if r[1] or r[2])
    save('fluorescence.csv','visit scale T_K Q27 config_sha256 response_sha256',models)
    save('spectrum.csv','visit scale um ortho_Jy para_Jy',points)

def windows():
    from scipy.special import ndtr
    from scipy.optimize import brentq
    from scipy.signal import find_peaks
    points=rows('repeat/spectrum.csv')
    psf=rows('retrieval/psf.csv')
    ratios={(r['visit'],r['um']):float(r['ratio']) for r in rows('calibration/background.csv')
            if (r['sky'],r['degree'],r['edge_nm'],r['common'])==('median','1','6','1')}
    for v in EPOCHS:
        def spectrum(q):
            values=np.array([[float(r[k]) for k in ['um','ortho_Jy','para_Jy']] for r in points
                             if int(r['visit'])==v and float(r['scale'])==q]).T
            return values[0],.75*values[1]+.25*values[2]
        wave,bright=spectrum(1)
        other,weak=spectrum(.01)
        assert np.array_equal(wave,other)
        for lam in LINES[v]:
            x,y,w=np.array([[float(r[k]) for k in ['x_as','y_as','weight']] for r in psf
                            if int(r['visit'])==v and float(r['um'])==lam]).T
            # Use the measured stellar PSF for each window, keeping the same three annuli.
            halos=dict(integrate(v,x,y,w,.002))
            obs=ratios[str(v),str(lam)]
            dx=(wave-lam)*1000
            for width in [1.8,2.,2.2]:
                sigma=np.sqrt((width**2-.1**2)/(8*np.log(2)))
                weight=ndtr((4-dx)/sigma)-ndtr((-4-dx)/sigma)
                power=weight*bright
                full=power.sum()
                ratio=full/((weight*weak).sum()*100)
                # A two-point saturation proxy. No unique spatial opacity follows from a beam average.
                def curve(t):return np.expm1(-t)/(100*np.expm1(-.01*t))
                tau=brentq(lambda t:curve(t)-ratio,1e-9,30)
                peak=power.argmax()
                bins=np.rint((wave-wave.min())*1e5).astype(int)
                assert np.all(np.diff(bins)>0)
                dense=np.zeros(bins[-1]+1)
                dense[bins]=power
                peaks=find_peaks(dense,height=power[peak]*.01)[0]
                concentration=power[abs(wave-wave[peak])<=.00025].sum()/full
                yield [v,lam,width,wave[peak],len(peaks),concentration,power[abs(dx)>4].sum()/full,
                       full*.01,ratio,tau,halos[0](0),halos[0](tau),halos[500](tau),halos[2000](tau),obs]


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--archive',type=Path)
    p.add_argument('--work',type=Path)
    p.add_argument('--request',action='store_true')
    a=p.parse_args()
    if a.archive:
        if not a.work:p.error('Supply --work with --archive')
        generate(a.archive,a.work,a.request)
    save('windows.csv','visit um width_nm peak_um peaks central leak Jy_nm response tau thin nucleus km500 km2000 measured',windows())
