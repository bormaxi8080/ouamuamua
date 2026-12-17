"""Compare isolated and TD-1 field models on held-out SWAN packets."""
from collections import defaultdict

import numpy as np

from calibration_io import rows
from swan_archive import save
from swan_repeat import vec

WIDTHS = (.55,.65,.75,.85,.95)
MODELS = ('single','uv1565','uv1965')


def groupby(table, *cols):
    groups = defaultdict(list)
    for r in table:
        groups[tuple(r[k] for k in cols)].append(r)
    return groups


def directions(points):
    return vec(*np.array([[float(r[k]) for k in ('east','north')] for r in points]).T)


def weights(cat,band):
    # One amplitude per system. Missing TD-1 values are omitted from the template.
    flux = np.array([float(r['f'+band] or 0) for r in cat])
    i, = [k for k,r in enumerate(cat) if r['target']=='1']
    return flux/flux[i]


def fit(profile,sky,signal,train):
    matrix = np.column_stack([profile,sky])
    coef,_,rank,_ = np.linalg.lstsq(matrix[train],signal[train],rcond=None)
    if rank!=matrix.shape[1]:
        raise ValueError('Degenerate sky or beam')
    return coef[0],matrix@coef


def experiments():
    cat = groupby(rows('swan/td1.csv'),'star')
    pixels = {(r['date'],r['side'],r['pixel']):float(r['relative']) for r in rows('swan/pixels.csv')}
    reference = {(r['date'],r['side'],r['star']):r for r in rows('validation/starlight.csv')}
    beams = groupby(rows('swan/beams.csv'),'date','side','star')
    geometry, cases = [], []
    for (date,side,star),sample in beams.items():
        x,y,r,z,packet = np.array([[float(b[k]) for k in ('east','north','r','cps','packet')] for b in sample]).T
        adjust = np.array([pixels[date,side,b['pixel']] for b in sample])
        core,sky = r<=2,r>=2.5
        ref = reference[date,side,star]
        assert (core.sum(),sky.sum())==(int(ref['core']),int(ref['sky']))
        aperture = float(ref['counts_sr'])
        centres = directions(sample)
        stars = cat[star,]
        cos = centres@directions(stars).T
        dist2 = np.rad2deg(np.arccos(cos.clip(-1,1)))**2
        maps = np.array([weights(stars,b) for b in ('1565','1965')]).T
        # Use exactly the same nominal centre as the single-source model.
        dist2[:,[s['target']=='1' for s in stars]] = r[:,None]**2
        packets,order = np.unique(packet,return_inverse=True)
        fold = (order%2)==0
        plane = np.column_stack([np.ones(len(r)),x,y])
        bins = np.histogram(r,np.arange(9)/2)[0]
        geometry.append([date,side,star,len(r),len(packets),len(set(b['pixel'] for b in sample)),
                         core.sum(),sky.sum(),r.min(),(x[core]>0).mean(),aperture,*bins])
        for width in WIDTHS:
            omega = 2*np.pi*np.deg2rad(width)**2
            kernel = np.exp(-dist2/(2*width**2))
            target = np.exp(-r**2/(2*width**2))
            profiles = np.column_stack([target,kernel@maps])
            # Dimensionless aperture response to a unit integrated target.
            def response(p):
                return 2*np.pi*(1-np.cos(np.pi/90))*(p[core].mean()-np.median(p[sky]))/omega
            for correction,signal in [('raw',z),('flat',z*adjust)]:
                for mode,p in zip(MODELS,profiles.T,strict=True):
                    amplitude,pred = fit(p,plane,signal,slice(None))
                    valid = np.empty_like(signal)
                    for train in (fold,~fold):
                        _,model = fit(p,plane,signal,train)
                        valid[~train] = model[~train]
                    def rms(values):
                        return np.sqrt(np.mean((signal[core]-values[core])**2))
                    cases.append([date,side,star,width,correction,mode,amplitude*omega,
                                  response(target),response(p),rms(pred),rms(valid)])
    save('coverage','date side star n packets pixels core sky closest east_share aperture b0 b1 b2 b3 b4 b5 b6 b7',geometry)
    save('profiles','date side star width correction model integral isolated response rms test',cases)


def compare():
    cases = groupby(rows('swan/profiles.csv'),'side','star','width','correction')
    source = {r['star']:float(r['equivalent_R_sr']) for r in rows('validation/colours.csv') if r['tilt']=='0'}
    for (side,star,width,correction),sample in cases.items():
        for year in ('2015','2020','2025'):
            def epoch(name,model):
                subset = cases[side,name,width,correction]
                return sorted([r for r in subset if r['model']==model and r['date'].startswith(year)],
                              key=lambda r:r['date'])
            def flux(items):
                return np.median([float(r['integral']) for r in items])
            for model in MODELS:
                items,base = epoch(star,model),epoch(star,'single')
                assert [r['date'] for r in items]==[r['date'] for r in base]
                anchors = [source[s]/flux(epoch(s,model)) for s in ('Sirius','Vega')]
                gain = np.mean(anchors)
                error = np.array([float(r['test'])/float(b['test']) for r,b in zip(items,base,strict=True)])
                ratios = [float(r['response'])/float(r['isolated']) for r in items]
                yield [year,side,star,width,correction,model,len(items),*anchors,gain,
                       flux(items),gain*flux(items)/source[star],np.median(ratios),np.median(error),sum(error<1)]


def examples():
    # First joint observation per year and sensor. Selection does not depend on flux or fit.
    sample = groupby(rows('swan/beams.csv'),'date','side','star')
    for year in ('2015','2020','2025'):
        for side in ('1','-1'):
            date = min(d for d,s,k in sample if d.startswith(year) and s==side and k=='10Lac'
                       and (d,s,'EtaUMa') in sample)
            for star in ('10Lac','EtaUMa'):
                for r in sample[date,side,star]:
                    yield [date,side,star,r['packet'],r['pixel'],r['east'],r['north'],r['cps']]


if __name__=='__main__':
    experiments()
    save('examples','date side star packet pixel east north cps',examples())
    save('comparison','year side star width correction model n sirius vega gain integral ratio response test_ratio wins',compare())
