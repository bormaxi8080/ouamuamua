"""Download just the NIRSpec FITS headers and SCI/ERR/DQ planes used in C03."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from hashlib import sha256
from pathlib import Path
from tempfile import NamedTemporaryFile
from time import sleep
from urllib.request import Request, urlopen

from astropy.io import fits
import numpy as np

from calibration_io import check, rows


def read_range(url, start, length):
    stop = start+length-1
    for attempt in range(3):
        try:
            req = Request(url, headers={'Range': f'bytes={start}-{stop}'})
            with urlopen(req, timeout=90) as f:
                if f.status != 206 or not f.headers['Content-Range'].startswith(f'bytes {start}-{stop}/'):
                    raise ValueError('Invalid byte range')
                data = f.read()
            if len(data) != length:
                raise ValueError('Truncated range')
            return data
        except OSError:
            if attempt == 2:
                raise
            sleep(2**attempt)


def records():
    return rows('repeat/inputs.csv') + rows('transfer/background.csv')


def fetch(folder, r):
    entries = [x for x in rows('transfer/ranges.csv') if x['file'] == r['file']]
    if len(entries) != 6:
        raise ValueError('Incomplete FITS manifest')
    for entry in entries:
        path = folder/(r['file']+'.'+entry['part'])
        if not path.exists():
            data = read_range(r['url'], int(entry['offset']), int(entry['length']))
            if sha256(data).hexdigest() != entry['sha256']:
                raise ValueError('Changed FITS fragment: '+str(path))
            path.write_bytes(data)
        check(path, entry['sha256'])


@contextmanager
def planes(folder, r, limits):
    """Reconstruct a sparse, temporary file, refusing access outside the recorded slices."""
    blocks = [x for x in rows('transfer/ranges.csv') if x['file'] == r['file']]
    full = folder/r['file']
    if full.exists() and r.get('sha256'):
        check(full, r['sha256'])
    with NamedTemporaryFile() as f:
        for block in blocks:
            start, n = int(block['offset']), int(block['length'])
            if full.exists():
                with full.open('rb') as raw:
                    raw.seek(start)
                    buf = raw.read(n)
            else:
                buf = (folder/(r['file']+'.'+block['part'])).read_bytes()
            if len(buf) != n or sha256(buf).hexdigest() != block['sha256']:
                raise ValueError('Changed slice in '+r['file'])
            f.seek(start)
            f.write(buf)
        f.truncate(int(blocks[0]['sparse_bytes']))
        f.flush()
        with fits.open(f.name) as hd:
            p = hd['SCI'].header
            w = p['CRVAL3']+(np.arange(p['NAXIS3'])+1-p['CRPIX3'])*p['CDELT3']
            idx = np.flatnonzero((w > limits[0]) & (w < limits[1]))
            assert len(idx) and np.all(np.diff(idx) == 1)
            for name in ('SCI', 'ERR', 'DQ'):
                info = hd[name].fileinfo()
                b, = [v for v in blocks if v['part'] == name]
                size = 4*p['NAXIS1']*p['NAXIS2']
                assert abs(hd[name].header['BITPIX']) == 32 and hd[name].shape == hd['SCI'].shape
                assert info['datLoc']+idx[0]*size == int(b['offset']) and len(idx)*size == int(b['length'])
            yield hd, w[idx], slice(idx[0], idx[-1]+1)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder', type=Path)
    folder = p.parse_args().folder
    folder.mkdir(exist_ok=True, parents=True)
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(lambda r: fetch(folder, r), records()))
