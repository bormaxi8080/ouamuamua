"""Independent WHT/ACAM forced photometry in an approximate PS1 system."""
import argparse
from pathlib import Path

import numpy as np
from scipy.ndimage import gaussian_filter, maximum_filter, shift
from scipy.spatial import cKDTree
from astropy.io import fits

from archive_inputs import Inputs, OUT, ROOT, read, save

PHOTO = ROOT/'data/photometry'
Y, X = np.mgrid[-25:26, -25:26]
RAD = np.hypot(X, Y)


def project(z, h):
    # ACAM +x is nearly north and +y nearly east. Fit the plate at each epoch.
    return np.column_stack([(z[:, 1]-h['CRVAL2'])*14400,
                            (z[:, 0]-h['CRVAL1'])*14400*.996, np.ones(len(z))])


def centroid(image, x, y):
    x, y = round(x), round(y)
    stamp = image[y-25:y+26, x-25:x+26]
    flux = stamp-np.median(stamp[RAD>20])
    weights = np.clip(flux, 0, np.percentile(flux, 99))
    weights *= (abs(X)<=6) & (abs(Y)<=12)
    return [x+(X*weights).sum()/weights.sum(), y+(Y*weights).sum()/weights.sum()]


def register(image, positions):
    bins = image.reshape(511,4,511,4).mean(axis=(1,3))
    sky = np.median(bins[bins>0])
    bins[bins<sky*.6] = sky
    smooth = gaussian_filter(bins,(1.6,.8))-gaussian_filter(bins,6)
    y,x = np.where((smooth==maximum_filter(smooth,7)) & (smooth>25) & (bins>sky) & (bins<50000))
    xy = np.stack([x*4+1.5, y*4+1.5], axis=-1)
    xy = xy[((xy>50)&(xy<1994)).all(axis=1)]
    tree = cKDTree(xy)
    mat = np.array([[.989,.007],[-.007,.989],[1041.,935.]])
    for limit in (45,24,12,7,5,4,3):
        dist, ind = tree.query(positions@mat)
        idx = np.flatnonzero(dist<limit)
        # Only the closest catalogue counterpart per image star survives.
        idx = sorted({ind[k]:k for k in sorted(idx, key=lambda k:-dist[k])}.values())
        if len(idx)<5:
            raise ValueError(f'only {len(idx)} plate stars')
        found = xy[ind[idx]]
        if limit<=7:
            found = np.array([centroid(image,*pair) for pair in found])
        mat = np.linalg.lstsq(positions[idx], found, rcond=None)[0]
    rms = np.sqrt(np.mean(np.sum((found-positions[idx]@mat)**2,axis=1)))
    return mat, idx, found, rms


def mad(x):
    return 1.4826*np.median(np.abs(x-np.median(x)))


def calibrate(image, stars, band, idx, found):
    # 16.5 px trail in 100 s with a small cross-track component.
    along = np.clip(.092*X-.996*Y, -8.25, 8.25)
    trail = np.hypot(X-.092*along, Y+.996*along)
    standards, widths = [], []
    for k, (x, y) in zip(idx, found):
        star = stars[k]
        mag = float(star[band+'MeanPSFMag'])
        if not 13 < mag < 21 or not 0 < float(star[band+'MeanPSFMagErr']) < .1:
            continue
        x, y = round(x), round(y)
        stamp = image[y-25:y+26,x-25:x+26].astype(float)
        if stamp.max()>50000 or stamp.min()<=0:
            continue
        flux = stamp-np.median(stamp[(trail>=10)&(trail<=16)])
        counts = flux[trail<=6].sum()
        if counts < 20*mad(flux)*np.sqrt((trail<=6).sum()):
            continue
        standards.append((star['objID'], mag+2.5*np.log10(counts)))
        profile = flux[19:32,18:33].sum(axis=0)
        widths.append((profile>profile.max()/2).sum())
    zp = np.array([s[1] for s in standards])
    ok = np.abs(zp-np.median(zp)) < max(.10, 3*mad(zp))
    if ok.sum()<3:
        raise ValueError(f'only {ok.sum()} zero-point stars')
    return np.median(zp[ok]), mad(zp[ok]), np.median(np.array(widths)[ok]), [
        dict(objid=s[0], zp=round(s[1],5), used=int(flag)) for s,flag in zip(standards,ok)]


def reduce_frame(path, stars, coords, track, band):
    image, h = fits.getdata(path, header=True)
    mat, idx, found, rms = register(image,project(coords,h))
    zp, dz, width, selected = calibrate(image,stars,band,idx,found)
    t = (h['MJD-OBS']-58055)*1440+h['EXPTIME']/120-1170
    assert 0<t<len(track)-1
    obj = np.array([[np.interp(t,np.arange(len(c)),c) for c in track.T]])
    x,y = (project(obj,h)@mat)[0]
    i,j = round(x),round(y)
    cut = image[j-300:j+301,i-300:i+301].astype(float)
    cut = shift(cut-np.median(cut),(j-y,i-x),order=1)
    result = dict(name=path.name,mid_mjd=round(58055+(1170+t)/1440,9),x=round(x,3),
                  y=round(y,3),plate_n=len(idx),rms_px=round(rms,3),zp=round(zp,5),
                  scatter_mag=round(dz,4),width_px=width,stars=sum(s['used'] for s in selected))
    return result, selected, cut*10**(.4*(25-zp))


def measure_stack(group, stack, width):
    # A PS1 magnitude of 25 corresponds to one flux unit for every contributing image.
    p,q = np.mgrid[48:553:36,48:553:36]
    away = (p-300)**2+(q-300)**2>55**2
    blank = stack[p[away,None,None]+Y, q[away,None,None]+X]
    target = stack[275:326,275:326]
    def phot(stamps,r):
        sky = np.median(stamps[:,(RAD>=13)&(RAD<=21)], axis=1)
        return (stamps[:, RAD<=r]-sky[:,None]).sum(axis=1)
    psf = np.exp(-.5*(RAD/(width/2.355))**2)
    psf /= psf.sum()
    for radius in [4,6,8]:
        controls = phot(blank,radius)
        train, test = controls[::2], controls[1::2]
        noise = mad(train)
        value = phot(target[None],radius)[0]-np.median(train)
        threshold = np.median(train)+3*noise
        mag = 25-2.5*np.log10(value) if value>0 else None
        yield dict(run=group,radius_px=radius,flux25=round(value,5),sky_sigma25=round(noise,5),
                   snr_sky=round(value/noise,3),mag_ps1=round(mag,3) if mag and value>3*noise else '',
                   mag_noise=round(1.085736*noise/value,3) if value>3*noise else '',
                   training=len(train),validation=len(test),false=int((test>threshold).sum()),
                   **{f'recovered_{m}':int((test+10**(.4*(25-m))*psf[RAD<=radius].sum()>threshold).sum())
                      for m in (22,23,24,25)})


def main(folder):
    cache = Inputs(folder)
    files = [r for r in read(PHOTO/'manifest.csv') if r['instrument']=='ACAM']
    stars = [r for r in read(OUT/'wht-stars.csv') if 13<float(r['rMeanPSFMag'])<20.5
             and abs(float(r['rMeanPSFMag'])-float(r['rMeanKronMag']))<.1]
    coords = np.array([[float(r['raMean']),float(r['decMean'])] for r in stars])
    track = np.array([[float(r['ra_deg']),float(r['dec_deg'])] for r in read(OUT/'wht-track.csv')])
    exposures, standards, estimates = [], [], []
    for i, run in enumerate(read(PHOTO/'acam-timing.csv'),1):
        cuts, widths = [], []
        for rec in files:
            if int(rec['sequence'])!=i:
                continue
            path = cache.use(rec['url'].split('/')[-1],rec['url'])
            info, selected, cut = reduce_frame(path,stars,coords,track,run['band'])
            exposures.append(dict(run=i, **info))
            standards.extend(dict(name=path.name, **r) for r in selected)
            widths.append(info['width_px'])
            cuts.append(cut)
        stack = np.median(cuts,axis=0)
        estimates.extend(measure_stack(i,stack,np.median(widths)))
        print(i, np.median(widths), estimates[-2],flush=True)
    save('acam.csv',exposures)
    save('acam-stars.csv',standards)
    save('acam-stacks.csv',estimates)
    cache.finish('acam')


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('directory',type=Path)
    main(cli.parse_args().directory)
