"""Order and orientation convergence for size mixtures, on withheld V and R only."""
import argparse
from pathlib import Path
import numpy as np
from aggregate import optics,coarse,material,WAVE
from calibration_io import save,check

GRAPHITE={'pa':'518670c9a850f3a3b5c3d011d3809088a6f6c1aaf0f3ebc8316574f1d55005a5',
          'pe':'7cf5e0dae097e8d8b385606176825501c3f5094dbba2a6a7fb68fda0ca792013'}
RADII=np.array([.08,.12,.16,.20])


def index(path,lam,carbon):
    host=material(path/'sil')(lam)**2
    inclusions=[]
    for name,digest in GRAPHITE.items():
        data=np.loadtxt(check(path/name,digest),skiprows=5)[::-1]
        n,k=[np.interp(np.log(lam),np.log(data[:,0]),data[:,i]) for i in [3,4]]
        eps=complex(1+n,k)**2
        inclusions.append((eps-host)/(eps+2*host))
    a=carbon*(inclusions[0]+2*inclusions[1])/3
    return np.sqrt(host*(1+2*a)/(1-a))


def simulate(path):
    terms,models=[],[]
    for shape in ['tetra','chain']:
        for carbon in (0.,.25):
            for band in ['V','R']:
                lam=WAVE[band]
                m=index(path,lam,carbon)
                big=coarse(m,[18.06])[:,0]
                for order,power in [(5,7),(8,7),(8,9)]:
                    print(shape,carbon,band,order,power,flush=True)
                    fine=[]
                    for a in RADII:
                        small=optics(shape,a,m,lam,[18.06],order,power)[[1,3],0]
                        fine.append(small)
                        terms.append([shape,carbon,band,order,2**power,a,m.real,m.imag,*small,*big])
                    for slope in [2.5,3.5,4.5]:
                        small=np.average(fine,axis=0,weights=RADII**(2-slope))
                        for fraction in [.05,.2,.5]:
                            s,p=fraction*small+(1-fraction)*big
                            models.append([shape,carbon,band,order,2**power,slope,fraction,100*(s-p)/(s+p)])
    key='shape carbon band order rotations '
    save('terms.csv',key+'radius_um n k s p S P',terms)
    save('precision.csv',key+'slope fraction pol_pct',models)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('work',type=Path)
    simulate(parser.parse_args().work)
