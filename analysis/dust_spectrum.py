"""Wavelength-resolved 2I cluster scattering in the far-field limit."""
from functools import lru_cache
import numpy as np
import treams as tm
from aggregate import SHAPES, directions, coarse

SEEDS = (2019,2027,3037,4079)
ANGLE = 18.06
RADII = (.08,.10,.12,.14,.16,.18,.20,.24,.28)
DIST = 2*np.pi*1e5


@lru_cache(maxsize=48)
def rotation(order,delta):
    """Align the translation axis with the line of centres."""
    x,y,z = delta
    return np.asarray(tm.rotate(np.arctan2(y,x),np.arctan2(np.hypot(x,y),z),0.,
                                basis=tm.SphericalWaveBasis.default(order)))


def green(order,xyz,size):
    # Along z, both m and helicity are conserved. Rotate each block back to the cluster.
    b = tm.SphericalWaveBasis.default(order)
    l,m,p = b.lms
    i,j = np.where((m[:,None]==m)&(p[:,None]==p))
    axial = {}
    matrix = np.zeros((4,len(b),4,len(b)),complex)
    for a,x in enumerate(xyz):
        for c,y in enumerate(xyz):
            if a==c:
                continue
            distance = np.linalg.norm(x-y)
            if distance not in axial:
                block = np.zeros((len(b),len(b)),complex)
                block[i,j] = tm.sw.translate(l[i],m[i],p[i],l[j],m[j],p[j],size*distance,0.,0.)
                axial[distance] = block
            u = rotation(order,tuple(x-y))
            matrix[a,:,c,:] = u@axial[distance]@u.conj().T
    return matrix.reshape(4*len(b),-1)


@lru_cache(maxsize=2)
def channels(order,power,seeds):
    """Unit wavenumber at the origin. The two incident helicities have equal weight."""
    b = tm.SphericalWaveBasis.default(order)
    ex,ey,ez = np.concatenate([directions(power,s) for s in seeds],axis=1)
    angle = np.radians(ANGLE)
    n = np.sin(angle)*ex-np.cos(angle)*ez
    plane = tm.PlaneWaveBasisByUnitVector([(*v,h) for v in ez for h in (0,1)])
    inc = np.asarray(tm.expand((b,plane),k0=1.)).reshape(len(b),len(n),2)
    field = np.asarray(tm.efield(n*DIST,basis=b,k0=1.,modetype='singular'))
    pol = np.array([ey,np.cos(angle)*ex+np.sin(angle)*ez])
    return ez,n,inc,np.einsum('ijk,hij->hik',field,pol)


def solve(shape,radius,lam,index,order=8,power=8,seeds=SEEDS):
    """Return [replicate, linear polarisation, rotation] intensities per geometric area."""
    xyz = np.array(SHAPES[shape],float)
    xyz -= xyz.mean(axis=0)
    size = 2*np.pi*radius/lam
    ez,n,inc,projection = channels(order,power,seeds)
    # Phase factors allow reusing angular waves at each sphere. No near-field detector.
    phase_in = np.exp(1j*size*(xyz@ez.T))
    phase_out = np.exp(-1j*size*(xyz@n.T))
    operator = green(order,xyz,size)
    waves = (phase_in[:,None,:,None]*inc).reshape(len(operator),-1)
    for m in index:
        sphere = np.asarray(tm.TMatrix.sphere(order,1.,size,[tm.Material(m*m),tm.Material()]))
        bare = np.kron(np.eye(4),sphere)
        response = np.linalg.solve(np.eye(len(bare))-bare@operator,bare)
        scattered = (response@waves).reshape(4,len(sphere),len(n),2)
        summed = np.einsum('ai,ajik->jik',phase_out,scattered)
        amp = np.einsum('hij,jik->hik',projection,summed)
        values = (np.abs(amp)**2).mean(axis=-1)*DIST**2/(4*np.pi*size**2)
        yield values.reshape(2,len(seeds),-1).transpose(1,0,2)

def grid():
    from calibration_io import rows
    old = [float(r['um']) for r in rows('validation/nodes.csv')]
    for order in (10,8):
        for i,lam in enumerate(old):
            yield order,'legacy',i,lam
        for i in range(0,129,1 if order==10 else 8):
            yield order,'grid',i,.34+i*.54/128


def task(args):
    from dust_precision import index
    work,cache,order,group,i,lam = args
    target = cache/f'{order}-{group}-{i:03}.npy'
    if not target.exists():
        models = [index(work,lam,c) for c in (0.,.25)]
        result = []
        for shape in ('chain','tetra'):
            for a in RADII:
                for m,intensities in zip(models,solve(shape,a,lam,models,order),strict=True):
                    avg = intensities.mean(axis=-1)
                    half = intensities[:,:,:128].mean(axis=-1)
                    result.append(np.column_stack([avg,half,np.tile(coarse(m,[ANGLE])[:,0],(len(SEEDS),1))]))
        array = np.asarray(result)
        stage = target.with_suffix('.tmp.npy')
        np.save(stage,array,allow_pickle=False)
        stage.replace(target)
    data = np.load(target,allow_pickle=False)
    assert data.shape==(36,len(SEEDS),6) and np.all(np.isfinite(data)) and np.all(data>0)
    return data


def generate(work,cache,jobs):
    from concurrent.futures import ProcessPoolExecutor
    from itertools import product
    from calibration_io import ROOT, save
    from tempfile import TemporaryDirectory
    import hashlib
    cache.mkdir(parents=True,exist_ok=True)
    version = hashlib.sha256()
    for name in ('dust_spectrum','aggregate','dust_precision'):
        version.update((ROOT/'analysis'/(name+'.py')).read_bytes())
    for name in ('sil','pa','pe'):
        version.update((work/name).read_bytes())
    version.update((ROOT/'data/validation/nodes.csv').read_bytes())
    cache = cache/version.hexdigest()
    cache.mkdir(exist_ok=True)
    tasks = [(work,cache,*key) for key in grid()]
    def build(pool):
        for j,(args,values) in enumerate(zip(tasks,pool.map(task,tasks),strict=True)):
            print(j+1,len(tasks),*args[2:],flush=True)
            for (shape,a,c),group in zip(product(('chain','tetra'),RADII,(0.,.25)),values,strict=True):
                for seed,v in zip(SEEDS,group,strict=True):
                    yield [*args[2:],shape,a,c,seed,*v]
    with ProcessPoolExecutor(max_workers=jobs) as pool, TemporaryDirectory(dir=ROOT/'data/bands') as tmp:
        name = 'intensity.csv'
        save(name,'order grid i um shape a carbon seed s p s128 p128 S P',build(pool),Path(tmp))
        (Path(tmp)/name).replace(ROOT/'data/bands'/name)


if __name__=='__main__':
    import argparse
    from pathlib import Path
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--work',required=True,type=Path)
    cli.add_argument('--cache',required=True,type=Path)
    cli.add_argument('--jobs',type=int,default=1)
    opts = cli.parse_args()
    generate(opts.work,opts.cache,opts.jobs)
