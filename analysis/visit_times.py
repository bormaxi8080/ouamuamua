"""Cross-check Table 2, visit and science starts for G395H on 2025-12-23."""
import argparse
import csv
import hashlib
import subprocess
from datetime import datetime
from pathlib import Path

from astropy.io import fits
from methane_weights import DATA, write


def clocks(folder):
    with (DATA/'audit/products.csv').open() as stream:
        products = [r for r in csv.DictReader(stream) if 'nirspec' in r['file']]
    for r, printed in zip(products, ['08:07','09:57','11:43','12:56','13:58'], strict=True):
        path = folder/r['file']
        if hashlib.sha256(path.read_bytes()).hexdigest()!=r['sha256']:
            raise ValueError(path)
        h = fits.getheader(path)
        start, first = [datetime.fromisoformat(h[k][:23]) for k in ('VSTSTART','DATE-BEG')]
        visit=int(h['OBSERVTN'])
        prefix=f'jw05094{visit:03d}001'
        nrs1=prefix+'_02101_00001_nrs1_uncal.fits'
        url=f'https://stpubdata.s3.amazonaws.com/jwst/public/jw05094/{prefix}/{nrs1}'
        header=folder/(nrs1+'.header')
        if not header.exists():
            subprocess.run(['curl','-fsS','--range','0-57599',url,'-o',str(header)],check=True)
        if header.stat().st_size!=57600: raise ValueError(header)
        with header.open('rb') as stream:
            other=fits.Header.fromfile(stream)['DATE-BEG']
        yield [visit, printed, start.time().isoformat('milliseconds'),
               first.time().isoformat('milliseconds'), (first-start).total_seconds(),
               h['DURATION'],h['EFFEXPTM'],other,hashlib.sha256(header.read_bytes()).hexdigest(),url]


if __name__=='__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder', type=Path)
    write('clocks.csv','visit table_utc visit_utc science_utc lag_s duration_sum_s effective_sum_s nrs1_start header_sha256 url',
          clocks(p.parse_args().folder))
