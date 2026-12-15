"""Check the archived NIRI products and ACAM headers against the fixed 2017 inventory."""
import argparse
import csv
import hashlib
import gzip
from io import BytesIO
from pathlib import Path
from urllib.request import Request, urlopen
from astropy.io import fits

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://www.canfar.net/storage/vault/file/ColOSSOS/Interstellar/'
NBYTES = 28800
# Ranges identify contiguous runs of exposures. They do not establish stack membership.
RUNS = [(98, 103, 'r'), (104, 109, 'g'), (110, 116, 'r'), (118, 127, 'i'),
        (128, 133, 'r'), (134, 145, 'z'), (146, 151, 'r')]


def product(cache, relative, only_header, download):
    url = BASE + relative
    file = cache / (relative.split('/')[-1] + ('.hdr' if only_header else ''))
    if not file.exists() and download:
        headers = {'Range': f'bytes=0-{NBYTES-1}'} if only_header else {}
        with urlopen(Request(url, headers=headers), timeout=60) as stream:
            blob = stream.read(NBYTES if only_header else 8_000_000)
        if only_header:
            if len(blob) != NBYTES or not blob.startswith(b'SIMPLE'):
                raise ValueError(url)
        else:
            with gzip.GzipFile(fileobj=BytesIO(blob)) as stream:
                content = stream.read(16_000_000)
            with fits.open(BytesIO(content)) as hdus:
                if hdus[0].data.ndim != 2:
                    raise ValueError(url)
        file.write_bytes(blob)
    blob = file.read_bytes()
    if only_header:
        if len(blob) != NBYTES or not any(blob[i:i+8] == b'END     ' for i in range(0, NBYTES, 80)):
            raise ValueError(file)
        header = fits.Header.fromstring(blob)
    else:
        header = fits.getheader(file)
    return url, hashlib.sha256(blob).hexdigest(), header


def inventory(cache, download):
    for i in range(1, 4):
        url, digest, h = product(cache, f'Gemini_North_NIRI/C2017U1_stack{i}.fits.gz', False, download)
        yield ['NIRI', i, h['OBJECT'], '', 'MJD_OBS', h['MJD_OBS'], h['EXPTIME'], 'file', digest, url]
    for run, (a, b, band) in enumerate(RUNS, 1):
        for i in range(a, b+1):
            url, digest, h = product(cache, f'WHT_ACAM/{band}band/r2615{i:03}_1OFC.fits', True, download)
            if h['FILTER'] != '+Sln'+band.upper():
                raise ValueError(url)
            yield ['ACAM', run, h['OBJECT'], h['FILTER'], 'MJD-OBS', h['MJD-OBS'], h['EXPTIME'],
                   'first_28800_bytes', digest, url]


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache', type=Path)
    parser.add_argument('--download', action='store_true', help='Fetch missing files from CANFAR')
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    rows = list(inventory(args.cache, args.download))
    with (ROOT/'data/photometry/manifest.csv').open('w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f, lineterminator='\n')
        writer.writerow(['instrument', 'sequence', 'object', 'filter_header', 'time_keyword',
                         'mjd_header', 'exptime_s', 'hash_scope', 'sha256', 'url'])
        writer.writerows(rows)
