"""Block solutions for the two four-sphere geometries in dust_spectrum."""
from functools import lru_cache
import numpy as np
import treams as tm
from dust_spectrum import SHAPES, DIST, channels, rotation

# Characters of the group {identity, half-turn about z, y, x}.
SIGNS = np.array([[1,1,1,1],[1,1,-1,-1],[1,-1,1,-1],[1,-1,-1,1]])


@lru_cache
def basis(order):
    b = tm.SphericalWaveBasis.default(order)
    l,m,p = b.lms
    i,j = np.where((m[:,None]==m)&(p[:,None]==p))
    return b,l,m,p,i,j


def axial(order, distance, reverse=False):
    b,l,m,p,i,j = basis(order)
    matrix = np.zeros((len(b),len(b)),complex)
    matrix[i,j] = tm.sw.translate(l[i],m[i],p[i],l[j],m[j],p[j],
                                   distance,np.pi if reverse else 0.,0.)
    return matrix


def response(t,g):
    return np.linalg.solve(np.eye(len(t))-t@g,t)


@lru_cache(maxsize=2)
def aligned(order,power,seeds):
    ez,n,inc,proj = channels(order,power,seeds)
    u = rotation(order,(1.,0.,0.))
    return (u.conj().T@inc.reshape(len(u),-1)).reshape(inc.shape),proj@u


def chain(order,size,power,seeds,spheres,phin,phout):
    # Work in the frame where the chain runs along z. Different m never mix.
    inc,proj = aligned(order,power,seeds)
    m = basis(order)[2]
    blocks = {d:axial(order,abs(d)*2*size,d<0) for d in (-3,-2,-1,1,2,3)}
    blocks[0] = np.zeros_like(blocks[1])
    summed = np.empty((len(spheres),*inc.shape),complex)
    for k in range(-order,order+1):
        ids = np.flatnonzero(m==k)
        sl = np.ix_(ids,ids)
        g = np.block([[blocks[i-j][sl] for j in range(4)] for i in range(4)])
        waves = (phin[:,None,:,None]*inc[ids]).reshape(len(g),-1)
        for h,t in enumerate(spheres):
            mat = response(np.kron(np.eye(4),t[sl]),g)
            field = (mat@waves).reshape(4,len(ids),-1,2)
            summed[h,ids] = np.einsum('ai,ajik->jik',phout,field)
    return proj,summed


@lru_cache
def turns(order):
    b = basis(order)[0]
    rotations = []
    for a,d in [(0.,0.),(np.pi,0.),(0.,np.pi),(np.pi,np.pi)]:
        u = np.asarray(tm.rotate(a,d,0.,basis=b))
        # Integer angular momentum makes each half-turn a signed permutation.
        fixed = np.rint(u.real)
        np.testing.assert_allclose(u,fixed,atol=1e-12)
        assert np.array_equal(fixed@fixed,np.eye(len(u)))
        rotations.append(fixed)
    return rotations


def tetra(order,size,inc,proj,spheres,phin,phout):
    # The three half-turns map vertex zero to the other vertices. In local
    # frames G_ij depends only on i XOR j, so four signed sums decouple it.
    xyz = SHAPES['tetra']
    axes = turns(order)
    block = axial(order,2*size)
    kernels = []
    for j in range(1,4):
        u = rotation(order,tuple(xyz[0]-xyz[j]))
        kernels.append(u@block@u.conj().T@axes[j])
    # Transform the incident channels into the local frames and back on exit.
    local = np.empty((4,*inc.shape),complex)
    for j,u in enumerate(axes):
        local[j] = phin[j,None,:,None]*take(u,inc)
    summed = np.zeros((len(spheres),*inc.shape),complex)
    for signs in SIGNS:
        g = sum(s*t for s,t in zip(signs[1:],kernels))
        waves = np.einsum('a,ajik->jik',signs,local).reshape(len(inc),-1)
        for h,t in enumerate(spheres):
            field = (response(t,g)@waves).reshape(inc.shape)
            for j,u in enumerate(axes):
                summed[h] += (signs[j]/4*phout[j])[None,:,None]*take(u,field)
    return proj,summed


def take(u,v):
    return u.sum(axis=1)[:,None,None]*v[np.argmax(abs(u),axis=1)]


def solve(shape,radius,lam,indices,order,power,seeds):
    xyz = np.array(SHAPES[shape],float)
    xyz -= xyz.mean(axis=0)
    size = 2*np.pi*radius/lam
    ez,n,inc,proj = channels(order,power,seeds)
    phin = np.exp(1j*size*(xyz@ez.T))
    phout = np.exp(-1j*size*(xyz@n.T))
    spheres = [np.asarray(tm.TMatrix.sphere(order,1.,size,[tm.Material(m*m),tm.Material()]))
               for m in indices]
    if shape=='chain':
        proj,fields = chain(order,size,power,seeds,spheres,phin,phout)
    elif shape=='tetra':
        proj,fields = tetra(order,size,inc,proj,spheres,phin,phout)
    else:
        raise ValueError(shape)
    amp = np.einsum('hij,mjik->mhik',proj,fields)
    values = (np.abs(amp)**2).mean(axis=-1)*DIST**2/(4*np.pi*size**2)
    return values.reshape(len(indices),2,len(seeds),-1).transpose(0,2,1,3)
