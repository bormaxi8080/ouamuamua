"""Read Roth's archived PSG *outputs*, never execute the bundled notebooks."""
import argparse
import csv
import hashlib
import io
from pathlib import Path
import zipfile

import numpy as np

DATA = Path(__file__).resolve().parents[1]/'data'
OUT = DATA/'reduction'


def write(name, columns, rows):
    with (OUT/name).open('w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow(columns.split())
        for row in rows:
            w.writerow([f'{v:.10g}' if isinstance(v, (float, np.floating)) else v for v in row])


def spectra(path):
    with (DATA/'audit/products.csv').open() as f:
        entry, = [r for r in csv.DictReader(f) if r['file']=='zen86.zip']
    if hashlib.sha256(path.read_bytes()).hexdigest()!=entry['sha256']:
        raise ValueError('Unexpected Zenodo archive')
    with zipfile.ZipFile(path) as z:
        for gas in ('CH4', 'CH3D'):
            files = [k for k in z.namelist() if k.startswith('data/'+gas+'/spectra/')]
            def output(suffix):
                name, = [k for k in files if k.endswith(suffix)]
                s = z.read(name).decode().split('results_dat.txt')[1].split('results_log.txt')[0]
                return np.loadtxt(io.StringIO(s)).T
            wave, flux, noise, model, base = output('.'+gas+'-model.txt')
            # Forward model data contain instrumental noise prior to masking.
            original, _, instrument, _, _ = output('.OH-forward-model-for-'+gas+'-fits.txt')
            assert np.allclose(wave-original, .000399, atol=1e-8)
            assert np.all(noise >= instrument*.99999)
            # The notebook suppresses blends by assigning very large errors.
            intervals = [(3.311,3.3145)] if gas=='CH4' else [
                (3.2585,3.2625),(3.2687,3.272),(3.2788,3.2825),
                (3.2894,3.293),(3.300,3.3033),(3.311,3.316)]
            axis = original if gas=='CH4' else wave
            masked = np.logical_or.reduce([(axis>lo)&(axis<hi) for lo,hi in intervals])
            assert np.array_equal(masked, noise>10*instrument)
            yield gas, (wave, flux*1e6, noise*1e6, instrument*1e6,
                        (model-base)*1e6, base*1e6, masked)


def fit(values, degree, weights, size):
    wave, flux, noise, instrument, template, _, masked = [a[:size] for a in values]
    use = ~masked if weights!='archive' else np.ones(size, dtype=bool)
    sigma = instrument if weights=='instrument' else noise
    x = (wave-3.29)/.04
    a = np.column_stack([template]+[x**i for i in range(degree+1)])
    m = a[use]/sigma[use, None]
    b = flux[use]/sigma[use]
    coef, _, rank, _ = np.linalg.lstsq(m, b, rcond=None)
    assert rank==a.shape[1] and coef[0]>0
    return coef[0], int(use.sum()), np.sum((b-m@coef)**2)/(len(b)-rank)


def main(path):
    data = dict(spectra(path))
    short, long = data.values()
    assert np.array_equal(short[0], long[0][:98])
    write('channels.csv','gas corrected_um flux_uJy sigma_uJy instrument_uJy line_uJy baseline_uJy masked',
          ([gas,*row[:-1],int(row[-1])] for gas, fields in data.items() for row in zip(*fields)))
    rows = []
    for grid in ('native','shared'):
        for degree in (2,3,4):
            for weights in ('archive','cut','instrument'):
                a,n,x = fit(short,degree,weights,98)
                b,m,y = fit(long,degree,weights,110 if grid=='native' else 98)
                # Anchored to the printed rates, not the internal PSG abundances.
                dh = 25 * (2.36*b)/(18.56*a)
                rows.append([grid,degree,weights,n,m,a,b,x,y,dh,dh-3.33])
    write('weights.csv','grid degree weights n4 n3d scale4 scale3d chi4_red chi3d_red dh_pct delta_v3_pp',rows)


if __name__=='__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('archive',type=Path)
    main(cli.parse_args().archive)
