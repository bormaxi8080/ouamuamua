"""Rebuild each NRS2 pointing, varying only the JWST IFU gridding algorithm."""
import argparse
import os
from pathlib import Path
import jwst
from astropy.io import fits
from jwst.cube_build import CubeBuildStep
from calibration_io import check,rows


def cubes(work):
    if jwst.__version__!='1.20.2' or os.environ['CRDS_CONTEXT']!='jwst_1464.pmap':
        raise ValueError('Use jwst 1.20.2 and jwst_1464.pmap')
    for r in rows('calibration/ramps.csv'):
        if '_nrs2_' not in r['file']:continue
        raw=check(work/r['file'],r['sha256'])
        cal=work/raw.name.replace('_uncal','_cal')
        h=fits.getheader(cal)
        assert (h['CAL_VER'],h['CRDS_CTX'],h['DETECTOR'],h['GRATING'])==('1.20.2','jwst_1464.pmap','NRS2','G235H')
        for mode in ('drizzle','emsm','msm'):
            out=work/f"{mode}-{h['PATT_NUM']}.fits"
            if out.exists():continue
            print(out,flush=True)
            cubes=CubeBuildStep.call(str(cal),pipeline=2,weighting=mode,wavemin=2.45,wavemax=2.77,
                                     save_results=False)
            try:
                if len(cubes)!=1:raise ValueError('Expected a single pointing')
                cubes[0].save(str(out))
            finally:cubes.close()


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('work',type=Path)
    cubes(p.parse_args().work.resolve())
