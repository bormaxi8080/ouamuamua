"""Relative dispersion in two independent NIRSpec G395H observations of SMP LMC 58."""
import argparse
from pathlib import Path

import numpy as np
from scipy.constants import Rydberg, m_e, m_p, c
from scipy.optimize import least_squares
from scipy.special import ndtr
from scipy.stats import theilslopes

from calibration_io import check, rows
from methane_inputs import save

PRODUCTS = {
    '1125': ('006', '81e9eedfc4b1ac2e76452ce4b31c1b1a4b1eebcfef573e79f5d1287fb47f82ed'),
    '1492': ('008', 'b814d7735abca6d65d54ac70d66657859112919c714e3daf1e069d8f06195ba8')
}
LINES = [(n, 5) for n in range(11, 6, -1)] + [(5, 4)] + [(n, 6) for n in range(10, 17)]
REST = {f'{n}-{m}': (1 + m_e/m_p)*1e6/Rydberg/(m**-2 - n**-2) for n, m in LINES}
MODES = {'linear': (3.4, 1, False), 'wide': (4., 1, False),
         'curve': (3.4, 2, False), 'weighted': (3.4, 1, True)}


def extract(work):
    from astropy.io import fits
    sources, samples = [], []
    for pid, (obs, digest) in PRODUCTS.items():
        name = f'jw0{pid}-o{obs}_t001_nirspec_g395h-f290lp_x1d.fits'
        url = f'https://stpubdata.s3.amazonaws.com/jwst/public/jw0{pid}/L3/t/o{obs}/{name}'
        with fits.open(check(work/name, digest)) as hd:
            h, spec = hd[0].header, hd[1].data
            assert (h['GRATING'], h['EXP_TYPE'], hd[1].header['SRCTYPE']) == ('G395H','NRS_IFU','POINT')
            assert (hd[1].header['TUNIT1'], hd[1].header['TUNIT2']) == ('um','Jy')
            sources.append([pid, h['DATE-BEG'], h['TARGNAME'], h['CAL_VER'], h['CRDS_CTX'], url, digest])
            x, y, e, dq = (spec[k] for k in ('WAVELENGTH','FLUX','FLUX_ERROR','DQ'))
            for line, rest in REST.items():
                for i in np.flatnonzero(abs(x - rest*1.0009) < .004):
                    assert not (dq[i] & 1) and e[i] > 0 and np.isfinite(y[i])
                    samples.append([pid, line, i, x[i], y[i]*1000, e[i]*1000, int(dq[i])])
    save('references', 'pid utc target pipeline context url sha256', sources)
    save('samples', 'pid line i um flux_mJy err_mJy dq', samples)


def centroid(group, rest, window, degree, weighted):
    x, y, e = np.array([[float(r[k]) for k in ('um','flux_mJy','err_mJy')] for r in group]).T
    dx = (x - rest*1.0009)*1000
    np.testing.assert_allclose(np.diff(dx), .665, atol=.0001)
    keep = abs(dx) < window
    t, f, err = dx[keep], y[keep], e[keep]
    floor = np.polynomial.legendre.legvander(t/window, degree)
    def residual(p):
        center, width, amp = p[:3]
        line = ndtr((t-center+.3325)/width) - ndtr((t-center-.3325)/width)
        return (amp*line + floor@p[3:] - f)/(err if weighted else 1)
    start = [0, .55, 2*np.ptp(f), np.min(f)] + [0]*degree
    fit = least_squares(residual, start, bounds=(
        [-.9,.2,0]+[-np.inf]*(degree+1), [.9,1.2]+[np.inf]*(degree+2)))
    if not fit.success or np.any(fit.active_mask):
        raise ValueError((rest, fit.message, fit.x))
    shift, width = fit.x[:2]
    center = rest*1.0009 + shift/1000
    return [len(t), center, 2.35482*width, (center/rest-1)*c/1000]


def measure():
    samples = rows('methane/samples.csv')
    fits, slopes = [], []
    for pid in PRODUCTS:
        for mode, config in MODES.items():
            v = {}
            for line, rest in sorted(REST.items(), key=lambda item:item[1]):
                group = [r for r in samples if (r['pid'],r['line'])==(pid,line)]
                result = centroid(group, rest, *config)
                v[line] = result[-1]
                fits.append([pid, mode, line, rest, *result])
            # Leave Pf delta out of BOTH fits. Only a differential velocity is interpretable.
            left, test, right = '10-5', '9-5', '8-5'
            slope = (v[right]-v[left])/(REST[right]-REST[left])
            predicted = v[left] + slope*(REST[test]-REST[left])
            other = [k for k in v if k != test]
            x = np.array([REST[k] for k in other])
            y = np.array([v[k] for k in other])
            wide = theilslopes(y, x, method='joint')
            slopes.append([pid, mode, slope, predicted, v[test], v[test]-predicted,
                           wide.slope, v[test]-(wide.intercept + wide.slope*REST[test])])
    save('centroids','pid mode line rest_um n center_um fwhm_nm v_kms',fits)
    save('slopes','pid mode local_kms_um predicted_kms measured_kms delta_kms wide_kms_um wide_delta_kms',slopes)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--work', type=Path, help='directory containing the two L3 FITS files')
    args = parser.parse_args()
    if args.work:
        extract(args.work)
    measure()
