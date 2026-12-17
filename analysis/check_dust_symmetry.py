"""Compare individual rotations against the original non-block solver."""
import argparse
from pathlib import Path
import numpy as np
import dust_spectrum
import dust_symmetry
from calibration_io import ROOT,save
from dust_precision import index


def controls(work):
    for i,(a,lam) in enumerate([(.08,.88),(.15,.55),(.23,.65),(.28,.34)]):
        seed = dust_spectrum.SEEDS[i]
        indices = [index(work,lam,c) for c in (0.,.25)]
        for shape in ('chain','tetra'):
            args = shape,a,lam,indices,10,6,(seed,)
            direct = np.array(list(dust_spectrum.solve(*args)))
            fast = dust_symmetry.solve(*args)
            for c,x,y in zip((0.,.25),direct[:,0],fast[:,0],strict=True):
                err = np.abs(x-y)/x.mean(axis=-1,keepdims=True)
                assert np.max(err)<1e-5
                yield [shape,a,lam,c,seed,64,*x.mean(axis=-1),*y.mean(axis=-1),*err.max(axis=-1)]


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--work',type=Path,required=True)
    folder = ROOT/'data/radii'
    folder.mkdir(exist_ok=True)
    save('controls.csv','shape a um carbon seed n old_s old_p new_s new_p peak_s peak_p',
         list(controls(parser.parse_args().work)),folder)
