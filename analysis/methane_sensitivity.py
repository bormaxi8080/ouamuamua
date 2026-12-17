"""Controlled changes to CH3D inputs and relative wavelength scale at fixed line shapes."""
from itertools import product

import numpy as np
from scipy.constants import c
from scipy.interpolate import PchipInterpolator

from calibration_io import rows
from methane_inputs import GASES, save


def arrays(gas):
    def read(name, fields):
        return np.array([[float(r[k]) for k in fields.split()] for r in rows(name+'.csv')
                         if r['gas']==gas]).T
    x, line, mask = read('reduction/channels', 'corrected_um line_uJy masked')
    original, y, sigma = read('methane/inputs', 'output_um flux sigma')
    other, code_sigma = read('methane/replay', 'notebook code_sigma')
    np.testing.assert_array_equal(x, original)
    np.testing.assert_allclose(np.diff(x), .000665, atol=1e-7)
    return x, line, mask, y, sigma, other, code_sigma


def fit(data, gas, mode, mask, degree, slope, offset, trim):
    x, line, masked, y, sigma, other, code_sigma = data
    keep = np.ones(len(x), dtype=bool)
    if trim:
        keep[[0,-1]] = False
    if mask != 'soft':
        keep &= masked==0
    if gas=='CH3D':
        if mask=='edge':
            keep &= (x<3.320) | (x>3.328)
        if mode in ('flux','both'):
            y = other
        if mode in ('sigma','both'):
            sigma = code_sigma
    # Positive displacement moves a feature to longer wavelengths.
    shift = slope*(x-3.29)*x/(c/1000) + .000665*offset
    template = PchipInterpolator(x,line,extrapolate=False)(x[keep]-shift[keep])
    bg = np.polynomial.legendre.legvander((x[keep]-3.29)/.04,degree)
    a = np.column_stack([template,bg])/sigma[keep,None]
    b = y[keep]/sigma[keep]
    assert np.all(np.isfinite(a))
    coef, _, rank, _ = np.linalg.lstsq(a,b,rcond=None)
    assert rank==a.shape[1] and coef[0]>0
    return keep.sum(), coef[0], np.sum((a@coef-b)**2)/(len(b)-rank)


def main():
    data = {gas:arrays(gas) for gas in GASES}
    shifts = {'fixed':(0,0)}
    for r in rows('methane/slopes.csv'):
        if r['mode']=='linear':
            shifts[r['pid']] = (float(r['local_kms_um']),0)
    shifts.update(minus=(0,-.1), plus=(0,.1))
    results = []
    for mode, mask, degree in product(('archive','flux','sigma','both'),('soft','cut','edge'),(2,3,4)):
        for wave, (slope, offset) in [('full',(0,0)), *shifts.items()]:
            (n,a,p),(m,b,q) = [fit(data[g],g,mode,mask,degree,slope,offset,wave!='full') for g in GASES]
            ratio = 25*(2.36*b)/(18.56*a)
            if wave=='full':
                full = ratio
            if wave in ('full','fixed'):
                baseline = ratio
            results.append([mode,mask,degree,wave,n,m,a,b,p,q,ratio,ratio-baseline,ratio-full])
    save('sensitivity','mode mask degree wave n4 n3d scale4 scale3d chi4_red chi3d_red dh_pct delta_pp from_full_pp',results)


if __name__ == '__main__':
    main()
