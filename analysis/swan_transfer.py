"""Broadband response history and conditional propagation into archived 3I/ATLAS rates."""
import numpy as np

from calibration_io import rows
from swan_archive import save
from swan_profiles import groupby, WIDTHS

STARS = ('Sirius','Vega')
YEARS = ('2015','2020','2025')
SIDES = ('1','-1')
ANCHOR = 3.8  # Published 2020 comparison, not inferred here.


def resample():
    profile = rows('swan/profiles.csv')
    coverage = rows('swan/coverage.csv')
    units = rows('swan/units.csv')
    ref = {r['star']:float(r['equivalent_R_sr']) for r in rows('validation/colours.csv') if r['tilt']=='0'}
    rng = np.random.default_rng(218)
    for side in SIDES:
        for method in ['aperture','raw','flat']:
            for width in ([0] if method=='aperture' else WIDTHS):
                field = coverage if not width else [r for r in profile if r['model']=='uv1565'
                         and float(r['width'])==width and r['correction']==method]
                subset = [r for r in field if r['side']==side]
                for year in YEARS:
                    point,draws,counts = [],[],[]
                    for star in STARS:
                        values = np.array([float(r['integral' if width else 'aperture']) for r in subset
                                           if r['date'].startswith(year) and r['star']==star])
                        assert len(values)>1 and min(values)>0
                        sample = rng.choice(values,(2000,len(values)),replace=True)
                        draws.append(ref[star]/np.median(sample,axis=1))
                        point.append(ref[star]/np.median(values))
                        counts.append(len(values))
                    g = np.mean(point)
                    bootstrap = np.mean(draws,axis=0)
                    if year=='2015':
                        initial,base = g,bootstrap
                    rel = initial/g
                    bounds = np.percentile(base/bootstrap,[16,84])
                    state = [r for r in units if r['date'].startswith(year) and r['side']==side]
                    med = [np.median([float(r[k]) for r in state]) for k in ('hv','nominal','median')]
                    yield [year,side,method,width,*counts,*point,g,*np.percentile(bootstrap,[16,84]),
                           rel,*bounds,*med]


def propagate():
    archive = {(r['date'],r['side']):float(r['nominal']) for r in rows('repeat/alignment.csv')
               if r['ecliptic']=='1'}
    coverage = {r['date']:float(r['plus']) for r in rows('repeat/schedule.csv')}
    history = groupby(rows('swan/history.csv'),'method','width')
    for rate in rows('repeat/rates.csv'):
        d,src = rate['date'],rate['source']
        q,published = float(rate['Q28']),float(rate['published'])
        share = coverage[d]
        def scenario(method,width,plus,minus):
            scale = plus*share+minus*(1-share)
            return [d,src,method,width,share,plus,minus,scale,q,q*scale,published,q*scale/published]
        yield scenario('map',0,1.,1.)
        yield scenario('paper',0,3.2/4.1,3.2/4.1)
        for (method,width),states in history.items():
            gains = {(r['year'],r['side']):float(r['gain']) for r in states}
            factors = [ANCHOR*gains['2025',s]/gains['2020','1']/archive[d,s] for s in SIDES]
            yield scenario(method,width,*factors)


def differences():
    groups = groupby(rows('swan/scenarios.csv'),'source','method','width')
    for key,values in groups.items():
        for month in ('11','12','all'):
            data = [r for r in values if month=='all' or r['date'][5:7]==month]
            ratio = np.array([float(r['ratio']) for r in data])
            yield [*key,month,len(data),np.median([float(r['factor']) for r in data]),
                   np.median(ratio),np.median(abs(ratio-1))*100]


if __name__=='__main__':
    save('history','year side method width ns nv sirius vega gain p16 p84 relative lo hi hv nominal median',resample())
    save('scenarios','date source method width share plus minus factor original Q28 published ratio',propagate())
    save('errors','source method width month n factor ratio medape',differences())
