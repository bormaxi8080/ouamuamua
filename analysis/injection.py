"""GMOS time audit and point versus extended-source injection on actual sky pixels."""
from pathlib import Path
import hashlib
import csv
import argparse

from astropy.io import fits
from astropy.time import Time
import numpy as np
from scipy.signal import fftconvolve
from gmos import D, records, aperture


def experiment(image, r, psf):
    yy,xx = np.mgrid[-20:21,-20:21]
    rad = np.hypot(xx,yy)
    point = np.maximum(0.,np.interp(rad,np.arange(16)+.5,psf,right=0))
    halo = fftconvolve(point,(rad<=12)/np.maximum(rad,.5),mode='same')
    def normalize(model):
        model = model - np.median(model[(rad>=11)&(rad<18)])
        return model/model[rad<=6].sum()
    point,halo = normalize(point),normalize(halo)
    x,y = int(r['x']),int(r['y'])
    blank = np.array([aperture(image,x+i,y+j)[1] for i in range(-210,211,42)
                      for j in range(-210,211,42) if np.hypot(i,j)>58])
    blank = blank[np.isfinite(blank).all(axis=(1,2))]
    # Residual flux in an annulus after subtracting the point template.
    def score(p):
        core = p[:,rad<=6].sum(axis=1)
        return p[:,(rad>6)&(rad<=10)].sum(axis=1)-core*point[(rad>6)&(rad<=10)].sum()
    flux = float(r['counts'])
    train,test = blank[::2],blank[1::2]
    threshold = np.quantile(score(train + flux*point),.95)
    for fraction in [0,.05,.1,.2,.4,.8]:
        model = (1-fraction)*point + fraction*halo
        detected = (score(test+flux*model)>threshold).sum()
        yield [r['filename'],fraction,len(train),len(test),detected,f'{threshold:.3f}']


def main(directory):
    targets = {r['filename']:r for r in records('apertures.csv')}
    stars = records('psf.csv')
    logs = [['filename','utstart','delta_mjd_s','duration_s','exptime_s']]
    results = [['filename','fraction','training','validation','detections','threshold_counts']]
    for r in records('inputs.csv'):
        path = directory/r['filename']
        if hashlib.sha256(path.read_bytes()).hexdigest()!=r['sha256']:
            raise ValueError(path)
        with fits.open(path) as f:
            h = f[0].header
            start,end = [Time(h['DATE-OBS']+'T'+h[k],scale='utc') for k in ('UTSTART','UTEND')]
            dt = Time(h['MJD-OBS'],format='mjd',scale='utc')-start
            logs.append([path.name,h['UTSTART'],f'{dt.sec:.3f}',f'{(end-start).sec:.3f}',h['EXPTIME']])
            if path.name in targets:
                psf = np.median([[float(s[f'r{i}']) for i in range(16)]
                                 for s in stars if s['filter']==h['FILTER2']],axis=0)
                results.extend(experiment(f[1].data,targets[path.name],psf))
    for name,rows in [('headers',logs),('injection',results)]:
        with (D/(name+'.csv')).open('w',newline='') as f:
            csv.writer(f,lineterminator='\n').writerows(rows)


if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('directory',type=Path)
    main(cli.parse_args().directory)
