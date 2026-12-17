"""Check detector frames, mirror invariance and a finer orientation rule."""
import argparse
from pathlib import Path
import numpy as np
from aggregate import directions
from calibration_io import save
from dust_spectrum import solve
from dust_tetra import CARBON, DEGREES, OUT, index, mean, prepare, rule, scatter


def orbits():
    for degree in (*DEGREES,59):
        xyz,w,count = rule(degree)
        for ray,weight,n in zip(xyz,w,count,strict=True):
            yield [degree,n,*ray,weight]


def controls(work):
    seed = 5011
    x,y,z = directions(4,seed)
    ch = prepare(10,x[:,None],y[:,None],z)
    # Swapping x and y coordinates maps the tetrahedron to itself. Flip the
    # transverse normal too to keep a right-handed detector frame.
    def mirror(v):
        return v[:,[1,0,2]]
    reflected = prepare(10,mirror(x)[:,None],-mirror(y)[:,None],mirror(z))
    for a,lam in [(.08,.88),(.135,.55),(.225,.65),(.28,.34),(.28,.55),(.28,.65)]:
        materials = [index(work,lam,c) for c in CARBON]
        size = 2*np.pi*a/lam
        direct = np.array(list(solve('tetra',a,lam,materials,10,4,(seed,))))[:,0]
        raw = scatter(10,size,materials,ch)[:,:,0,:].swapaxes(1,2)
        flip = scatter(10,size,materials,reflected)[:,:,0,:].swapaxes(1,2)
        err = abs(raw/direct-1).max(axis=(1,2))
        symmetry = abs(flip/raw-1).max(axis=(1,2))
        assert max(err.max(),symmetry.max())<1e-6
        normal = mean(size,materials,(41,))[:,:2]
        fine = mean(size,materials,(59,),36,.5)[:,:2]
        for i,c in enumerate(CARBON):
            yield [a,lam,c,seed,len(x),err[i],symmetry[i],*normal[i],*fine[i]]


if __name__=='__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--work',type=Path,required=True)
    args = cli.parse_args()
    OUT.mkdir(exist_ok=True)
    save('rule.csv','degree count x y z weight',orbits(),OUT)
    save('controls.csv','a um carbon seed samples direct mirror s41 p41 s59 p59',
         list(controls(args.work)),OUT)
