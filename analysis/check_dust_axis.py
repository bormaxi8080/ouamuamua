"""Compare the axis-frame calculation with the original rotated clusters."""
import argparse
from pathlib import Path
import numpy as np
from aggregate import directions
from calibration_io import ROOT,save
from dust_axis import angular,scatter
from dust_precision import index
from dust_spectrum import solve


def controls(work):
    seed = 5011
    ex,ey,ez = directions(4,seed)
    mu = ez[:,0]
    phi = np.arctan2(ey[:,0],-ex[:,0])
    rule = angular(mu,np.r_[phi,-phi])
    for a,lam in [(.08,.88),(.135,.55),(.225,.65),(.28,.34)]:
        materials = [index(work,lam,c) for c in (0.,.25)]
        direct = np.array(list(solve('chain',a,lam,materials,10,4,(seed,))))[:,0]
        product = next(scatter(a,lam,materials,[rule]))
        forward,mirror = np.split(product,2,axis=-1)
        pair = np.diagonal(forward,axis1=1,axis2=3)
        for c,x,y,u,v in zip((0.,.25),direct,pair,forward,mirror,strict=True):
            error = abs(x-y).max(axis=-1)/x.mean(axis=-1)
            symmetry = abs(u-v).max()/u.mean()
            assert error.max()<1e-5 and symmetry<1e-9
            yield [a,lam,c,seed,len(mu),*x.mean(axis=-1),*y.mean(axis=-1),*error,symmetry]


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--work',type=Path,required=True)
    out = ROOT/'data/radii'
    out.mkdir(exist_ok=True)
    save('axis_checks.csv','a um carbon seed n old_s old_p new_s new_p peak_s peak_p reflection',
         list(controls(parser.parse_args().work)),out)
