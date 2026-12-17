"""Recover NIRI stack membership from clocks, airmass and independent pixel tests."""
import argparse
from itertools import combinations
from pathlib import Path

import numpy as np
from astropy.io import fits
from scipy.ndimage import gaussian_filter
from scipy.signal import fftconvolve

from archive_inputs import Inputs, OUT, ROOT, read, save

CADC = 'https://www.cadc-ccda.hia-iha.nrc-cnrc.gc.ca/data/pub/GEMINI/'
NIRI = 'https://www.canfar.net/storage/vault/file/ColOSSOS/Interstellar/Gemini_North_NIRI/'
Y,X = np.mgrid[-25:26,-25:26]
R = np.hypot(Y,X)
RADII = (5,7,9,12,15)
J_STD = 13.845  # FS 31, Leggett et al. 2006, MKO


def flux(stamp, r):
    return (stamp-np.median(stamp[(R>=18)&(R<=25)]))[R<=r].sum()


def register(frame, stack):
    # Compare noise as well as stars. Use a common inner region of every stack.
    sub = stack[280:710,220:880]
    a = np.clip(sub-np.median(sub),-20,20)
    b = np.clip(frame-np.median(frame),-36,36)
    cc = fftconvolve(b,a[::-1,::-1],mode='valid')
    y,x = np.unravel_index(cc.argmax(),cc.shape)
    overlap = b[y:y+a.shape[0],x:x+a.shape[1]]
    return x-220,y-280, np.corrcoef(a.ravel(),overlap.ravel())[0,1]


def verify_stars(frame, x, y, ut, stars, track):
    # Independent sky positions, translation only. Do not recenter the target.
    t = (ut-58055)*1440-340
    obj = np.array([np.interp(t,np.arange(len(c)),c) for c in track.T])
    predicted = (stars-obj)*[30811,30950]+[x,y]
    offsets = []
    for u,v in predicted:
        i,j = round(u), round(v)
        if not (65<i<frame.shape[1]-65 and 50<j<frame.shape[0]-50):
            continue
        patch = frame[j-35:j+36,i-50:i+51]
        bg = np.median(patch)
        profile = gaussian_filter(patch,(2,8))-bg
        sub = profile[24:47,27:74]
        if sub.max() < 15:
            continue
        cy,cx = np.unravel_index(sub.argmax(),sub.shape)
        if not 0<cy<22 or not 0<cx<46:
            continue
        weights = np.maximum(0,sub-sub.max()*.4)
        offsets.append([i-u+np.average(np.arange(-23,24),weights=weights.sum(axis=0)),
                        j-v+np.average(np.arange(-11,12),weights=weights.sum(axis=1))])
    return (len(offsets), *np.median(offsets,axis=0)) if offsets else (0,None,None)


def choose(headers, h, candidates, n):
    result = []
    for seq in combinations(candidates,n):
        mjd = np.mean([headers[i]['MJD_OBS'] for i in seq])+h['EXPTIME']/172800
        air = np.mean([headers[i]['AIRMASS'] for i in seq])
        if abs(mjd-h['MJD_OBS'])*86400<.01 and abs(air-h['AIRMASS'])<1e-6:
            result.append(seq)
    if len(result)!=1:
        raise ValueError('ambiguous or inconsistent stack')
    return result[0]


def main(folder):
    cache = Inputs(folder)
    headers, raw, phot, calibration = {}, [], [], []
    for i in [*range(33,42), *range(48,70), *range(76,85)]:
        filename = f'N20171029S{i:04}.fits'
        h = headers[i] = fits.getheader(cache.use(filename,CADC+filename))
        if h['FILTER1']!='J_G0202':
            raise ValueError(filename)
        hr,minute,sec = map(float,h['UT'].split(':'))
        start = 58055+(3600*hr+minute*60+sec)/86400
        duration = h['EXPTIME']*h['COADDS']
        raw.append(dict(frame=i,object=h['OBJECT'],start_utc=h['UT'],mid_ut=round(start+duration/172800,10),
                        mjd_header=h['MJD_OBS'],delta_s=round((h['MJD_OBS']-start)*86400,3),
                        airmass=h['AIRMASS'],exptime_s=round(duration,3),group='',
                        status='outside-series',dx='',dy='',correlation='',stars='',star_dx='',star_dy=''))
    individual = []
    by_id = {r['frame']:r for r in raw}
    for k in (0,1):
        name = f'GD246_{k}.fits.gz'
        a,h = fits.getdata(cache.use(name,NIRI+'calibrators/'+name),header=True)
        for i in choose(headers,h,range(33,42) if not k else range(76,85),9):
            by_id[i].update(group='GD'+str(k),status='standard')
        b = gaussian_filter(a[620:700,660:740],2)
        y,x = np.unravel_index(b.argmax(),b.shape)
        x+=660
        y+=620
        cut = a[y-25:y+26,x-25:x+26].astype(float)
        for radius in RADII:
            f = flux(cut,radius)
            calibration.append(dict(standard=k,radius_px=radius,x=x,y=y,airmass=round(h['AIRMASS'],6),
                                    counts=round(f,3),zp=round(J_STD+2.5*np.log10(f/h['EXPTIME']),5)))
    stats = read(ROOT/'data/photometry/niri-apertures.csv')
    sky = np.array([[float(r['raMean']),float(r['decMean'])] for r in read(OUT/'gem-stars.csv')])
    track = np.array([[float(r['ra_deg']),float(r['dec_deg'])] for r in read(OUT/'gem-track.csv')])
    # Enumerate all 22 choose 20 ordered selections, even the extra CADC frame.
    products = [cache.use(f'C2017U1_stack{k}.fits.gz',NIRI+f'C2017U1_stack{k}.fits.gz')
                for k in (1,2,3)]
    stack_headers = [fits.getheader(p) for p in products]
    solutions = []
    for omitted in combinations(range(48,70),2):
        seq = [headers[j] for j in range(48,70) if j not in omitted]
        test = dict(skip_a=omitted[0],skip_b=omitted[1])
        for k,group in enumerate((seq[:7],seq[7:14],seq[14:]),1):
            h = stack_headers[k-1]
            t = np.mean([f['MJD_OBS'] for f in group])+h['EXPTIME']/172800
            test[f'dt{k}_s'] = round((t-h['MJD_OBS'])*86400,6)
            test[f'dair{k}'] = round(np.mean([f['AIRMASS'] for f in group])-h['AIRMASS'],8)
        test['consistent'] = int(all(abs(test[f'dt{j}_s'])<.01 and abs(test[f'dair{j}'])<1e-6
                                     for j in (1,2,3)))
        solutions.append(test)
    if sum(r['consistent'] for r in solutions)!=1:
        raise ValueError('time and airmass do not identify a unique sequence')
    save('niri-combinations.csv',solutions)
    for k,indices,n in [(1,range(49,57),7),(2,range(57,64),7),(3,range(64,70),6)]:
        stack,h = fits.getdata(products[k-1],header=True)
        include = choose(headers,h,indices,n)
        stamps = []
        centre = next(r for r in stats if int(r['stack'])==k)
        for i in indices:
            name = f'bflnN20171029S{i:04}.fits.gz'
            a = fits.getdata(cache.use(name,NIRI+'individual_images/'+name))
            dx,dy,corr = register(a,stack)
            if (corr>.30)!=(i in include):
                raise ValueError(f'pixel membership disagrees at {i}')
            by_id[i].update(group=k,status='used' if i in include else 'excluded',correlation=round(corr,4))
            if i not in include:
                continue
            x,y = int(centre['x'])+dx, int(centre['y'])+dy
            stamp = a[y-25:y+26,x-25:x+26].astype(float)
            backdrop = np.median(stamp[(R>=18)&(R<=25)])
            stamps.append(stamp-backdrop)
            for radius in RADII:
                signal = flux(stamp,radius)
                individual.append(dict(frame=i,stack=k,radius_px=radius,x=x,y=y,
                                       aperture_sum=round(stamp[R<=radius].sum(),3),
                                       background_per_px=round(backdrop,6),pixels=int((R<=radius).sum()),
                                       counts=round(signal,3)))
            count,u,v = verify_stars(a,x,y,by_id[i]['mid_ut'],sky,track)
            by_id[i].update(dx=dx,dy=dy,stars=count,star_dx=round(u,2) if count else '',
                            star_dy=round(v,2) if count else '')
        for radius in RADII:
            sample = next(r for r in stats if int(r['stack'])==k and int(r['radius_px'])==radius)
            zp = [r['zp'] for r in calibration if r['radius_px']==radius]
            signals = np.array([flux(s,radius) for s in stamps])
            counts = float(sample['counts'])
            sky_error = float(sample['sky_mad_sigma'])
            # Explicitly separate instrumental and catalogue uncertainties.
            error = np.hypot(1.085736*sky_error/counts, np.hypot(.017,abs(zp[1]-zp[0])/2))
            phot.append(dict(stack=k,radius_px=radius,n=n,counts=counts,sky_sigma=sky_error,
                             mean_counts=round(signals.mean(),2),sample_se=round(signals.std(ddof=1)/np.sqrt(n),2),
                             median_stack=round(flux(np.median(stamps,axis=0),radius),2),
                             j_mko=round(np.mean(zp)-2.5*np.log10(counts/h['EXPTIME']),3),partial_sigma=round(error,3)))
    save('niri-frames.csv',individual)
    save('niri.csv',raw)
    save('niri-zp.csv',calibration)
    save('niri-stacks.csv',phot)
    cache.finish('niri')


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('directory',type=Path)
    main(cli.parse_args().directory)
