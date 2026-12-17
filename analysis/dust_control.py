"""Cross-check phase translations against direct TREAMS cluster evaluations."""
import argparse
from pathlib import Path
import numpy as np
from aggregate import optics
from dust_precision import index
from dust_spectrum import solve, ANGLE, SEEDS
from dust_response import save


def controls(work):
    for i,(shape,a,lam) in enumerate([('chain',.28,.34),('tetra',.28,.55),
                                      ('chain',.08,.65),('tetra',.12,.88)]):
        seed = SEEDS[i]
        order = 10 if i<2 else 8
        models = [index(work,lam,c) for c in (0.,.25)]
        for c,m,out in zip((0.,.25),models,solve(shape,a,lam,models,order,6,(seed,)),strict=True):
            direct = optics(shape,a,m,lam,[ANGLE],order,6,individual=True,seed=seed)[[1,3],0]
            old,new = direct.mean(axis=-1),out[0].mean(axis=-1)
            delta = np.abs(direct-out[0]).mean(axis=-1)/old
            assert np.max(delta)<.001
            yield [shape,a,lam,order,c,seed,64,*old,*new,*delta]


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--work',required=True,type=Path)
    save('control','shape a um order carbon seed n direct_s direct_p s p mae_s mae_p',
         list(controls(parser.parse_args().work)))
