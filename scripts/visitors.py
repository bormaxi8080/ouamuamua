"""Join gas constraints and signed polarimetry without pooling visits or versions."""
import csv
from datetime import date
from math import isfinite

from measurements import DATA, read

UNITS = {'Q': {'s⁻¹'}, 'ratio': {'1', '%'}, 'D/H': {'%'}, 'Pr': {'%'}, 'flux': {'µJy'}}


def verify(r):
    value, sigma = r['value'], r['sigma']
    if (r['unit'] not in UNITS[r['quantity']] or
            bool(r['denominator']) != (r['quantity'] == 'ratio') or
            r['species'] == r['denominator'] or not r['species']):
        raise ValueError('Check unit, numerator and denominator')
    if (r['role'] not in {'primary','alternative'} or
            not all(r[k] for k in 'family method version aperture instrument source page'.split()) or
            not 0 < float(r['r_min']) <= float(r['r_max']) < float('inf')):
        raise ValueError('Incomplete observation metadata')
    if (r['kind'] not in {'estimate','upper','lower','missing'} or
            bool(value) != (r['kind'] != 'missing') or bool(sigma) != (r['kind'] == 'estimate') or
            value and (not isfinite(float(value)) or r['quantity'] != 'Pr' and float(value) <= 0) or
            sigma and not 0 < float(sigma) < float('inf')):
        raise ValueError('Check bound, detection or missing value')


def combined():
    rows = read('comparison/observations.csv')
    for p in read('comparison/polarimetry.csv'):
        key = 'fors-' + p['date'] + '-' + p['band']
        rows.append(dict(id=key, object='2I', start=p['date'], end=p['date'], r_min=p['au'],
                         r_max=p['au'], instrument='VLT/FORS2', aperture=p['aperture'],
                         quantity='Pr', species='dust', denominator='', unit='%', kind='estimate',
                         value=p['Pr_pct'], sigma=p['error_pct'], source='C33', version='journal',
                         page='Table1', method='FORS2-'+p['band'], family='fors-'+p['date'],
                         role='primary', phase_deg=p['phase_deg'], flag=p['flag'], ut=p['ut']))
    sources = {s['id']:s['url'] for s in read('../research/sources.csv')}
    zero = {e['object'].upper():date.fromisoformat(e['tdb'][:10])
            for e in read('flyby/events.csv') if e['centre']=='sun'}
    if len({r['id'] for r in rows}) != len(rows):
        raise ValueError('Duplicate observation id')
    families = {r['family'] for r in rows if r['role']=='primary'}
    for r in rows:
        verify(r)
        start, end = map(date.fromisoformat, (r['start'],r['end']))
        if start > end or r['family'] not in families:
            raise ValueError('Invalid dates or orphan alternative')
        r['day'] = (start-zero[r['object']]).days + (end-start).days//2
        version, page = r['version'], r['page']
        r['url'] = sources[r['source']]
        if version != 'journal':
            r['url'] = f'https://arxiv.org/pdf/{version}#page={page}'
        elif r['source'] == 'C03':
            r['url'] = f'https://iopscience.iop.org/article/10.3847/2041-8213/ae7443/pdf#page={page}'
        elif r['source'] == 'C33':
            r['url'] = 'https://www.nature.com/articles/s41467-021-22000-x#Tab1'
    return sorted(rows,key=lambda r:(r['start'],r['instrument'],r['id']))


if __name__ == '__main__':
    rows = combined()
    with (DATA/'comparison/atlas.csv').open('w',newline='',encoding='utf8') as f:
        writer = csv.DictWriter(f,[*rows[0], 'phase_deg','flag','ut'],lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
