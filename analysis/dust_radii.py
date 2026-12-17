"""Recompute the 2I scattering grid with 10 nm radius spacing."""
import argparse
import hashlib
from concurrent.futures import ProcessPoolExecutor
from itertools import product
from pathlib import Path
from tempfile import TemporaryDirectory
import numpy as np
from aggregate import coarse
from calibration_io import ROOT, save
from dust_precision import index
from dust_spectrum import SEEDS, ANGLE
from dust_symmetry import solve

RUNS = SEEDS+(5011,6029,7043,8089)
RADII = tuple(i/100 for i in range(8,29))
SHAPES = ('chain','tetra')
CARBON = (0.,.25)
OUT = ROOT/'data/radii'


def node(task):
    work,cache,i = task
    lam = .34+.54*i/128
    path = cache/f'{i:03}.npy'
    if not path.exists():
        indices = [index(work,lam,c) for c in CARBON]
        big = np.array([coarse(m,[ANGLE])[:,0] for m in indices])
        result = []
        for shape,a in product(SHAPES,RADII):
            y = solve(shape,a,lam,indices,10,8,RUNS)
            result.append(np.concatenate([y.mean(axis=-1),y[...,:128].mean(axis=-1),
                                          np.broadcast_to(big[:,None,:],y.shape[:-1])],axis=-1))
        tmp = path.with_suffix('.stage.npy')
        np.save(tmp,np.stack(result),allow_pickle=False)
        tmp.replace(path)
    data = np.load(path,allow_pickle=False)
    assert data.shape==(42,2,8,6) and np.isfinite(data).all() and data.min()>0
    return i,lam,data


def generate(work,cache,jobs,nodes):
    h = hashlib.sha256()
    for src in ['dust_radii','dust_symmetry','dust_precision','dust_spectrum','aggregate']:
        h.update((ROOT/'analysis'/(src+'.py')).read_bytes())
    for k in ('sil','pa','pe'):
        h.update((work/k).read_bytes())
    cache = cache/h.hexdigest()
    cache.mkdir(parents=True,exist_ok=True)
    OUT.mkdir(exist_ok=True)
    tasks = [(work,cache,i) for i in range(0,129,128//(nodes-1))]
    def records(pool):
        for j,(i,lam,data) in enumerate(pool.map(node,tasks)):
            print(j+1,nodes,i,lam,flush=True)
            for (shape,a,c,seed),vals in zip(product(SHAPES,RADII,CARBON,RUNS),
                                                data.reshape(-1,6),strict=True):
                yield [i,lam,shape,a,c,seed,*vals]
    name = 'spectrum.csv'
    with TemporaryDirectory(dir=cache) as tmp, ProcessPoolExecutor(max_workers=jobs) as pool:
        save(name,'i um shape a carbon seed s p s128 p128 S P',records(pool),Path(tmp))
        with TemporaryDirectory(dir=OUT) as staged:
            file = Path(staged)/name
            file.write_bytes((Path(tmp)/name).read_bytes())
            file.replace(OUT/name)


if __name__=='__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--work',type=Path,required=True)
    cli.add_argument('--cache',type=Path,required=True)
    cli.add_argument('--jobs',type=int,default=1)
    cli.add_argument('--nodes',type=int,choices=(33,65,129),default=65)
    args = cli.parse_args()
    generate(args.work,args.cache,args.jobs,args.nodes)
