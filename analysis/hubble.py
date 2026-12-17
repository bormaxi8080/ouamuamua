"""Resolve HST frame times and measure background in public WFC3/UVIS2 strips."""
import argparse
from io import BytesIO
from pathlib import Path

import numpy as np
from astropy.io import fits
from archive_inputs import Inputs, OUT, ROOT, read, save

PUBLIC = 'https://stpubdata.s3.amazonaws.com/hst/public/'
NX, NY = 4096, 2051
PLANE = ((NX*NY*4+2879)//2880)*2880


def controls(image, dq):
    # Fixed grid about the commanded pointing. No source selection from pixels.
    y, x = np.mgrid[14:255:15, 16:395:16]
    x, y = x.ravel(), y.ravel()
    outside = (x-200)**2+(y-134)**2 > 60**2
    x, y = x[outside], y[outside]
    v, u = np.mgrid[-11:12, -11:12]
    dist = u*u+v*v
    pixels = image[y[:, None, None]+v, x[:, None, None]+u]
    bad = (dq[y[:, None, None]+v, x[:, None, None]+u] != 0) | ~np.isfinite(pixels)
    sky = (dist >= 7**2) & (dist <= 11**2)
    usable = bad[:, sky].mean(axis=1) < .2
    background = np.nanmedian(np.where(bad[:, sky], np.nan, pixels[:, sky]), axis=1)
    for radius in (2, 3, 5):
        core = dist <= radius**2
        ok = usable & ~bad[:, core].any(axis=1)
        counts = pixels[ok][:, core].sum(axis=1, dtype=float)-background[ok]*core.sum()
        if len(counts) < 12:
            raise ValueError('insufficient blank controls')
        p50 = np.median(counts)
        sigma = 1.4826*np.median(abs(counts-p50))
        yield dict(radius_px=radius, attempted=len(x), used=len(counts),
                   median_e=round(p50, 3), sky_sigma_e=round(sigma, 3))


def measure(cache):
    table = read(OUT/'hst-archive.csv')
    angles = {r['source_row']: float(r['jd_ut'])-2400000.5
              for r in read(ROOT/'data/astrometry/residuals.csv') if r['mpc']=='250' and r['accept']=='1'}
    catalog, background, matched = [], [], []
    for item in table:
        ident = item['observation_id']
        name = item['artifact_id']
        url = f'{PUBLIC}{ident[:4]}/{ident}/{name}'
        buf = BytesIO(cache.use(name+'.head', url, 0, 46080).read_bytes())
        h = fits.Header.fromfile(buf)
        sci = fits.Header.fromfile(buf)
        if (h['ROOTNAME'].lower()!=ident or h['MTFLAG']!='T' or h['FILTER']!='F350LP'
                or h['EXPTIME']!=380 or sci['CCDCHIP']!=2 or sci['BUNIT']!='ELECTRONS'
                or (sci['NAXIS1'], sci['NAXIS2'])!=(NX, NY) or buf.tell()!=43200):
            raise ValueError(name)
        t0, t1 = float(item['start_time_mjd']), float(item['end_time_mjd'])
        if max(abs(t0-h['EXPSTART']), abs(t1-h['EXPEND']))*86400 > .05:
            raise ValueError('header time disagrees with ESA')
        mid = (t0+t1)/2
        nearest = [key for key, t in angles.items() if abs(mid-t)*86400 < .5]
        if len(nearest)>1:
            raise ValueError('ambiguous match')
        matched.extend(nearest)
        # UVIS2, EXTVER=1. The ERR and DQ extension headers each occupy 5760 bytes.
        row = round(1025+h['POSTARG2']/.0396)-134
        x = round(2047+h['POSTARG1']/.0396)
        def plane(ext, offset, dtype):
            width = NX*np.dtype(dtype).itemsize
            path = cache.use(name+'.'+ext, url, offset+row*width, 269*width)
            return np.fromfile(path, dtype).reshape(269, NX)[:, x-200:x+201]
        image = plane('sci', buf.tell(), '>f4')
        dq = plane('dq', buf.tell()+2*PLANE+11520, '>i2')
        if not (0 < (dq!=0).mean() < .5 and 0 < np.nanmedian(image) < 1000):
            raise ValueError('check FITS layout '+name)
        for control in controls(image, dq):
            background.append(dict(id=ident, **control))
        catalog.append(dict(id=ident, proposal=item['proposal_id'], visit=item['set_id'],
                            start_mjd=t0, mid_mjd=f'{mid:.10f}', end_mjd=t1,
                            exptime_s=h['EXPTIME'], filter=h['FILTER'], moving=h['MTFLAG'],
                            postarg1=h['POSTARG1'], postarg2=h['POSTARG2'], first_y=row, centre_x=x,
                            flagged_pct=round(100*(dq!=0).mean(), 3),
                            source_row=nearest[0] if nearest else '',
                            position_minus_mid_s=round((angles[nearest[0]]-mid)*86400, 5) if nearest else '',
                            status='matched' if nearest else 'no-position',
                            mast='https://mast.stsci.edu/api/v0.1/Download/file?uri='+item['artifact_uuid']))
    if len(set(matched))!=len(matched) or set(matched)!=angles.keys():
        raise ValueError('HST matches must be one-to-one')
    save('hst.csv', catalog)
    save('hst-sky.csv', background)
    cache.finish('hst')


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('directory', type=Path)
    measure(Inputs(cli.parse_args().directory))
