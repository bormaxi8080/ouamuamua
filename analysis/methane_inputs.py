"""C86: reconcile the archived PSG input with the component spectra. Never run notebooks."""
import argparse
import hashlib
import io
from pathlib import Path
import zipfile

import numpy as np
from scipy.interpolate import interp1d

from calibration_io import ROOT, rows, check, save as write

OUT = ROOT/'data/methane'
GASES = ('CH4', 'CH3D')
PARTS = ('CH3OH', 'H2CO', 'OH', 'CH4', 'C2H6')
# Use the scale factors in the deposited notebooks. Ethane is tested separately.
REL = np.array([np.sqrt(2)*3.6/137, .91/3.92, 1.3/98, 3.2/185.6])
WINDOWS = {'CH4': [('Q',3.311,3.3145)], 'CH3D': [
    ('R4',3.2585,3.2625), ('R3',3.2687,3.272), ('R2',3.2788,3.2825),
    ('R1',3.2894,3.293), ('R0',3.300,3.3033), ('Q',3.311,3.316)]}


def save(name, fields, values):
    write(name+'.csv', fields, values, OUT)


def extract(archive):
    entry, = [r for r in rows('audit/products.csv') if r['file']=='zen86.zip']
    manifest, channels = [], []
    with zipfile.ZipFile(check(archive, entry['sha256'])) as z:
        for gas in GASES:
            def member(section, suffix):
                key, = [k for k in z.namelist() if k.startswith(f'data/{gas}/{section}/')
                        and k.endswith(suffix) and 'checkpoints' not in k]
                data = z.read(key)
                manifest.append([gas, key, len(data), hashlib.sha256(data).hexdigest()])
                return data.decode()
            member('notebooks', '-Generation.ipynb')
            cfg = member('cfg', '.masked.ret.cfg')
            values = np.loadtxt(io.StringIO(cfg.split('<DATA>')[1].split('</DATA>')[0]))
            np.testing.assert_array_equal(values, np.loadtxt(io.StringIO(member('spectra', '.masked.txt'))))
            def spectrum(suffix):
                raw = member('spectra', suffix).split('results_dat.txt')[1].split('results_log.txt')[0]
                x, y, e, total, base = np.loadtxt(io.StringIO(raw)).T
                return x, y*1e6, e*1e6, (total-base)*1e6
            out, flux, sigma, _ = spectrum('.'+gas+'-model.txt')
            np.testing.assert_allclose(values[:,1:]*1e6, np.c_[flux, sigma], rtol=5e-6)
            models = {}
            for name in PARTS[:3 if gas=='CH4' else 5]:
                label = 'forwawrd' if (gas,name)==('CH4','H2CO') else 'forward'
                models[name] = spectrum(f'.{name}-{label}-model-for-{gas}-fits.txt')
            x, raw, error, _ = models['OH' if gas=='CH4' else 'CH4']
            orig = models['OH'][0]
            np.testing.assert_allclose(out-orig, .000399, atol=1e-9, rtol=0)
            np.testing.assert_allclose(x, values[:,0], atol=5e-9, rtol=0)
            for u, y, e, _ in models.values():
                np.testing.assert_array_equal(y, raw)
                np.testing.assert_array_equal(e, error)
            components = []
            for name in PARTS:
                if name not in models:
                    components.append(np.zeros_like(x))
                    continue
                u, _, _, line = models[name]
                f = interp1d(u,line,kind='cubic',bounds_error=False,fill_value=(line[0],line[-1]))
                v = f(x)
                v[abs(v)<1e-12] = 0.
                components.append(v)
            for i,(wave,y,s) in enumerate(values):
                channels.append([gas,i,orig[i],wave,out[i],raw[i],error[i],*[v[i] for v in components],
                                 y*1e6,s*1e6])
    save('files', 'gas member bytes sha256', manifest)
    save('inputs', 'gas i original_um input_um output_um raw instrument methanol H2CO OH methane ethane flux sigma', channels)


def audit():
    data = rows('methane/inputs.csv')
    detail, stats = [], []
    for gas in GASES:
        group = [r for r in data if r['gas']==gas]
        x, raw, inst, met, h2co, oh, ch4, eth, y, sigma = np.array([
            [float(r[k]) for k in 'input_um raw instrument methanol H2CO OH methane ethane flux sigma'.split()]
            for r in group]).T
        labels = np.full(len(x),'open',dtype='U4')
        for name,lo,hi in WINDOWS[gas]:
            labels[(x>lo)&(x<hi)] = name
        active = labels=='open'
        parts = np.c_[met,h2co,oh,ch4]
        notebook = raw-parts.sum(axis=1)
        variance = inst**2 + np.sum((parts*REL)**2, axis=1)
        # Infer the missing variance coefficient only on even, unmasked channels.
        # The odd channels and all masked intervals remain a check.
        train = active & (np.arange(len(x))%2==0)
        t = eth[train]**2
        alpha = np.sqrt(t@(sigma**2-variance)[train]/(t@t)) if gas=='CH3D' else 0.
        recovered = notebook-eth
        predicted = np.sqrt(variance+(eth*alpha)**2)
        code_sigma = np.sqrt(variance)
        for name,_,_ in WINDOWS[gas]:
            mask = labels==name
            code_sigma[mask] = max(raw[mask])
            predicted[mask] = max(recovered[mask])
        assert np.array_equal(~active, sigma>10*inst)
        test = active & ~train
        stats.append([gas,len(x),active.sum(),(~active).sum(),alpha,test.sum(),
                      max(abs(notebook-y)),max(abs(recovered-y)),
                      max(abs(code_sigma[active]-sigma[active])),max(abs(predicted[test]-sigma[test])),
                      max(abs(predicted[~active]-sigma[~active]))])
        for i in range(len(x)):
            detail.append([gas,i,x[i],labels[i],int(train[i] and gas=='CH3D'),notebook[i],code_sigma[i],
                           recovered[i],predicted[i],y[i],sigma[i],eth[i]])
    save('replay', 'gas i um region train notebook code_sigma recovered predicted flux sigma ethane', detail)
    save('audit', 'gas n open masked ethane_factor test_n code_gap flux_gap code_error test_error mask_error',stats)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--archive', type=Path)
    args = parser.parse_args()
    if args.archive:
        extract(args.archive)
    audit()
