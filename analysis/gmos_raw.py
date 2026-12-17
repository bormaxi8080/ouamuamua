"""Reprocess target CCD 2 and test blind orientation searches on real GMOS sky."""
import argparse
from contextlib import ExitStack
from pathlib import Path

import numpy as np
from astropy.io import fits
from scipy.signal import fftconvolve

from archive_inputs import Inputs, save
from gmos import records, aperture

CADC = 'https://www.cadc-ccda.hia-iha.nrc-cnrc.gc.ca/data/pub/GEMINI/'
Y,X = np.mgrid[-20:21,-20:21]
R = np.hypot(X,Y)


def reconstruct(raw,bias,flat):
    parts = []
    for i in range(5,9):
        h = raw[i].header
        a = raw[i].data[24:].astype(float)
        if h['DATASEC']=='[1:256,1:2112]':
            obj, dark = a[:,:256], a[:,256:]
        elif h['DATASEC']=='[33:288,1:2112]':
            obj, dark = a[:,32:], a[:,:32]
        else:
            raise ValueError(h['DATASEC'])
        sky = np.median(dark[:,3:-3],axis=1)
        baseline = np.polyval(np.polyfit(np.linspace(-1,1,len(sky)),sky,3),np.linspace(-1,1,len(sky)))
        light = (obj-baseline[:,None]-bias[i].data)*h['GAIN']
        response = flat[i].data
        parts.append(np.divide(light,response,where=response>.3,out=np.full(light.shape,np.nan)))
    return np.hstack(parts)


def bank(profile):
    point = np.maximum(0,np.interp(R,np.arange(16)+.5,profile,right=0))
    point /= point[R<=6].sum()
    shapes = {}
    weights = []
    for angle in range(0,360,45):
        t = np.deg2rad(angle)
        s = X*np.cos(t)+Y*np.sin(t)
        b = Y*np.cos(t)-X*np.sin(t)
        ray = (s>=3)*(s<=16)*np.exp(-.5*b**2)/np.maximum(s,3)
        model = fftconvolve(ray,point,mode='same')
        model /= model.sum()
        shapes[angle] = model
        weight = model*((R>5)&(R<=16))
        weight = weight-weight.sum()*((R>16)&(R<=19))/((R>16)&(R<=19)).sum()
        weight -= (weight*point).sum()*(R<=6)
        weights.append(weight/np.linalg.norm(weight))
    return point,shapes,np.array(weights).reshape(8,-1)


def experiment(image, target, profile):
    x,y = int(target['x'])-1057,int(target['y'])
    total, stamp = aperture(image,x,y)
    point,shapes,weights = bank(profile)
    # Disjoint 41x41 stamps on a 42-pixel lattice, excluding the target.
    blank = np.array([aperture(image,x+i,y+j)[1] for i in range(-210,211,42)
                      for j in range(-210,211,42) if np.hypot(i,j)>58])
    blank = blank[np.isfinite(blank).all(axis=(1,2))]
    def scores(array):
        return array.reshape(-1,1681)@weights.T
    null = scores(blank+total*point)
    train,test = null[::2],null[1::2]
    threshold = np.quantile(train.max(axis=1),.95)
    actual = scores(stamp).max()
    results = []
    for angle, model in shapes.items():
        for ratio in (0,.05,.1,.2,.4,.8):
            added = ratio*total
            scores_test = test+scores(model*added)
            detected = scores_test.max(axis=1)>threshold
            # Peak *added* electrons in a 1 square arcsec equivalent area.
            results.append(dict(frame=target['filename'][13:17],angle_deg=angle,tail_ratio=ratio,
                                peak_e_arcsec2=round(added*model.max()/.1614**2,2),
                                training=len(train),validation=len(test),detections=int(detected.sum()),
                                threshold=round(threshold,3),target_score=round(actual,3)))
    return results


def main(folder):
    cache = Inputs(folder)
    outputs, trials = [], []
    selected = {r['filename']:r for r in records('apertures.csv')}
    cal = {}
    with ExitStack() as stack:
        for row in records('inputs.csv'):
            name = row['filename']
            file = cache.use(name,row['url'])
            if cache.log[-1]['sha256']!=row['sha256']:
                raise ValueError(file)
            with fits.open(file) as f, fits.open(cache.use(name[3:],CADC+name[3:])) as raw:
                h = f[0].header
                primary = raw[0].header
                for key in ('BIASIM','FLATIM'):
                    ref = h[key]+'.fits'
                    if key not in cal or cal[key][0]!=ref:
                        match = next((k for k in cache.log if k['file']==ref),None)
                        source = folder/ref if match else cache.use(ref,CADC+ref)
                        cal[key] = (ref,stack.enter_context(fits.open(source)))
                if cal['FLATIM'][1][0].header['FILTER2']!=h['FILTER2']:
                    raise ValueError('wrong filter')
                image = reconstruct(raw,cal['BIASIM'][1],cal['FLATIM'][1])
                original = f[1].data[:,1057:2081]
                crop = np.s_[300:1800:3,60:964:3]
                diff = image[crop]-original[crop]
                t = selected.get(name)
                counts, reference = None, None
                if t:
                    x,y = int(t['x'])-1057,int(t['y'])
                    counts = aperture(image,x,y)[0]
                    reference = float(t['counts'])
                    profile = np.median([[float(s[f'r{i}']) for i in range(16)] for s in records('psf.csv')
                                         if s['filter']==h['FILTER2']],axis=0)
                    trials.extend(experiment(image,t,profile))
                if any(h[k]!=primary[k] for k in ('UTSTART','UTEND','EXPTIME')):
                    raise ValueError('header mismatch')
                outputs.append(dict(frame=name[13:17],filter=h['FILTER2'],ut=primary['UTSTART'],
                                    end=primary['UTEND'],exptime_s=h['EXPTIME'],airmass=primary['AIRMASS'],
                                    bias=h['BIASIM'],flat=h['FLATIM'],median_abs_e=round(np.nanmedian(abs(diff)),3),
                                    counts_e=round(counts,2) if t else '',canfar_e=reference if t else '',
                                    change_pct=round(100*(counts/reference-1),4) if t else ''))
    save('gmos.csv',outputs)
    save('tails.csv',trials)
    cache.finish('gmos')


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('directory',type=Path)
    main(cli.parse_args().directory)
