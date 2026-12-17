"""Finite sphere clusters at VLT phases and ALMA frequencies, with one material law."""
import argparse
import csv
from functools import lru_cache
from pathlib import Path
import numpy as np
import miepython as mie
from scipy.stats import qmc
from scipy.spatial.transform import Rotation
import treams as tm
from psg_grid import ROOT,save,digest

URL='https://www.astro.princeton.edu/~draine/dust/diel/callindex.out_silD03'
SHA='31072857d3fe8acf08bf58d02dd2ea12b0fd9480ee284450ad68c7ea416afb6b'
SHAPES={'single':[[0,0,0]],'chain':[[i*2,0,0] for i in range(4)],
        'tetra':np.array([[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]])/np.sqrt(2)}
WAVE={'V':.55,'R':.65,'I':.8}
RADIUS=(.04,.08,.12,.16,.20,.28)


def material(path):
    if digest(path.read_bytes())!=SHA:raise ValueError('Check the optical table revision')
    data=np.loadtxt(path,skiprows=5)[::-1]
    def m(lam):
        n,k=[np.interp(np.log(lam),np.log(data[:,0]),data[:,j]) for j in (3,4)]
        return complex(1+n,k)
    return m


@lru_cache
def directions(power,seed=2019):
    # Haar rotations from three uniform variates (Shoemake quaternions).
    a,b,c=qmc.Sobol(3,scramble=True,seed=seed).random_base2(power).T
    quat=np.stack((np.sqrt(1-a)*np.sin(2*np.pi*b),np.sqrt(1-a)*np.cos(2*np.pi*b),
                   np.sqrt(a)*np.sin(2*np.pi*c),np.sqrt(a)*np.cos(2*np.pi*c)),axis=1)
    return Rotation.from_quat(quat).as_matrix().transpose(2,0,1)


def optics(shape,radius,m,lam,phases,order,power,individual=False,seed=2019):
    xyz=np.array(SHAPES[shape],float)
    xyz-=xyz.mean(axis=0)
    k=2*np.pi/lam
    sphere=tm.TMatrix.sphere(order,k,radius,[tm.Material(m*m),tm.Material()])
    bare=tm.TMatrix.cluster([sphere]*len(xyz),xyz*radius)
    full=bare.interaction.solve() if len(xyz)>1 else bare
    ex,ey,ez=directions(power,seed)
    basis=tm.PlaneWaveBasisByUnitVector([(*v,h) for v in ez for h in (0,1)])
    waves=np.asarray(tm.expand((bare.basis,basis),k0=k))
    scatter=[(np.asarray(t)@waves).reshape(len(t),len(ez),2) for t in (bare,full)]
    area=np.pi*radius**2*len(xyz)
    dist=1e5*lam
    values=[]
    for angle in np.radians(phases):
        n=np.sin(angle)*ex-np.cos(angle)*ez
        fields=np.asarray(tm.efield(n*dist,basis=bare.basis,k0=k,modetype='singular'))
        pair=[]
        for pol in (ey,np.cos(angle)*ex+np.sin(angle)*ez):
            proj=np.einsum('ijk,ij->ik',fields,pol)
            for incoming in scatter:
                amp=np.einsum('ij,jik->ik',proj,incoming)
                if individual:pair.append((np.abs(amp)**2).mean(axis=1)*dist**2/area)
                else:pair.append((np.abs(amp)**2).mean()*dist**2/area)
        values.append(pair)
    if individual:return np.array(values).transpose(1,0,2)
    return np.array(values).T


def rayleigh(shape,m,x):
    # Coupled electrostatic dipoles, sufficient for a << lambda in the millimetre band.
    xyz=np.array(SHAPES[shape])
    alpha=(m*m-1)/(m*m+2)
    a=np.eye(3*len(xyz),dtype=complex)
    for i,r in enumerate(xyz):
        for j,s in enumerate(xyz):
            if i==j:continue
            d=np.linalg.norm(r-s)
            q=(r-s)/d
            a[3*i:3*i+3,3*j:3*j+3]=-alpha*(3*np.outer(q,q)-np.eye(3))/d**3
    e=np.linalg.solve(a,np.tile(np.eye(3),(len(xyz),1)))
    return 4*x*alpha.imag*np.sum(abs(e)**2)/(3*len(xyz))


def coarse(m,phases):
    c=np.cos(np.radians(phases)/2)
    z=np.sqrt(m*m-1+c*c)
    return np.array([abs((c-z)/(c+z))**2,abs((m*m*c-z)/(m*m*c+z))**2])/(4*np.pi)


def thermal(m,lam):
    a=np.geomspace(1.01,1e4,320)
    area=np.exp(3.5*999*np.log1p(-1/a))/np.sqrt(a)
    ext,sca,_,_=mie.efficiencies_mx(m.conjugate(),2*np.pi*a/lam)
    return (ext-sca)@area/area.sum()


def rows(name):
    with (ROOT/'data'/name).open() as f:return list(csv.DictReader(f))


def main(path,order=8,power=8):
    m=material(path)
    optical=rows('comparison/polarimetry.csv')
    alma=rows('audit/alma.csv')
    band=np.array([r['band'] for r in optical])
    angles,pr,dp=np.array([[float(r[k]) for r in optical] for k in ['phase_deg','Pr_pct','error_pct']])
    train=(angles>20)&np.array([r['flag']!='b' for r in optical])
    spectra=continuum(m,alma)
    grid,phase=[],[]
    large=np.zeros((2,len(band)))
    for filt,z in WAVE.items():large[:,band==filt]=coarse(m(z),angles[band==filt])
    for shape in SHAPES:
        for a in RADIUS:
            print(shape,a,flush=True)
            scattering=np.zeros((4,len(band)))
            for filt,z in WAVE.items():
                active=band==filt
                out=optics(shape,a,m(z),z,angles[active],order,power)
                scattering[:,active]=out
                if shape=='single':
                    s,p=mie.S1_S2(m(z).conjugate(),2*np.pi*a/z,-np.cos(np.radians(angles[active])),norm='qsca')
                    assert np.allclose(out[[1,3]],np.abs([s,p])**2/2,rtol=1e-4,atol=1e-10)
            for coupled in ([1] if shape=='single' else [0,1]):
                small=scattering[[coupled,2+coupled]]
                for i,r in enumerate(optical):
                    phase.append([shape,a,coupled,band[i],angles[i],*small[:,i],*large[:,i],int(train[i])])
                for frac in [.01,.05,.2,.5,.8]:
                    s,p=frac*small+(1-frac)*large
                    pol=100*(s-p)/(s+p)
                    mm_score,flux=spectra[shape,a,coupled,frac]
                    score=mm_score+np.sum((((pol-pr)/dp)**2)[train])
                    grid.append([shape,a,coupled,frac,order,2**power,score,flux[-1],*pol])
    save('phase.csv','shape radius_um coupled band phase_deg s_fine p_fine s_large p_large used',phase)
    keys=['P'+r['band']+r['phase_deg'].replace('.','_') for r in optical]
    save('aggregate.csv','shape radius_um coupled fraction order directions score flux106 '+' '.join(keys),grid)


def continuum(m,alma):
    freq,y,err=np.array([[float(r[k]) for r in alma] for k in ['frequency_GHz','flux_uJy','rms_uJy']])
    mm=np.array([r['fit']=='1' for r in alma])
    lam=299792.458/freq
    planck=freq**3/np.expm1(.04799243*freq/197)
    bb=np.array([thermal(m(z),z) for z in lam])
    spectra={}
    for shape in SHAPES:
        for a in RADIUS:
            for coupled in ([1] if shape=='single' else [0,1]):
                fine=np.array([rayleigh(shape if coupled else 'single',m(z),2*np.pi*a/z) for z in lam])
                for frac in [.01,.05,.2,.5,.8]:
                    fl=(frac*fine+(1-frac)*bb)*planck
                    amp=np.sum((fl*y/err**2)[mm])/np.sum(((fl/err)**2)[mm])
                    spectra[shape,a,coupled,frac]=np.sum((((amp*fl-y)/err)**2)[mm]),amp*fl
    save('indices.csv','um n k',[[z,m(z).real,m(z).imag] for z in [*WAVE.values(),*lam]])
    save('continuum.csv','shape radius_um coupled fraction score flux350 flux236 flux139 flux106',
         [[*key,s,*flux] for key,(s,flux) in spectra.items()])
    return spectra


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('silicate',type=Path)
    p.add_argument('--order',type=int,default=8)
    p.add_argument('--power',type=int,default=8)
    args=p.parse_args()
    main(args.silicate,args.order,args.power)
