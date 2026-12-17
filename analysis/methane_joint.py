"""Temperature and abundance covariance on one methane spectrum. Never count a residual twice."""
import csv
from functools import lru_cache
import numpy as np
from scipy.optimize import least_squares

from psg_grid import ROOT,OUT,T_METHANE,save


@lru_cache
def models():
    with (OUT/'methane_grid.csv').open() as f:
        spectra=list(csv.DictReader(f))
    with (ROOT/'data/reduction/channels.csv').open() as f:
        obs=[r for r in csv.DictReader(f) if r['gas']=='CH4']
    w,y,s,cut=np.array([[float(r[k]) for k in ('corrected_um','flux_uJy','sigma_uJy','masked')] for r in obs]).T
    grid=[]
    for gas in ('CH4','CH3D'):
        steps=[]
        for t in T_METHANE:
            x,f=np.array([(float(r['um']),float(r['uJy'])) for r in spectra
                          if r['species']==gas and int(r['T_K'])==t]).T
            cut[(w<x.min()-1.e-8)|(w>x.max()+1.e-8)]=1
            steps.append(np.interp(w,x,f))
        grid.append(steps)
    return w,y,s,cut==0,np.array(grid)


def joint(degree,floor,draws=600):
    w,y,s,keep,grid=models()
    lines=grid[:,:,keep]
    basis=np.polynomial.legendre.legvander((w[keep]-3.29)/.04,degree)
    # Empirical discrepancy envelope, fixed before fitting and separate from measurement errors.
    noise=np.hypot(s[keep],floor*lines[0,T_METHANE.index(41)])
    def at(t):
        k=min(len(T_METHANE)-2,max(0,np.searchsorted(T_METHANE,t)-1))
        dt=(t-T_METHANE[k])/(T_METHANE[k+1]-T_METHANE[k])
        return lines[:,k]*(1-dt)+lines[:,k+1]*dt
    def fit(signal):
        z=signal/noise
        def solve(t):
            a=np.column_stack([at(t).T,basis])/noise[:,None]
            c,_,_,_=np.linalg.lstsq(a,z,rcond=None)
            return c,z-a@c
        result=least_squares(lambda p:solve(p[0])[1],[41.1],bounds=(25,60))
        t=result.x[0]
        v,res=solve(t)
        q4,q3=v[0]*18.56,v[1]*2.36
        return np.array([t,q4,q3,25*q3/q4]),res
    best,res=fit(y[keep])
    # A fixed block of four channels shares a sign. Adjacent residuals can be correlated.
    rng=np.random.default_rng(5094)
    block=np.flatnonzero(keep)//4
    model=y[keep]-res*noise
    test=[]
    for i in range(draws):
        signs=rng.choice([-1.,1.],size=block.max()+1)
        trial,_=fit(model+signs[block]*noise*res)
        test.append(trial)
    a=np.array(test)
    lo,hi=np.quantile(a[:,3],[.16,.84])
    return [degree,floor,keep.sum(),*best,res@res/(len(res)-degree-4),draws,lo,hi,
            np.corrcoef(a[:,0],a[:,3])[0,1],np.corrcoef(a[:,1],a[:,2])[0,1],
            np.sum((a[:,0]<=25.001)|(a[:,0]>=59.999)|(a[:,1]<=0)|(a[:,2]<=0))],np.cov(a.T)


def main():
    rows,cov=[],[]
    for degree in [2,3,4]:
        for floor in [0,.02,.05]:
            row,m=joint(degree,floor)
            rows.append(row)
            for name,values in zip(('T_K','Q4_25','Q3D_25','DH_pct'),m):
                cov.append([degree,floor,name,*values])
    save('joint.csv','degree floor channels T_K Q4_25 Q3D_25 DH_pct chi2_red draws p16 p84 corr_T_DH corr_Q boundary',rows)
    save('covariance.csv','degree floor variable T_K Q4_25 Q3D_25 DH_pct',cov)


if __name__=='__main__':
    main()
