"""Replicated scrambled quadrature and radius weights at the VLT phase."""
import argparse
from pathlib import Path
import numpy as np
from aggregate import optics,coarse,WAVE
from dust_precision import index
from systematics_io import rows,save

SEEDS=(2019,2027,3037,4079)
RADII=np.array([.08,.12,.16,.20,.28])


def compute(work):
    for shape in ['chain','tetra']:
        for carbon in (0.,.25):
            for band in ['V','R']:
                lam=WAVE[band]
                m=index(work,lam,carbon)
                big=coarse(m,[18.06])[:,0]
                for seed in SEEDS:
                    print(shape,carbon,band,seed,flush=True)
                    for a in RADII:
                        small=optics(shape,a,m,lam,[18.06],8,10,seed=seed)[[1,3],0]
                        yield [shape,carbon,band,seed,a,*small,*big]


def mixtures():
    intensities={}
    for r in rows('systematics/intensity.csv'):
        key=tuple(r[k] for k in ['shape','carbon','band','seed'])
        intensities.setdefault(key,{})[float(r['radius'])]=[float(r[k]) for k in ['s','p','S','P']]
    # Trapezoidal rule over exactly [0.08, 0.28] microns.
    widths=np.diff(np.r_[RADII[0],(RADII[1:]+RADII[:-1])/2,RADII[-1]])
    for key,values in intensities.items():
        for name,w in [('nodes',np.ones_like(widths)),('interval',widths)]:
            for slope in [2.5,3.5,4.5]:
                a,b,c,d=np.average([values[r] for r in RADII],axis=0,weights=w*RADII**(2-slope))
                for f in [.05,.2,.5]:
                    s,p=f*a+(1-f)*c,f*b+(1-f)*d
                    yield [*key,name,slope,f,100*(s-p)/(s+p)]


def summary():
    groups={}
    for r in rows('systematics/ensemble.csv'):
        key=tuple(r[k] for k in ['shape','carbon','weight','slope','fraction'])
        groups.setdefault(key,{}).setdefault(r['band'],{})[int(r['seed'])]=float(r['pol_pct'])
    for key,p in groups.items():
        v,r=np.array([[p[b][s] for s in SEEDS] for b in 'VR'])
        def stats(y):return [y.mean(),y.std(ddof=1),y.min(),y.max()]
        yield [*key,*stats(v),*stats(r),sum((abs(v+1.05)<=.15)&(abs(r+.82)<=.13))]


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--work',type=Path)
    args=parser.parse_args()
    if args.work:save('intensity.csv','shape carbon band seed radius s p S P',compute(args.work))
    save('ensemble.csv','shape carbon band seed weight slope fraction pol_pct',mixtures())
    save('bands.csv','shape carbon weight slope fraction V sdV minV maxV R sdR minR maxR matches',summary())
