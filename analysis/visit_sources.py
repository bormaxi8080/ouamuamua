"""Build reference-only covariance models and observed spectra for the transfer tests."""
import argparse
from pathlib import Path
import warnings

from visit_ranges import planes, records as archive_records
import numpy as np
from scipy.ndimage import median_filter, binary_dilation

from calibration_io import ROOT, save as write
from dithers import locate
from heldout import LAGS
from water_columns import SCALE

OUT = ROOT/'data/transfer'
# (reference observation, independent exposures), in native detector channels
VISITS = {5: (6,), 7: (71, 72, 73, 74)}
BANDS = {
    5: dict(train=(2.480, 2.515), test=(2.525, 2.560), lines=(2.571, 2.759)),
    7: dict(train=(3.180, 3.240), test=(3.250, 3.290), lines=(3.300, 3.360)),
}


def save(name, fields, data):
    write(name+'.csv', fields, data, OUT)


def cutout(folder, r, ref):
    limits = BANDS[ref]['train'][0], BANDS[ref]['lines'][1]
    with planes(folder, r, limits) as (hd, wave, selected):
        h, p = hd[0].header, hd['SCI'].header
        assert (h['CAL_VER'], h['CRDS_CTX']) == ('3.0.0', 'jwst_1584.pmap')
        assert h['S_IFUCUB'] == 'COMPLETE' and h['DATE-BEG'] == r['utc']
        assert h['GRATING'] == ('G235H' if ref == 5 else 'G395H')
        assert h['PATT_NUM'] == int(r['position']) and int(h['OBSERVTN']) == int(r['visit'])
        assert abs(p['CDELT2']*3600-.1) < 1e-5 and p['BUNIT'] == 'MJy/sr'
        data, e = [hd[k].data[selected].astype(float)*SCALE for k in ('SCI','ERR')]
        data[((hd['DQ'].data[selected]&1) > 0) | ~np.isfinite(e) | (e <= 0)] = np.nan
        if r['visit'] == '6':
            # Off target. Never search for a peak in a noise field.
            cx, cy = p['CRPIX1']-1, p['CRPIX2']-1
        else:
            with warnings.catch_warnings():
                warnings.simplefilter('ignore', RuntimeWarning)
                cx, cy = locate(np.nanmedian(data[wave < BANDS[ref]['train'][1]], axis=0))
    y, x = np.indices(data.shape[1:])
    u = (np.arange(16)+.5)/16-.5
    area = sum(((x-cx+i)**2+(y-cy+j)**2 < 100).astype(float) for i in u for j in u)/256
    inner = area > 0
    assert 313 < area.sum() < 315
    parts = {}
    for part, (lo, hi) in BANDS[ref].items():
        use = (wave > lo) & (wave < hi)
        z, err = data[use][:, inner], e[use][:, inner]
        weight = np.where(np.isfinite(z), area[inner], 0.)
        coverage = weight.sum(axis=1)/area.sum()
        assert coverage.min() > .85
        weight /= weight.sum(axis=1, keepdims=True)
        flux = np.nansum(weight*z, axis=1)
        a = np.where(weight > 0, weight*err, 0.)
        sigma = np.linalg.norm(a, axis=1)
        assert np.all(sigma > 0)
        parts[part] = wave[use], flux, sigma, coverage, z, err, a
    return cx, cy, parts


def recurrent(spectra):
    """Use only the four reference pointings. Keep original wavelength indices."""
    delta = spectra-median_filter(spectra, size=(1, 9), mode='reflect')
    scale = 1.4826*np.median(abs(delta), axis=1, keepdims=True)
    if (scale <= 0).any():
        raise ValueError('Degenerate high-pass scale')
    z = delta/scale
    up, down = (z > 2.5).sum(axis=0), (z < -2.5).sum(axis=0)
    return up, down, binary_dilation((up >= 3) | (down >= 3))


def residuals(training, reject):
    w, _, _, _, y, e, _ = training
    x = np.polynomial.legendre.legvander((w-w.mean())/np.ptp(w), 2)
    z = np.zeros_like(y)
    missing = []
    for j, flux in enumerate(y.T):
        use = np.isfinite(flux) & ~reject
        if use.sum() < 50:
            missing.append(j)
            continue
        design = x[use]/e[use, j, None]
        f = flux[use]/e[use, j]
        z[use, j] = (f-design@np.linalg.lstsq(design, f, rcond=None)[0])/np.sqrt(len(f)-3)
    if len(missing) == y.shape[1]:
        raise ValueError('No usable training cells')
    return z, missing


def bands(a, z, missing):
    """Return upper bands of D^-1 C D^-1, D = diagonal-only standard errors."""
    b = a@z.T
    for lag in range(LAGS+1):
        m = len(a)-lag
        joint = np.einsum('ij,ij->i', b[:m, :len(z)-lag], b[lag:, lag:])
        if lag == 0:
            joint += (a[:, missing]**2).sum(axis=1)
        yield .9*(1-lag/(LAGS+1))*joint + (.1 if lag == 0 else 0)


def extract(folder):
    meta, spectra, masks, matrix, counts = [], [], [], [], []
    files = archive_records()
    for ref, targets in VISITS.items():
        for visit in (ref, *targets):
            records = sorted((r for r in files if int(r['visit']) == visit), key=lambda r:r['position'])
            assert [r['position'] for r in records] == list('1234')
            cubes = []
            for pos, r in enumerate(records, 1):
                cx, cy, obs = cutout(folder, r, ref)
                meta.append([ref, visit, pos, cx, cy, r['file']])
                cubes.append(obs)
                for part, (w, f, s, coverage, *_) in obs.items():
                    spectra.extend([visit, pos, part, i, *v] for i, v in enumerate(zip(w, f, s, coverage)))
            if visit != ref:
                continue
            reject = {}
            for part in BANDS[ref]:
                up, down, mask = recurrent(np.array([c[part][1] for c in cubes]))
                reject[part] = mask
                masks.extend([ref, part, i, w, up[i], down[i], int(mask[i])]
                             for i, w in enumerate(cubes[0][part][0]))
            for pos, c in enumerate(cubes, 1):
                training = c['train']
                for model in ('joint', 'clean'):
                    mask = reject['train'] & (model == 'clean')
                    z, missing = residuals(training, mask)
                    counts.append([ref, pos, model, (~mask).sum(), z.shape[1], len(missing)])
                    for part, (_, _, s, _, _, _, a) in c.items():
                        for lag, values in enumerate(bands(a/s[:, None], z, missing)):
                            matrix.extend([ref, pos, part, model, lag, i, v] for i, v in enumerate(values))
    save('centres', 'ref visit position cx cy file', meta)
    save('spectra', 'visit position part i um Jy sigma coverage', spectra)
    save('masks', 'ref part i um positive negative exclude', masks)
    save('training', 'ref position model channels cells skipped', counts)
    save('bands', 'ref position part model lag start factor', matrix)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder', type=Path)
    extract(p.parse_args().folder)
