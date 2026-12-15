"""Timing of ACAM runs and an instrumental aperture test on three reduced NIRI stacks."""
import argparse
import csv
from pathlib import Path
from hashlib import sha256
from statistics import mean, median
import numpy as np
from astropy.io import fits
from scipy.ndimage import gaussian_filter, maximum_filter

BASE = Path(__file__).resolve().parents[1]/'data/photometry'


def read(name):
    with (BASE / name).open() as stream:
        return list(csv.DictReader(stream))


def save(name, fields, rows):
    with (BASE / name).open('w', newline='') as f:
        out = csv.writer(f, lineterminator='\n')
        out.writerow(fields.split())
        out.writerows(rows)


def acam():
    ac = [r for r in read('manifest.csv') if r['instrument']=='ACAM']
    points = [r for r in read('bannister.csv') if r['instrument']=='ACAM']
    rows = []
    for i in range(1,8):
        group = [r for r in ac if int(r['sequence'])==i]
        t = sorted(float(r['mjd_header']) for r in group)
        band = group[0]['filter_header'][-1].lower()
        n = len(t)
        result = [''] * 4
        if i<=5:
            ref = points[i-1]
            assert int(ref['stack_n'])==n and ref['filter'][0]==band
            mid = mean(float(r['exptime_s']) for r in group)/2
            # Exploratory after seeing the offset. This is NOT a recommended time convention.
            probe = median(t) if n%2 else mean(t[n//2:n//2+2])
            offset = lambda v: f"{(v-float(ref['mjd']))*86400:.3f}"
            result = [ref['mjd'],offset(mean(t)+mid/86400),offset(median(t)),offset(probe)]
        rows.append([i,band,n,t[0],t[-1],*result])
    save('acam-timing.csv','run band n first_header last_header published_mjd mean_mid_s median_header_s index_probe_s', rows)


def flux(im, x, y, radius):
    region = im[y-25:y+26,x-25:x+26]
    j, i = np.mgrid[-25:26,-25:26]
    d = i*i+j*j
    sky = np.median(region[(d>=18**2)&(d<=25**2)])
    return np.sum(region[d<=radius**2]-sky)


def niri(cache):
    stacks, smoothed = [], []
    for row in read('manifest.csv'):
        if row['instrument']!='NIRI':
            continue
        path = cache / row['url'].split('/')[-1]
        if sha256(path.read_bytes()).hexdigest()!=row['sha256']:
            raise ValueError(path)
        im = fits.getdata(path)
        stacks.append(im)
        smoothed.append(gaussian_filter(im,2.8)-np.median(im))
    # Search near the common centre for a feature repeated at all three epochs.
    score = np.minimum.reduce([maximum_filter(s,5)[400:600,450:650] for s in smoothed])
    y,x = np.rint(np.argwhere(score==score.max()).mean(axis=0)).astype(int)+[400,450]
    points = [r for r in read('bannister.csv') if r['instrument']=='NIRI']
    rows = []
    for radius in [5,7,9,12,15]:
        for k,(im,s) in enumerate(zip(stacks,smoothed)):
            dy,dx = np.unravel_index(s[y-4:y+5,x-4:x+5].argmax(),(9,9))
            cx,cy = x+dx-4,y+dy-4
            signal = flux(im,cx,cy,radius)
            # Fixed 15 x 15 grid in the central field, omitting the central aperture.
            blank = np.array([flux(im,cx+i*52,cy+j*52,radius)
                              for i in range(-7,8) for j in range(-7,8) if i or j])
            sigma = 1.4826*np.median(abs(blank-np.median(blank)))
            if not k:
                base = signal
            ratio = signal/base
            published = 10**(-.4*(float(points[k]['mag'])-float(points[0]['mag'])))
            rows.append([k+1,cx,cy,radius,f'{signal:.3f}',f'{sigma:.3f}',len(blank),
                         f'{ratio:.5f}',f'{published:.5f}',f'{-2.5*np.log10(ratio):.4f}'])
    save('niri-apertures.csv','stack x y radius_px counts sky_mad_sigma controls ratio_to_first published_ratio delta_mag',rows)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache',type=Path)
    args=parser.parse_args()
    acam()
    niri(args.cache)
