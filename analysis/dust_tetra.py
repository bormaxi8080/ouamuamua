"""Deterministic orientation averages for the four touching spheres of 2I."""
import argparse
import hashlib
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from itertools import product
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
from scipy.integrate import lebedev_rule
import treams as tm

from aggregate import coarse
from calibration_io import ROOT, save
from dust_precision import index
from dust_spectrum import ANGLE, DIST, SHAPES, rotation
from dust_symmetry import SIGNS, axial, response, take, turns

DEGREES = (11,17,23,29,41)
SPINS = 24
RADII = tuple(i/200 for i in range(16,57))
CARBON = (0.,.25)
OUT = ROOT/'data/tetra'
XYZ = SHAPES['tetra']


def rule(degree):
    """Group the sphere by permutations and even sign flips (full Td)."""
    xyz,w = lebedev_rule(degree)
    canonical = np.sort(abs(xyz),axis=0)[::-1].copy()
    canonical[-1] *= np.sign(xyz.prod(axis=0))
    _,idx,group,count = np.unique(canonical.T.round(13),axis=0,return_index=True,
                                  return_inverse=True,return_counts=True)
    rays = canonical.T[idx]
    np.testing.assert_allclose(rays[group],canonical.T,atol=1e-13)
    weights = np.bincount(group,w)/(4*np.pi)
    np.testing.assert_allclose(weights.sum(),1.,atol=1e-13,rtol=0.)
    assert weights.min()>0
    return rays,weights,count


def frames(ez,spins,offset=0.):
    # Canonical rays never approach the z axis. Sample the scattering plane
    # around each ray. Incident helicities are incoherent and equiprobable.
    ey = np.cross([0.,0.,1.],ez)
    ey /= np.linalg.norm(ey,axis=1)[:,None]
    ex = np.cross(ey,ez)
    a = 2*np.pi*(np.arange(spins)+offset)/spins
    x = ex[:,None]*np.cos(a)[:,None]+ey[:,None]*np.sin(a)[:,None]
    return x,np.cross(ez[:,None],x),ez


def prepare(order,x,y,z):
    b = tm.SphericalWaveBasis.default(order)
    plane = tm.PlaneWaveBasisByUnitVector([(*v,h) for v in z for h in (0,1)])
    inc = np.asarray(tm.expand((b,plane),k0=1.)).reshape(len(b),len(z),2)
    angle = np.radians(ANGLE)
    n = np.sin(angle)*x-np.cos(angle)*z[:,None]
    field = np.asarray(tm.efield(n.reshape(-1,3)*DIST,basis=b,k0=1.,modetype='singular'))
    pol = np.stack([y,np.cos(angle)*x+np.sin(angle)*z[:,None]],axis=2)
    proj = np.einsum('ijk,ihj->ihk',field,pol.reshape(-1,2,3))
    return inc,proj.reshape(len(z),-1,len(b)).copy(),XYZ@z.T,XYZ@n.reshape(-1,3).T


@lru_cache(maxsize=2)
def quadrature(order,degrees,spins,offset):
    rules = [rule(d) for d in degrees]
    rays,inv = np.unique(np.concatenate([r for r,w,c in rules]),axis=0,return_inverse=True)
    weights = np.zeros((len(rules),len(rays)))
    for row,ids,(_,w,_) in zip(weights,np.split(inv,np.cumsum([len(w) for r,w,c in rules])[:-1]),rules):
        row[ids] = w
    return prepare(order,*frames(rays,spins,offset)),weights


def scatter(order,size,indices,channels):
    """Reuse each incident field at every spin before forming intensities."""
    inc,proj,zin,zout = channels
    axes = turns(order)
    block = axial(order,2*size)
    kernels = []
    for j in range(1,4):
        u = rotation(order,tuple(XYZ[0]-XYZ[j]))
        kernels.append(u@block@u.conj().T@axes[j])
    local = np.stack([take(u,inc) for u in axes])*np.exp(1j*size*zin)[:,None,:,None]
    spheres = [np.asarray(tm.TMatrix.sphere(order,1.,size,[tm.Material(m*m),tm.Material()]))
               for m in indices]
    modes = []
    for signs in SIGNS:
        g = sum(s*t for s,t in zip(signs[1:],kernels))
        waves = np.einsum('a,ajik->jik',signs,local).reshape(len(inc),-1)
        modes.append([response(t,g)@waves for t in spheres])
    # Invert the character transform, then sum the four complex amplitudes.
    phase = np.exp(-1j*size*zout).reshape(4,len(zin[0]),-1,1,1)
    amp = 0.
    for s,u,ph in zip(SIGNS.T,axes,phase):
        waves = np.einsum('a,ahij->hij',s/4,modes)
        waves = np.stack([take(u,v.reshape(inc.shape)) for v in waves])
        out = proj@waves.swapaxes(1,2)
        amp = amp+ph*out.reshape(len(indices),len(zin[0]),-1,2,2)
    return (np.abs(amp)**2).mean(axis=-1)*DIST**2/(4*np.pi*size**2)


def mean(size,indices,degrees=DEGREES,spins=SPINS,offset=0.,order=10):
    ch,w = quadrature(order,degrees,spins,offset)
    y = scatter(order,size,indices,ch)
    values = np.einsum('kd,mdh->mkh',w,y.mean(axis=2))
    short = [np.einsum('d,mdh->mh',w[-1],y[:,:,::step].mean(axis=2)) for step in (4,2)]
    return np.column_stack([values.reshape(len(indices),-1),*short])


def node(task):
    work,cache,i,midpoints = task
    lam = .34+.54*i/128
    radii = tuple(i/400 for i in range(33,112,2)) if midpoints else RADII
    path = cache/('mid' if midpoints else 'full')/f'{i:03}.npy'
    if not path.exists():
        indices = [index(work,lam,c) for c in CARBON]
        big = np.array([coarse(m,[ANGLE])[:,0] for m in indices])
        if midpoints:
            data = np.stack([mean(2*np.pi*a/lam,indices,(41,))[:,:2] for a in radii])
        else:
            data = np.stack([np.column_stack([mean(2*np.pi*a/lam,indices),big]) for a in radii])
        tmp = path.with_suffix('.stage.npy')
        np.save(tmp,data,allow_pickle=False)
        tmp.replace(path)
    data = np.load(path,allow_pickle=False)
    assert data.shape==(len(radii),2,2 if midpoints else 16) and np.isfinite(data).all() and data.min()>0
    return i,lam,radii,data


def generate(work,cache,jobs,midpoints=False):
    h = hashlib.sha256()
    for src in ['dust_tetra','dust_symmetry','dust_precision','dust_spectrum','aggregate']:
        h.update((ROOT/'analysis'/(src+'.py')).read_bytes())
    for k in ('sil','pa','pe'):
        h.update((work/k).read_bytes())
    cache = cache/h.hexdigest()
    (cache/("mid" if midpoints else "full")).mkdir(parents=True,exist_ok=True)
    OUT.mkdir(exist_ok=True)
    tasks = [(work,cache,i,midpoints) for i in range(0,129,2)]
    def records(pool):
        for j,(i,lam,radii,data) in enumerate(pool.map(node,tasks)):
            print(j+1,len(tasks),i,lam,flush=True)
            for (a,c),vals in zip(product(radii,CARBON),data.reshape(-1,data.shape[-1]),strict=True):
                yield [i,lam,a,c,*vals]
    fields = 'i um a carbon s11 p11 s17 p17 s23 p23 s29 p29 s41 p41 s6 p6 s12 p12 S P'
    name = 'midpoints.csv' if midpoints else 'spectrum.csv'
    if midpoints:
        fields = 'i um a carbon s41 p41'
    with TemporaryDirectory(dir=OUT) as tmp, ProcessPoolExecutor(max_workers=jobs) as pool:
        save(name,fields,records(pool),Path(tmp))
        (Path(tmp)/name).replace(OUT/name)


if __name__=='__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--work',type=Path,required=True)
    cli.add_argument('--cache',type=Path,required=True)
    cli.add_argument('--jobs',type=int,default=1)
    cli.add_argument('--midpoints',action='store_true',help='Only the 40 new radii for the 81-point check')
    args = cli.parse_args()
    generate(args.work,args.cache,args.jobs,args.midpoints)
