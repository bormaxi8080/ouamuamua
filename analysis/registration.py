"""Estimate nuisance-line offsets outside the methane mask and test a conditional transfer."""
import argparse
import io
import zipfile
from pathlib import Path

import numpy as np
from scipy.ndimage import gaussian_filter1d
from scipy.optimize import least_squares,nnls,minimize_scalar
from scipy.interpolate import PchipInterpolator
from validation_io import rows,save
from line_checks import verify
from methane_joint import models,T_METHANE

GASES=['OH','CH3OH','H2CO']


def extract(work):
    with zipfile.ZipFile(verify(work,'zen86.zip')) as z:
        key,=[n for n in z.namelist() if n.startswith('data/') and '3.47um' in n and n.endswith('G395H.txt')]
        x,y,e=np.loadtxt(io.BytesIO(z.read(key))).T
        save('control.csv','um flux_uJy sigma_uJy',zip(x,1e6*y,1e6*e))


def solve(t,width,degree,grid,obs):
    a=np.array([[float(r[k]) for k in ['um',*GASES]] for r in grid if int(r['T'])==t])
    w=a[:,0]
    assert np.allclose(np.diff(w),.000030,rtol=0,atol=1e-9)
    sigma=np.sqrt(width**2-.30**2)/2.354820045/.03
    templates=gaussian_filter1d(a[:,1:]*1e6,sigma,axis=0)
    x,y,e=obs
    v=np.polynomial.legendre.legvander((x-3.545)/.075,degree)/e[:,None]
    q=np.linalg.qr(v,mode='reduced')[0]
    def residual(z):return z-q@(q.T@z)
    flux=residual(y/e)
    def fit(delta):
        design=np.column_stack([np.interp(x+d/1000,w,s) for d,s in zip(delta,templates.T)])
        design=residual(design/e[:,None])
        coeff,_=nnls(design,flux)
        return flux-design@coeff,coeff
    def common(d):return np.sum(fit([d]*3)[0]**2)
    best=minimize_scalar(common,method='bounded',bounds=(-.9,.9))
    opt=least_squares(lambda ds:fit(ds)[0],[best.x]*3,bounds=(-.9,.9))
    assert opt.success
    diff,amp=fit(opt.x)
    chi=diff@diff
    dof=len(x)-degree-7
    errors=np.sqrt(np.diag(np.linalg.pinv(opt.jac.T@opt.jac))*chi/dof)
    for k,gas in enumerate(GASES):
        other=[j for j in range(3) if j!=k]
        def profile(d):
            def free(ds):
                z=opt.x.copy()
                z[other]=ds
                z[k]=d
                return fit(z)[0]
            return 2*least_squares(free,opt.x[other],bounds=(-.9,.9)).cost
        yield [t,width,degree,gas,best.x,opt.x[k],errors[k],amp[k],dof,chi/dof,
               best.fun-chi,profile(.399)-chi,int(bool(opt.active_mask[k]) or amp[k]==0)]


def transfer(offsets):
    x,_,s,mask,grid=models()
    raw=rows('systematics/templates.csv')
    basis=np.polynomial.legendre.legvander((x-3.29)/.04,2)
    # Test a relative shift of the stored templates only, without re-labelling the data.
    mask=mask.copy()
    mask[:2]=False
    mask[-2:]=False
    offsets={'archive':np.full(3,.399),**offsets}
    for source,delta in offsets.items():
        y=np.array([float(r['raw']) for r in raw])[mask]
        for gas,d in zip(GASES,delta):
            p=PchipInterpolator(x,[float(r[gas]) for r in raw],extrapolate=False)
            y-=p(x[mask]+(d-.399)*.001)
        assert np.isfinite(y).all()
        for floor in [0,.05]:
            err=np.hypot(s,grid[0,T_METHANE.index(41)]*floor)[mask]
            def fit(t):
                i=np.clip(np.searchsorted(T_METHANE,t)-1,0,len(T_METHANE)-2)
                f=(t-T_METHANE[i])/(T_METHANE[i+1]-T_METHANE[i])
                design=np.column_stack([((1-f)*grid[:,i]+f*grid[:,i+1]).T,basis])[mask]
                p=np.linalg.lstsq(design/err[:,None],y/err,rcond=None)[0]
                return np.sum(((design@p-y)/err)**2),25*p[1]*2.36/(p[0]*18.56)
            tests=T_METHANE+[minimize_scalar(lambda t:fit(t)[0],bounds=(a,b),method='bounded').x
                             for a,b in zip(T_METHANE,T_METHANE[1:])]
            t=min(tests,key=lambda t:fit(t)[0])
            chi,dh=fit(t)
            yield [source,floor,int(mask.sum()),*delta,t,dh,chi/(mask.sum()-6)]


def evaluate():
    obs=np.array([[float(r[k]) for k in ('um','flux_uJy','sigma_uJy')] for r in rows('validation/control.csv')]).T
    grid=rows('validation/blends.csv')
    results=[r for t in [27,34,41] for f in [1.20,1.32,1.44] for d in [2,3] for r in solve(t,f,d,grid,obs)]
    save('offsets.csv','T width_nm degree gas common_nm delta_nm formal_nm amplitude dof chi2_red gain penalty flag',results)
    offsets={}
    for t in [27,34,41]:
        subset=[r for r in results if r[:3]==[t,1.32,3]]
        offsets['common'+str(t)]=[subset[0][4]]*3
        offsets['split'+str(t)]=[r[5] for r in subset]
    save('isotope.csv','case floor n OH CH3OH H2CO T_K DH_pct chi2_red',transfer(offsets))


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--work',type=Path)
    args=p.parse_args()
    if args.work:extract(args.work)
    evaluate()
