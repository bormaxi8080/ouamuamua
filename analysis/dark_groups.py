"""Read only the first 11 of 200 NIRSpec dark groups. Verify the original byte ranges."""
import argparse
import csv
import hashlib
import math
from pathlib import Path
from urllib.request import Request, urlopen
from astropy.io import fits

from reduce_nrs2 import OUT

URL='https://jwst-crds.stsci.edu/unchecked_get/references/jwst/jwst_nirspec_dark_0502.fits'
SIZE=6778028160
STEP=6*1024**2


def build(cache, output, detector=2):
    cache.mkdir(exist_ok=True,parents=True)
    manifest=OUT/'dark.csv' if detector==2 else OUT.parent/'calibration/dark1.csv'
    source=URL if detector==2 else URL.replace('0502','0500')
    with manifest.open() as stream:
        hashes={int(r['first']):(int(r['last']),r['sha256']) for r in csv.DictReader(stream)}

    def block(start,end):
        last,digest=hashes[start]
        if end-1!=last: raise ValueError('Unexpected extension boundary')
        f=cache/str(start)
        if not f.exists():
            request=Request(source,headers={'Range':f'bytes={start}-{last}'})
            with urlopen(request,timeout=180) as response:
                if response.status!=206: raise ValueError('Server did not return a byte range')
                b=response.read()
            if hashlib.sha256(b).hexdigest()!=digest: raise ValueError(start)
            f.write_bytes(b)
        b=f.read_bytes()
        if len(b)!=end-start or hashlib.sha256(b).hexdigest()!=digest: raise ValueError(start)
        return b

    hdus=[]
    pos=0
    while pos<SIZE:
        header=fits.Header.fromstring(block(pos,pos+8640))
        pos+=len(header.tostring())
        shape=[header['NAXIS'+str(j+1)] for j in range(header['NAXIS'])]
        length=(math.prod(shape)*abs(header['BITPIX'])//8 if shape else 0)+header.get('PCOUNT',0)
        end=pos+(length+2879)//2880*2880
        if header.get('NAXIS3')==200:
            assert header['EXTNAME'] in ('SCI','ERR')
            header['NAXIS3']=11
            length=length*11//200
        if 'NGROUPS' in header:
            header['NGROUPS']=11
        data=header.tostring().encode()+b''.join(block(i,min(i+STEP,pos+length))
                                                 for i in range(pos,pos+length,STEP))
        hdus.append(fits.hdu.base._BaseHDU.fromstring(data+b'\0'*(-len(data)%2880)))
        pos=end
    assert pos==SIZE and [h.name for h in hdus]==['PRIMARY','SCI','DQ','ERR','DQ_DEF','DRK','UNC']
    fits.HDUList(hdus).writeto(output,checksum=True)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('cache',type=Path)
    p.add_argument('output',type=Path)
    p.add_argument('--detector',type=int,choices=[1,2],default=2)
    args=p.parse_args()
    build(args.cache,args.output,args.detector)
