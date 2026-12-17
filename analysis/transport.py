"""Velocity-resolved line transfer with an isotropic Haser parent and measured PSF."""
import argparse
from pathlib import Path

import numpy as np
from scipy.special import ndtr,roots_legendre
from calibration_io import sha
from systematics_io import rows,save,OUT
from line_checks import HITRAN,TIPS

# Name, global isotope ID, molecule ID and local isotope ID.
SPECIES={'H2O':(1,1,1),'H218O':(2,1,2),'HDO':(4,1,4),'CO2':(7,2,1),
         'CH4':(32,6,1),'SO2':(42,9,1),'NH3':(45,11,1),'H2CO':(64,20,1),
         'HCN':(70,23,1),'CS2':(131,53,1)}


def sources(folder):
    known={r['file']:r['sha256'] for r in rows('systematics/molecules.csv')} if (OUT/'molecules.csv').exists() else {}
    for gas,(i,number,iso) in SPECIES.items():
        n='H2O18' if i==2 else gas
        table='tips' if i==1 else 'q'+n
        linefile={1:'hit',32:'ch4v2',42:'so2v2'}.get(i,'hit'+n)
        bounds={32:'1558.98&numax=1571.02',42:'1558.99&numax=1571.01'}.get(i,'1559&numax=1571')
        url=HITRAN if i==1 else HITRAN.split('=')[0]+f'={i}&numin='+bounds
        for name,uri in [(linefile,url),(table,TIPS.replace('q1.',f'q{i}.'))]:
            digest=sha(folder/name)
            if known and known[name]!=digest:raise ValueError(name)
            yield [gas,i,number,iso,name,digest,uri]


def screen(folder):
    files=rows('systematics/molecules.csv')
    for gas,(i,number,iso) in SPECIES.items():
        lines,table=[folder/r['file'] for r in files if r['gas']==gas]
        t,q=np.loadtxt(table).T
        raw=lines.read_text().splitlines()
        if not all((int(r[:2]),int(r[2]))==(number,iso) for r in raw):raise ValueError(lines)
        nu,S,E=np.array([[float(r[a:b]) for a,b in [(3,15),(15,25),(45,55)]] for r in raw]).T
        # Rest-frame comparison, all line lists truncated to the same wavenumber domain.
        assert np.all(np.diff(nu)>=0) and len(set(raw))==len(raw)
        mask=(nu>=1559)&(nu<=1571)
        assert mask.any()
        nu,S,E=nu[mask],S[mask],E[mask]
        wave=1e4/nu
        dist=(wave-6.391)*1e3
        for temp in [10,50,100]:
            strength=S*np.interp(296,t,q)/np.interp(temp,t,q)*np.exp(-1.438776877*E*(1/temp-1/296))
            strength*=np.expm1(-1.438776877*nu/temp)/np.expm1(-1.438776877*nu/296)
            for width in [1.8,2.,2.2]:
                sigma=width/np.sqrt(8*np.log(2))
                gaussian=ndtr((4-dist)/sigma)-ndtr((-4-dist)/sigma)
                lorentz=(np.arctan(2*(4-dist)/width)-np.arctan(2*(-4-dist)/width))/np.pi
                for name,weight in [('G',gaussian),('wings',.9*gaussian+.1*lorentz)]:
                    weighted=strength*weight
                    k=np.argmax(weighted)
                    yield [gas,temp,width,name,len(wave),int(sum(abs(dist)<=4)),wave[k],E[k],
                           weighted.sum(),weighted[abs(dist)>4].sum()]


def apertures(rho,visit,um):
    x,y,w=np.array([[float(r[k]) for k in ['x_as','y_as','weight']] for r in rows('retrieval/psf.csv')
                    if r['visit']==visit and r['um']==um]).T
    d=np.hypot(x,y)[:,None]
    def disk(r):
        with np.errstate(divide='ignore',invalid='ignore'):
            mu=(rho**2+d**2-r*r)/(2*d*rho)
        return np.sum(w[:,None]*np.where(d==0,rho<r,np.arccos(np.clip(mu,-1,1))/np.pi),axis=0)
    return disk(.5),(disk(1.5)-disk(1))/5


def solve(step,n):
    rho=np.arange(step/2,3,step)
    a,wt=roots_legendre(n)
    angle=a*np.pi/2
    windows=[r for r in rows('repeat/windows.csv') if r['width_nm']=='2']
    depth=rows('calibration/depth.csv')
    for visit,rh,delta in [('6',2.202,1.799),('15',2.541,1.826)]:
        subset=[r for r in windows if r['visit']==visit]
        beams={r['um']:apertures(rho,visit,r['um']) for r in subset}
        speed=.8/np.sqrt(rh)
        scale=speed*82000*rh**2
        distance=rho[:,None]*(delta*149597870.7*np.pi/648000)/np.cos(angle)
        for length in [0,500,2000]:
            parent=np.exp(-distance/scale)
            if length:parent=(parent-np.exp(-distance/length))*scale/(scale-length)
            for b in [.15,.30,.60]:
                u=np.linspace(-speed-6*b,speed+6*b,161)
                profile=np.exp(-((u[None,:]-speed*np.sin(angle[:,None]))/b)**2)
                # dr_los / r² = dθ / impact. Column relative to the lossless column at 0.25 arcsec.
                kernel=((parent*wt/2)@profile)*(.25/rho[:,None])
                transparent=rho*np.trapezoid(kernel,u,axis=1)
                for r in subset:
                    lam=r['um']
                    d,=[p for p in depth if p['visit']==visit and p['um']==lam and
                        float(p['b_kms'])==b and p['rho_as']=='0.25']
                    tau=float(d['tau'])
                    # Formal solution for a constant source function and no incident background.
                    bright=rho*np.trapezoid(-np.expm1(-tau*kernel)/tau,u,axis=1)
                    core,ring=beams[lam]
                    def ratio(v):return (ring@v)/(core@v)
                    yield [visit,lam,length,b,step,n,tau,kernel.max()*tau,ratio(transparent),
                           ratio(bright),float(r['measured']),r[{0:'nucleus',500:'km500',2000:'km2000'}[length]]]


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--work',type=Path)
    args=parser.parse_args()
    if args.work:
        save('molecules.csv','gas global_id number isotope file sha256 url',sources(args.work))
        save('neighbors.csv','gas T_K width_nm response total inside peak_um E_cm strength outside',screen(args.work))
    save('transfer.csv','visit um km b_kms step_as nodes tau_ref peak_tau thin ratio observed proxy',
         (r for step,n in [(.004,96),(.002,192)] for r in solve(step,n)))
