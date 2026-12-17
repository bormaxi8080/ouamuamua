"""Reprocess the NRS2 (long-wavelength) detector only. Run in a dedicated JWST 1.20.2 environment."""
import argparse
import csv
import hashlib
import os
from pathlib import Path
import subprocess

from astropy.io import fits

VISITS=(7,71,72,73,74)
BASE='https://stpubdata.s3.amazonaws.com/jwst/public/jw05094/'
OUT=Path(__file__).resolve().parents[1]/'data/reduction'


def inputs():
    for visit in VISITS:
        prefix=f'jw05094{visit:03d}001'
        for dither in range(1,5):
            name=f'{prefix}_02101_{dither:05d}_nrs2_uncal.fits'
            yield visit,dither,name,BASE+prefix+'/'+name


def checksum(f):
    with open(f,'rb') as handle:
        return hashlib.file_digest(handle,'sha256').hexdigest()


def verify(download):
    with (OUT/'detector.csv').open() as f:
        hashes={r['file']:r['sha256'] for r in csv.DictReader(f)}
    for _,_,name,url in inputs():
        if not Path(name).exists() and download:
            subprocess.run(['curl','--fail','--silent','--show-error','--output',name,url],check=True)
        if checksum(name)!=hashes[name]:
            raise ValueError(name)


def reduce(stage,dark,visits,exposures=inputs,product_prefix='replay'):
    import jwst
    from jwst import datamodels
    from jwst.pipeline import Detector1Pipeline, Spec2Pipeline, Spec3Pipeline
    from jwst.associations.asn_from_list import asn_from_list
    if jwst.__version__!='1.20.2' or os.environ.get('CRDS_CONTEXT')!='jwst_1464.pmap':
        raise ValueError('Use jwst==1.20.2 and CRDS_CONTEXT=jwst_1464.pmap')
    for visit in visits:
        frames=[]
        for number,_,name,url in exposures():
            if number!=visit:
                continue
            rate=name.replace('_uncal','_rate')
            cal=name.replace('_uncal','_cal')
            frames.append(cal)
            if stage in ('all','rate') and not Path(rate).exists():
                selected=dark(name) if callable(dark) else dark
                steps={'dark_current':{'override_dark':str(selected)}} if selected else {}
                with fits.open(name) as hd:
                    if 'baseline' in hd['CHEBY'].columns.names:
                        hd['CHEBY'].columns.change_name('baseline','constraint_scenario')
                    with datamodels.RampModel(hd) as m:
                        m.meta.filename=name
                        Detector1Pipeline.call(m,steps=steps,save_results=True)
                if not Path(rate).exists(): raise FileNotFoundError(rate)
            if stage in ('all','cal') and not Path(cal).exists():
                Spec2Pipeline.call(rate,steps={'cube_build':{'skip':True},'extract_1d':{'skip':True}},
                                   save_results=True)
                if not Path(cal).exists(): raise FileNotFoundError(cal)
        if stage in ('all','cube'):
            product=f'{product_prefix}{visit:03d}'
            asn=asn_from_list(frames,product_name=product)
            cfg=Path(product+'_asn.json')
            cfg.write_text(asn.dump(format='json')[1])
            Spec3Pipeline.call(str(cfg),steps={'extract_1d':{'skip':True}},save_results=True)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder',type=Path)
    p.add_argument('--download',action='store_true')
    p.add_argument('--stage',choices=['rate','cal','cube','all'],default='all')
    p.add_argument('--dark',type=Path,help='Optional subset of the CRDS dark retaining groups 1–11')
    p.add_argument('--visits',type=int,choices=VISITS,nargs='+',default=VISITS)
    args=p.parse_args()
    dark=args.dark.resolve() if args.dark else None
    os.chdir(args.folder)
    verify(args.download)
    reduce(args.stage,dark,args.visits)
