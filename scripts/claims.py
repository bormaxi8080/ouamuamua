"""Validate the bilingual evidence register and run its offline numerical checks."""
import argparse
import csv
import json
import math
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'research/claims.json'

# Independent expectations keep a limit from silently becoming a measurement.
CONTRACT = {
    'aug-ratio': ('C02','measurement','1',7.6),
    'dec-ratio': ('C03','measurement','1',1.03),
    'miri-water1': ('C106','measurement','molecules/s',3.78e27),
    'swan-15': ('C89','measurement','molecules/s',1.13e28),
    'ata-power': ('O19', 'upper', 'W', 10),
    'irac-flux': ('O06', 'upper', 'µJy', 0.30),
    'irac-co2': ('O06', 'upper', 'molecules/s', 9e22),
    'co-original': ('O06', 'upper', 'molecules/s', 9e21),
    'co-revised': ('H18', 'upper', 'molecules/s', 9e23),
    'orbit-paper': ('O05', 'reported', 'positions', 207),
    'orbit-sheet': ('O05', 'recalculated', 'positions', 209),
    'residual-paper': ('O05', 'reported', 'positions', 25),
    'residual-sheet': ('O05', 'recalculated', 'positions', 30),
    'methane-v3': ('C86', 'measurement', '%', 3.33),
    'methane-journal': ('C86', 'measurement', '%', 3.18),
    'water-joint': ('C105', 'lower', '%', 0.46),
    'water-lines': ('C105', 'lower', '%', 0.66),
    'water-v1': ('C104', 'measurement', '%', 0.95),
    'water-journal': ('C104', 'measurement', '%', 0.98),
}


def validate(rows):
    keys = {r['id'] for r in rows}
    if keys != CONTRACT.keys() or len(keys) != len(rows):
        raise ValueError('Missing or duplicate claim ID')
    with (ROOT/'research/sources.csv').open(encoding='utf8') as f:
        catalogue = {r['id']: r for r in csv.DictReader(f)}
    for r in rows:
        key = r['id']
        if tuple(r.get(k) for k in ('source','kind','unit','value')) != CONTRACT[key]:
            raise ValueError(key + ': source, kind, unit or value changed')
        for name in ('object','quantity','version','locator','url','checked','model','epoch',
                     'instrument','excerpt','formula','calculation','chapter'):
            if not str(r.get(name) or '').strip():
                raise ValueError(key + ': missing ' + name)
        for lang in ('ru','en'):
            if not all(r[lang].get(k,'').strip() for k in ('title','note')):
                raise ValueError(key + ': incomplete ' + lang)
        if not set(r['related']) <= keys - {key} or r['calculation'] != 'scripts/claims.py':
            raise ValueError(key + ': broken cross-link')
        src = catalogue[r['source']]
        url = urlsplit(r['url'])
        if url.scheme != 'https' or not url.hostname:
            raise ValueError(key + ': unsafe link')
        if url.hostname == 'arxiv.org':
            version = r['version'].split()[0].removeprefix('arXiv:')
            if (url.path != '/pdf/'+version or 'v' not in version or
                    not src['additional_url'].endswith(version.split('v')[0]) or not url.fragment.startswith('page=')):
                raise ValueError(key + ': preprint mismatch')
        elif not (r['url'] == src['url']
                  or (r['source']=='C03' and r['url']=='https://iopscience.iop.org/article/'+src['doi']+'/pdf#page=5') or r['url'].split('#')[0] == src['additional_url']
                  or (r['source']=='O05' and url.hostname=='static-content.springer.com'
                      and url.path.endswith('41586_2018_254_MOESM2_ESM.xlsx'))):
            raise ValueError(key + ': unknown source URL')
        if 'data' in r and r['data'] != 'data/astrometry/residuals.csv':
            raise ValueError(key + ': unexpected input')
        for k in ('error_minus','error_plus'):
            if r['kind']=='measurement':
                if not isinstance(r[k],(int,float)) or not math.isfinite(r[k]) or r[k]<=0:
                    raise ValueError(key + ': missing uncertainty')
            elif r[k] is not None:
                raise ValueError(key + ': unexpected uncertainty')


def calculate(rows):
    validate(rows)
    values = {r['id']: r['value'] for r in rows}
    with (ROOT/'data/astrometry/residuals.csv').open(encoding='utf8') as f:
        selected = [r for r in csv.DictReader(f) if r['accept']=='1']
    hits = [r for r in selected if max(abs(float(r[k])) for k in ('ab_ra','ab_dec'))>3]
    ratio = 2.46e-4 / 2.86e-3
    with (ROOT/'data/comparison/observations.csv').open(encoding='utf8') as f:
        rates = {r['id']:float(r['value']) for r in csv.DictReader(f) if r['value']}
    checks = {
        'aug-ratio': round(rates['aug-co2']/rates['aug-water'],1),
        'dec-ratio': round(rates['dec-co2']/rates['dec-h2o'],2),
        'miri-water1': round(rates['miri-co21']/rates['miri-water1'],2),
        'swan-15': round(rates['swan-15']/rates['miri-water1'],2),
        'ata-power': 0.030 * math.sqrt(100_000),
        'irac-flux': 3 * 0.10,
        'irac-co2': values['irac-co2']/values['irac-flux'],
        'co-original': values['irac-co2']*0.1,
        'co-revised': values['irac-co2']/round(ratio,1),
        'orbit-paper': 177+30,
        'orbit-sheet': len(selected),
        'residual-paper': 100*values['residual-paper']/values['orbit-paper'],
        'residual-sheet': len(hits),
        'methane-v3': 100*0.25/(4*1.90),
        'methane-journal': values['methane-v3']-values['methane-journal'],
        'water-joint': 100*0.0092/2,
        'water-lines': 100*0.0066,
        'water-v1': 1.90/2,
        'water-journal': 1.95/2,
    }
    # These checks produce a coefficient, a fraction, an approximation or a
    # version difference. They do not reconstruct the spectral or orbital fits.
    expected = dict(values, **{'miri-water1':2.30, 'swan-15':2.99,
                              'irac-co2': 3e23, 'residual-paper':12.077294685990337,
                              'methane-journal':0.15,'methane-v3':3.289473684210526,
                              'water-journal':0.975,'ata-power':9.486832980505138})
    for key, value in checks.items():
        if not math.isclose(value,expected[key],rel_tol=1e-10):
            raise ValueError(f'{key}: {value} != {expected[key]}')
    return checks


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('claim', nargs='?', choices=sorted(CONTRACT))
    args = cli.parse_args()
    rows = json.loads(DATA.read_text(encoding='utf8'))
    checks = calculate(rows)
    for r in rows:
        if not args.claim or args.claim==r['id']:
            print(r['id'], r['version'], r['locator'], r['formula'], '→', format(checks[r['id']], '.8g'))


if __name__=='__main__':
    main()
