"""Refine 40 x 40 to 64 x 64 directions at selected wavelengths and chain sizes."""
import argparse
from pathlib import Path
import numpy as np
from calibration_io import ROOT, save
from dust_axis import angles, scatter
from dust_precision import index


def controls(work):
    weights,rules = zip(angles(40),angles(64),strict=True)
    for i in (0,16,48,74,128):
        lam = .34+.54*i/128
        materials = [index(work,lam,c) for c in (0.,.25)]
        for a in (.08,.135,.225,.28):
            x,y = [np.einsum('m,cmh->ch',w,v.mean(axis=-1))
                   for w,v in zip(weights,scatter(a,lam,materials,rules),strict=True)]
            for c,pair,fine in zip((0.,.25),x,y,strict=True):
                yield [i,lam,a,c,*pair,*fine,*abs(pair/fine-1)]


if __name__=='__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--work',type=Path,required=True)
    out = ROOT/'data/radii'
    out.mkdir(exist_ok=True)
    save('refinement.csv','i um a carbon s40 p40 s64 p64 ds dp',list(controls(cli.parse_args().work)),out)
