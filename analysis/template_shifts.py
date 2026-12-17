"""Sub-channel registration of publicly released contaminant templates."""
import argparse
from pathlib import Path
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.optimize import minimize_scalar
from line_checks import contaminants
from methane_joint import models,T_METHANE
from systematics_io import save,rows

GASES=['CH3OH','H2CO','OH']


def extract(path):
    raw,parts,_=contaminants(path)
    w,_,_,keep,_=models()
    return [[x,int(k),y*1e6,*g] for x,k,y,g in zip(w,keep,raw,parts)]


def trials():
    x,y,s,keep,lines=models()
    data=rows('systematics/templates.csv')
    raw,*parts=np.array([[float(r[k]) for k in ['raw',*GASES]] for r in data]).T
    assert np.max(abs(raw-sum(parts)-y))<.001
    assert np.array_equal(keep,[bool(int(r['active'])) for r in data])
    # Both directions use identical support, including the channel at the mask boundary.
    active=keep.copy()
    active[[0,-1]]=False
    spacing=np.median(np.diff(x))
    basis=np.polynomial.legendre.legvander((x-3.29)/.04,2)
    for method in ['linear','pchip']:
        for target in ['all',*GASES]:
            for shift in [-.5,-.25,0.,.25,.5]:
                xp=x[active]-shift*spacing
                signal=raw[active].copy()
                for gas,p in zip(GASES,parts):
                    if target not in ('all',gas):signal-=p[active]
                    elif method=='linear':signal-=np.interp(xp,x,p)
                    else:signal-=PchipInterpolator(x,p,extrapolate=False)(xp)
                for floor in [0.,.02,.05]:
                    err=np.hypot(s,floor*lines[0,T_METHANE.index(41)])[active]
                    def solve(t):
                        j=np.clip(np.searchsorted(T_METHANE,t)-1,0,len(T_METHANE)-2)
                        f=(t-T_METHANE[j])/(T_METHANE[j+1]-T_METHANE[j])
                        design=np.column_stack([(lines[:,j]*(1-f)+lines[:,j+1]*f).T,basis])[active]
                        a=np.linalg.lstsq(design/err[:,None],signal/err,rcond=None)[0]
                        cost=np.sum(((signal-design@a)/err)**2)
                        return cost,25*a[1]*2.36/(a[0]*18.56)
                    opt=T_METHANE+[minimize_scalar(lambda t:solve(t)[0],bounds=(a,b),method='bounded').x
                                   for a,b in zip(T_METHANE,T_METHANE[1:])]
                    temp=min(opt,key=lambda t:solve(t)[0])
                    chi,dh=solve(temp)
                    yield [method,target,shift,spacing*1000*shift,floor,int(active.sum()),temp,dh,chi,chi/(active.sum()-6)]


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--work',type=Path)
    args=parser.parse_args()
    if args.work:save('templates.csv','um active raw CH3OH H2CO OH',extract(args.work))
    save('shifts.csv','method species pixel nm floor n T_K DH_pct chi2 reduced',trials())
