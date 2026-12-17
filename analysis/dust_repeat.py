"""Nested orientation sequences for the largest monomers and two near-zero mixtures."""
from pathlib import Path
import argparse
import numpy as np
from aggregate import optics,coarse,material,WAVE
from calibration_io import rows
from repeat_io import save


def calculate(work):
    sil=material(work/'sil')
    terms=[]
    for shape in ['chain','tetra']:
        for band in ['V','R']:
            lam=WAVE[band]
            m=sil(lam)
            large=coarse(m,[18.06])[:,0]
            for radius in [.28,.20,.16,.12,.08]:
                for order in ([8,10,12] if radius==.28 else [8,10]):
                    path=work/f'{shape}-{band}-{radius}-{order}.npy'
                    if not path.exists():
                        print(path,flush=True)
                        a=optics(shape,radius,m,lam,[18.06],order,11,individual=True)[[1,3],0]
                        assert a.shape==(2,2048) and np.isfinite(a).all()
                        np.save(path,a)
                    a=np.load(path,allow_pickle=False)
                    for n in [512,1024,2048]:
                        terms.append([shape,band,radius,order,n,*a[:,:n].mean(axis=1),*large])
    save('scattering.csv','shape band radius order rotations s p S P',terms)


def models():
    groups={}
    for r in rows('repeat/scattering.csv'):
        key=(r['shape'],r['band'],r['order'],r['rotations'])
        groups.setdefault(key,{})[float(r['radius'])]=[float(r[k]) for k in ['s','p','S','P']]
    for key,group in groups.items():
        for name,radii in [('single_size',[.28]),('previous',[.08,.12,.16,.20]),('extended',[.08,.12,.16,.20,.28])]:
            if not set(radii)<=group.keys():continue
            for slope in ([0] if name=='single_size' else [2.5,3.5,4.5]):
                a,b,c,d=np.average([group[r] for r in radii],axis=0,weights=np.power(radii,2-slope))
                for f in [.05,.20,.50]:
                    s,p=f*a+(1-f)*c,f*b+(1-f)*d
                    yield [*key,name,slope,f,100*(s-p)/(s+p)]


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--work',type=Path)
    a=p.parse_args()
    if a.work:calculate(a.work)
    save('polar.csv','shape band order rotations grid slope fraction pol_pct',models())
