"""Product quadrature over the direction of a four-sphere chain."""
from functools import lru_cache
from pathlib import Path
from tempfile import TemporaryDirectory
import argparse
import hashlib
import numpy as np
import treams as tm
from aggregate import coarse
from calibration_io import ROOT, save
from dust_precision import index
from dust_spectrum import ANGLE, DIST
from dust_symmetry import axial, basis, response, turns

SIZES = (12,24,40)
Z = np.array([-3.,-1.,1.,3.])
ORDER = 10
RADII = np.arange(80,281,5)/1000


def frames(mu,phi):
    """Incident and transverse axes in the chain frame. Chain lies along z."""
    sine = np.sqrt(1-mu**2)
    zero = np.zeros_like(mu)
    ez = np.stack([sine,zero,mu],axis=1)
    a = np.stack([mu,zero,-sine],axis=1)[:,None,:]
    b = np.array([0.,1.,0.])
    c,s = np.cos(phi)[None,:,None],np.sin(phi)[None,:,None]
    ex,ey = c*a+s*b, c*b-s*a
    angle = np.radians(ANGLE)
    out = np.sin(angle)*ex-np.cos(angle)*ez[:,None,:]
    parallel = np.cos(angle)*ex+np.sin(angle)*ez[:,None,:]
    return ez,out,np.stack([ey,parallel],axis=1)


def angular(mu,phi):
    b = basis(ORDER)[0]
    ez,out,pol = frames(mu,phi)
    plane = tm.PlaneWaveBasisByUnitVector([(*v,h) for v in ez for h in (0,1)])
    inc = np.asarray(tm.expand((b,plane),k0=1.)).reshape(len(b),len(mu),2)
    field = np.asarray(tm.efield(out.reshape(-1,3)*DIST,basis=b,k0=1.,modetype='singular'))
    projection = np.einsum('mhpi,mpij->mhpj',pol,field.reshape(len(mu),len(phi),3,-1))
    return mu,out[:,:,2],inc,projection.reshape(len(mu),2*len(phi),-1)


@lru_cache
def angles(n):
    mu,w = np.polynomial.legendre.leggauss(n)
    # Reflection in the scattering plane maps phi to -phi.
    return w/2,angular(mu,np.pi*(np.arange(n)+.5)/n)


@lru_cache(maxsize=128)
def forward(distance_nm,lam):
    return axial(ORDER,2*np.pi*(distance_nm/1000)/lam)


def translations(radius,lam):
    # All centres are separated by integer numbers of nm on the chosen grid.
    # A half-turn maps a positive displacement to its negative.
    flip = turns(ORDER)[2]
    p = np.argmax(abs(flip),axis=1)
    signs = flip.sum(axis=1)
    g = {}
    for k in (1,2,3):
        d = 2000*k*radius
        if abs(d-round(d))>1e-9:
            raise ValueError('Expected grid radius in microns')
        g[k] = forward(round(d),lam)
        g[-k] = g[k][np.ix_(p,p)]*signs[:,None]*signs
    g[0] = np.zeros_like(g[1])
    return g


def scatter(radius,lam,materials,rules):
    size = 2*np.pi*radius/lam
    waves = []
    for mu,_,inc,_ in rules:
        phase = np.exp(1j*size*Z[:,None]*mu)
        waves.append(phase[:,None,:,None]*inc)
    incoming = np.concatenate(waves,axis=2)
    blocks = translations(radius,lam)
    matrices = [np.asarray(tm.TMatrix.sphere(ORDER,1.,size,[tm.Material(m*m),tm.Material()]))
                for m in materials]
    field = np.empty((len(materials),*incoming.shape),complex)
    orders = basis(ORDER)[2]
    for k in range(-ORDER,ORDER+1):
        ids = np.flatnonzero(orders==k)
        sl = np.ix_(ids,ids)
        g = np.block([[blocks[i-j][sl] for j in range(4)] for i in range(4)])
        inc = incoming[:,ids].reshape(len(g),-1)
        for f,t in zip(field,matrices,strict=True):
            r = response(np.kron(np.eye(4),t[sl]),g)
            f[:,ids] = (r@inc).reshape(4,len(ids),-1,2)
    start = 0
    for mu,nz,_,proj in rules:
        # Incoming wave is independent of azimuth, so apply the full scattering
        # operator once per polar node. Only the observer projection varies.
        end = start+len(mu)
        phase = np.exp(-1j*size*nz[:,:,None]*Z)
        result = []
        for f in field:
            coeff = f[:,:,start:end,:].transpose(2,1,0,3).reshape(len(mu),-1,8)
            out = (proj@coeff).reshape(len(mu),2,nz.shape[1],4,2)
            amp = np.einsum('mpa,mhpak->mhpk',phase,out)
            result.append((np.abs(amp)**2).mean(axis=-1)*DIST**2/(4*np.pi*size**2))
        yield np.array(result)
        start = end


def evaluate(a,lam,materials):
    weights,rules = zip(*(angles(n) for n in SIZES))
    return np.array([np.einsum('m,cmh->ch',w,x.mean(axis=-1)) for w,x in
                     zip(weights,scatter(a,lam,materials,rules),strict=True)])


def generate(work,cache):
    h = hashlib.sha256()
    for name in ('dust_axis','dust_symmetry','dust_precision','dust_spectrum','aggregate'):
        h.update((ROOT/'analysis'/(name+'.py')).read_bytes())
    for name in ('sil','pa','pe'):
        h.update((work/name).read_bytes())
    cache = cache/h.hexdigest()
    cache.mkdir(exist_ok=True,parents=True)
    def records():
        for i in range(0,129,2):
            lam = .34+.54*i/128
            path = cache/f'{i:03}.npy'
            materials = [index(work,lam,c) for c in (0.,.25)]
            big = [coarse(m,[ANGLE])[:,0] for m in materials]
            if not path.exists():
                data = np.array([evaluate(a,lam,materials) for a in RADII])
                tmp = path.with_suffix('.stage.npy')
                np.save(tmp,data,allow_pickle=False)
                tmp.replace(path)
            data = np.load(path,allow_pickle=False)
            assert data.shape==(41,3,2,2) and np.isfinite(data).all() and data.min()>0
            print(i//2+1,65,lam,flush=True)
            for a,v in zip(RADII,data,strict=True):
                for k,c in enumerate((0.,.25)):
                    yield [i,lam,a,c,*v[:,k].ravel(),*big[k]]
    out = ROOT/'data/radii'
    out.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=out) as tmp:
        save('axis.csv','i um a carbon s12 p12 s24 p24 s40 p40 S P',records(),Path(tmp))
        (Path(tmp)/'axis.csv').replace(out/'axis.csv')


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--work',type=Path,required=True)
    parser.add_argument('--cache',type=Path,required=True)
    opts = parser.parse_args()
    generate(opts.work,opts.cache)
