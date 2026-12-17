"""Test G235H and G395H covariance transfer with masks fixed at the source."""
from collections import defaultdict
from itertools import combinations
from statistics import median
import numpy as np
from scipy.linalg import solve_triangular

from calibration_io import rows
from visit_sources import VISITS, BANDS, save
from water_columns import Grid, production

MODELS = ('diagonal', 'joint', 'clean')


def inputs():
    groups = defaultdict(list)
    for r in rows('transfer/spectra.csv'):
        group = groups[int(r['visit']), int(r['position']), r['part']]
        assert int(r['i']) == len(group)
        group.append([float(r[k]) for k in ('um', 'Jy', 'sigma')])
    data = {k:np.array(v).T for k, v in groups.items()}
    allowed = defaultdict(list)
    for r in rows('transfer/masks.csv'):
        key = int(r['ref']), r['part']
        i = len(allowed[key])
        assert int(r['i']) == i and data[key[0], 1, key[1]][0, i] == float(r['um'])
        allowed[key].append(r['exclude'] == '0')
    factors = {}
    for r in rows('transfer/bands.csv'):
        key = int(r['ref']), int(r['position']), r['part'], r['model']
        if key not in factors:
            n = data[key[:3]].shape[1]
            factors[key] = np.zeros((n, n))
        i = int(r['start'])
        j = i+int(r['lag'])
        factors[key][i, j] = factors[key][j, i] = float(r['factor'])
    return data, {k:np.array(v) for k,v in allowed.items()}, factors


def sample(inputs, ref, visit, pos, part, model, mask):
    data, allowed, factors = inputs
    w, y, s = data[visit, pos, part]
    # No interpolation, target spectrum or target residuals in the reference factors.
    np.testing.assert_allclose(w, data[ref, 1, part][0], rtol=0, atol=1e-8)
    keep = allowed[ref, part] if mask == 'trim' else np.ones(len(w), dtype=bool)
    if model == 'diagonal':
        c = np.diag(s[keep]**2)
    else:
        factor = factors[ref, pos, part, model]
        c = factor[np.ix_(keep, keep)]*np.outer(s[keep], s[keep])
    return w[keep], y[keep], s[keep], c


def scatter(a, b, diagnostic=False):
    w, y, _, c = a
    v, z, _, d = b
    np.testing.assert_array_equal(w, v)
    design = np.polynomial.legendre.legvander((w-w.mean())/np.ptp(w), 2)
    l = np.linalg.cholesky(c+d)
    white = solve_triangular(l, np.column_stack((y-z, design)), lower=True)
    x, f = white[:, 1:], white[:, 0]
    residual = f-x@np.linalg.lstsq(x, f, rcond=None)[0]
    chi = residual@residual
    raw = np.sqrt(chi/(len(w)-3))
    if not diagnostic:
        return raw
    # Adding a free offset at channel i is equivalent to deleting that datum
    # and using the principal submatrix of C. Residualise each whitened unit vector.
    basis = np.linalg.qr(x, mode='reduced')[0]
    offsets = solve_triangular(l, np.eye(len(w)), lower=True)
    offsets -= basis@(basis.T@offsets)
    decrease = (residual@offsets)**2/np.sum(offsets**2, axis=0)
    index = decrease.argmax()
    keep = np.arange(len(w)) != index
    def omit(item):
        w, y, s, c = item
        return w[keep], y[keep], s[keep], c[np.ix_(keep, keep)]
    # Verify the maximum with a literal deletion and a new Cholesky factor.
    reduced = scatter(omit(a), omit(b))
    np.testing.assert_allclose(reduced**2*(len(w)-4), chi-decrease[index], rtol=1e-9)
    return raw, w[index], decrease[index]/chi, reduced


def evaluate():
    arrays = inputs()
    pairs, summary, fits = [], [], []
    for ref, visits in VISITS.items():
        for model in MODELS:
            for mask in ('all', 'trim'):
                def spectra(visit, part):
                    return {p:sample(arrays, ref, visit, p, part, model, mask) for p in range(1, 5)}
                train = spectra(ref, 'train')
                scales = {(a,b):scatter(train[a], train[b]) for a,b in combinations(train, 2)}
                for visit in visits:
                    for part in BANDS[ref]:
                        target = spectra(visit, part)
                        w = target[1][0]
                        key = [ref, visit, part, model, mask, len(w)]
                        results = []
                        for (a,b), factor in scales.items():
                            raw, peak, share, reduced = scatter(target[a], target[b], diagnostic=True)
                            results.append((raw, raw/factor))
                            pairs.append([*key, a, b, len(w)-3, factor, raw, raw/factor, peak, share, reduced])
                        summary.append([*key, *[f(x) for x in zip(*results) for f in (min,median,max)]])
                if ref == 5:
                    for pos, (w,y,s,c) in spectra(5, 'lines').items():
                        l = np.linalg.cholesky(c)
                        def whiten(value):
                            return solve_triangular(l, value, lower=True)
                        fit = Grid(w).fit(y, s, free=True, whiten=whiten)
                        n, t, _, _, opr, q, chi, shift, flag = fit
                        fits.append([pos, model, mask, n, t, opr, q*production(1e18,0,10)*1e-27, chi, shift, flag])
    fields = 'ref visit part model mask channels '
    save('pairs', fields+'a b dof scale raw calibrated peak_um fraction omitted', pairs)
    save('summary', fields+'raw_min raw raw_max calibrated_min calibrated calibrated_max', summary)
    save('water', 'position model mask channels T_K opr Q27 chi2_red shift_nm flags', fits)


if __name__ == '__main__':
    evaluate()
