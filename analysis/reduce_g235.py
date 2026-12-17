"""Repeat JWST G235H calibration from all eight observation 005 ramps."""
import argparse
import hashlib
import os
from pathlib import Path
import subprocess

from astropy.io import fits
from calibration_io import check,rows
from reduce_nrs2 import reduce


def exposures():
    for row in rows('calibration/ramps.csv'):
        yield 5,int(row['file'].split('_')[2]),row['file'],row['url']


def dark(name):
    return Path('dark'+name.split('_nrs')[1][0]+'.fits').resolve()


def verify_cache(path):
    # Dark files use separate range manifests. Other CRDS hashes refer to whole files.
    for ref in rows('calibration/references.csv'):
        if '_dark_' in ref['file']:continue
        source=path/ref['file']
        with source.open('rb') as stream:
            digest=hashlib.file_digest(stream,'sha1').hexdigest()
        if source.stat().st_size!=int(ref['bytes']) or digest!=ref['sha1']:
            raise ValueError('CRDS mismatch: '+str(source))


def run(folder,stage,download):
    os.chdir(folder)
    manifest={r['file']:r['sha256'] for r in rows('calibration/ramps.csv')}
    for _,_,name,url in exposures():
        if download and not Path(name).exists():
            subprocess.run(['curl','-fsS',url,'-o',name],check=True)
        check(Path(name),manifest[name])
        h=fits.getheader(name)
        assert (h['NGROUPS'],h['GRATING'],h['FILTER'])==(10,'G235H','F170LP')
        if stage in ('rate','all'):
            ref=fits.getheader(dark(name))
            assert ref['DETECTOR']==h['DETECTOR'] and ref['NGROUPS']==11
    reduce(stage,dark,[5],exposures,'water')


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder',type=Path)
    p.add_argument('--verify-cache',type=Path,help='Optional preflight of a populated NIRSpec CRDS directory')
    p.add_argument('--download',action='store_true')
    p.add_argument('--stage',choices=['all','rate','cal','cube'],default='all')
    args=p.parse_args()
    if args.verify_cache:verify_cache(args.verify_cache)
    run(args.folder,args.stage,args.download)
