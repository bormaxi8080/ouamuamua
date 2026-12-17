"""Methane blend diagnostics and independent checks on MIRI line windows."""
import argparse
import io
from pathlib import Path
import zipfile

import numpy as np
from scipy.optimize import minimize_scalar
from calibration_io import check,rows,save
from jwst_audit import cube,LINES,BACK,centre
from methane_joint import models,T_METHANE

HITRAN='https://hitran.org/lbl/api?iso_ids_list=1&numin=1440&numax=1670'
TIPS='https://hitran.org/data/Q/q1.txt'
SCALES=np.array([3.6e24/1.37e26,9.1e23/3.92e24,1.3e25/9.80e26])


def verify(files,name):
    return check(files/name,next(r['sha256'] for r in rows('audit/products.csv') if r['file']==name))


def contaminants(files):
    w,y,e,keep,lines=models()
    components=[]
    with zipfile.ZipFile(verify(files,'zen86.zip')) as z:
        for gas in ['CH3OH','H2CO','OH']:
            key,=[k for k in z.namelist() if k.startswith('data/CH4/spectra/') and
                  '.'+gas+'-' in k and k.endswith('-for-CH4-fits.txt')]
            raw=z.read(key).decode().split('results_dat.txt')[1].split('results_log.txt')[0]
            x,obs,sigma,m,b=np.loadtxt(io.StringIO(raw)).T
            assert np.max(abs(x+.000399-w))<1e-8
            components.append((m-b)*1e6)
    components=np.array(components).T
    recovered=obs*1e6-components.sum(axis=1)
    instrument=sigma*1e6
    assert np.max(abs(recovered-y))<.001
    expected=np.sqrt(instrument**2+(components**2)@(SCALES**2*[2,1,1]))
    assert np.max(abs(expected[keep]-e[keep]))<.001
    return obs,components,recovered


def methane(files):
    w,y,e,keep,lines=models()
    obs,components,recovered=contaminants(files)
    basis=np.polynomial.legendre.legvander((w-3.29)/.04,2)
    def fit(active,scale,floor):
        # A single perturbation per species moves the entire contaminant template.
        noise=np.hypot(e,floor*lines[0,T_METHANE.index(41)])
        corrected=recovered-components@(scale*SCALES)
        def solve(t):
            j=np.clip(np.searchsorted(T_METHANE,t)-1,0,len(T_METHANE)-2)
            f=(t-T_METHANE[j])/(T_METHANE[j+1]-T_METHANE[j])
            design=np.column_stack([(lines[:,j]*(1-f)+lines[:,j+1]*f).T,basis])/noise[:,None]
            values=corrected/noise
            coeff=np.linalg.lstsq(design[active],values[active],rcond=None)[0]
            residual=values-design@coeff
            return np.sum(residual[active]**2),25*coeff[1]*2.36/(coeff[0]*18.56),residual
        # Search all temperature intervals, including the knots.
        candidates=T_METHANE+[minimize_scalar(lambda u:solve(u)[0],bounds=(a,b),method='bounded').x
                              for a,b in zip(T_METHANE,T_METHANE[1:])]
        t=min(candidates,key=lambda u:solve(u)[0])
        chi,ratio,res=solve(t)
        return [active.sum(),t,ratio,chi,chi/(active.sum()-6)],res
    fits,channels=[],[]
    for floor in [0.,.02,.05]:
        base,res=fit(keep,np.zeros(3),floor)
        fits.append([floor,'all',0,*base])
        for i,name in enumerate(['CH3OH','H2CO','OH']):
            for sign in [-1,1]:
                fit1,_=fit(keep,np.eye(3)[i]*sign,floor)
                fits.append([floor,name,sign,*fit1])
        for i in np.flatnonzero(keep):
            mask=keep.copy()
            mask[i]=False
            fit1,_=fit(mask,np.zeros(3),floor)
            channels.append([floor,i,w[i],obs[i]*1e6,*components[i],recovered[i],y[i],res[i],
                             res[i]**2/base[3],fit1[2],fit1[2]-base[2]])
    save('blends.csv','floor species offset channels T_K DH_pct chi2 reduced',fits)
    save('influence.csv','floor channel um raw CH3OH H2CO OH recovered archive z share omit_DH delta_pp',channels)


def opacity(files):
    # Local LTE lower-level populations. Individual line centre, no instrumental convolution.
    h=check(files/'hit','bdccf1f79324e3671fc798c3dc1f93c5596c51d08c36277bffb419420d88cfb1')
    table=check(files/'part','3d6812b28d411597564006e8c51dd3e3b0bf4f5a47c8c055d1ed25cbff9375a2')
    temp,q=np.loadtxt(table).T
    transitions=[r for r in h.read_text().splitlines() if r[:3]==' 11' and r[67:82].split()==['0','1','0']
                 and r[82:97].split()==['0','0','0']]
    for visit,(rh,delta,T,Q) in [(6,(2.202,1.799,16.9,3.78e27)),(15,(2.541,1.826,10.,1.05e27))]:
        speed=.8/np.sqrt(rh)
        # Independent scale from the paper's Q with a steady 1/r² parent density.
        for lam in LINES[visit]:
            hits=[]
            for line in transitions:
                nu,S,E=[float(line[i:j]) for i,j in ((3,15),(15,25),(45,55))]
                if abs(1e4/nu-lam)>.004:continue
                strength=S*np.interp(296,temp,q)/np.interp(T,temp,q)*np.exp(-1.438776877*E*(1/T-1/296))
                strength*=np.expm1(-1.438776877*nu/T)/np.expm1(-1.438776877*nu/296)
                hits.append((strength,nu,E,line))
            strength,nu,E,line=max(hits)
            upper,lower=['_'.join(line[i:i+15].split()[:3]) for i in (97,112)]
            for rho in [.25,1.25]:
                column=Q/(4*speed*1e5*delta*1.495978707e13*rho*np.pi/648000)
                for b in [.15,.30,.60]:
                    tau=column*strength/(np.sqrt(np.pi)*nu*b/299792.458)
                    yield [visit,lam,T,rho,b,len(hits),1e4/nu,upper,lower,E,column,strength,tau]


def sky(files):
    def read(visit):
        name,=[r['file'] for r in rows('audit/products.csv') if f'-o{visit:03d}_' in r['file']]
        return cube(verify(files,name))
    for visit,back in BACK.items():
        a,w,step,_,_=read(visit)
        bg,x,*_=read(back)
        assert np.array_equal(x,w)
        sky0=np.nanmedian(bg,axis=(1,2))
        cx,cy=centre(a-sky0[:,None,None])
        yy,xx=np.indices(a.shape[1:])
        r=np.hypot(yy-cy,xx-cx)*round(step,5)
        for lam in LINES[visit]:
            for skyname,background in [('median',sky0),('trim',np.nanmean(np.where(
                abs(bg-sky0[:,None,None])<=4*1.4826*np.nanmedian(abs(bg-sky0[:,None,None]),axis=(1,2),keepdims=True),
                bg,np.nan),axis=(1,2))),('none',np.zeros_like(w))]:
                dx=w-lam
                core=abs(dx)<=.004
                for low,high,order in [(.006,.010,1),(.006,.010,2),(.008,.012,1)]:
                    wings=(abs(dx)>=low)&(abs(dx)<=high)
                    for common in [0,1]:
                        result=[]
                        for aperture in [r<.5,(r>=1)&(r<1.5)]:
                            px=a[:,aperture]
                            valid=np.all(np.isfinite(px[core|wings]),axis=0)
                            if common:px=px[:,valid]
                            spectrum=np.nanmean(px,axis=1)-background
                            base=np.polyfit(dx[wings],spectrum[wings],order)
                            line=(spectrum[core]-np.polyval(base,dx[core])).sum()*(w[1]-w[0])*1000
                            result.extend([px.shape[1],line])
                        yield [visit,lam,skyname,order,round(low*1000),common,*result,result[3]/result[1]]


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('work',type=Path)
    files=parser.parse_args().work
    methane(files)
    save('depth.csv','visit um T_K rho_as b_kms count rest_um upper lower E_cm column_cm2 strength tau',opacity(files))
    save('background.csv','visit um sky degree edge_nm common n_core core n_ring ring ratio',sky(files))
