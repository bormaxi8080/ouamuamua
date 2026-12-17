"""Freeze the ESO FORS2 night log, verify both detectors and select polarimetric cycles."""
import argparse
import csv
import hashlib
import io
from pathlib import Path
import subprocess
from urllib.parse import quote
from astropy.io import fits
from calibration_io import ROOT, rows, save, sha

OUT = ROOT/'data/fors'
BASE = 'https://dataportal.eso.org/dataPortal/file/'
ADQL = ("select * from dbo.raw where instrument='FORS2' and mjd_obs>=58927.5 "
        "and mjd_obs<58928.5 order by mjd_obs,dp_id")
TAP = 'https://archive.eso.org/tap_obs/sync?REQUEST=doQuery&LANG=ADQL&FORMAT=csv&QUERY='+quote(ADQL)
FILTERS = {'v_HIGH':'V','R_SPECIAL':'R'}
BIASES = {'2020-03-19T12:52:30':'before','2020-03-20T10:06:58':'after'}
TARGETS = {'COMET C 2019 Q4 BORISOV':'2I','WD 1620-391':'WD','VELA1':'Vela'}
CLOCK = '200Kps/2ports/low_gain'


def store(name,fields,records):
    save(name+'.csv',fields,records,OUT)


def fetch(work):
    # Only retrieve archived identifiers in the published manifest.
    for r in rows('fors/manifest.csv'):
        name = r['file']
        url = TAP if name=='night.csv' else BASE+name
        if url!=r['url'] or Path(name).name!=name:
            raise ValueError(name)
        path = work/name
        if not path.exists():
            payload = subprocess.check_output(['curl','--max-time','180','--retry','3','-fsSL',url])
            if hashlib.sha256(payload).hexdigest()!=r['sha256']:
                raise ValueError('Archive response changed: '+name)
            path.write_bytes(payload)
        if sha(path)!=r['sha256']:
            raise ValueError('Cached file changed: '+name)


def unpack(work,name):
    raw = subprocess.check_output(['gzip','-dc',str(work/name)])
    return raw,hashlib.sha256(raw).hexdigest()


def read_frame(work,name,digest):
    raw,actual = unpack(work,name)
    if actual!=digest:
        raise ValueError('FITS content changed: '+name)
    with fits.open(io.BytesIO(raw)) as hdus:
        return hdus[0].data.copy()


def choose(r):
    if r['dp_type']=='BIAS' and r['det_chip1id']=='CCID20-14-5-3':
        return BIASES.get(r['tpl_start'],'')
    if r['dp_tech']!='POLARIMETRY' or r['filter_path'] not in FILTERS:
        return ''
    if r['prog_id']!='104.20TY.004' and r['dp_type']!='STD':
        return ''
    run = TARGETS[r['target']]+FILTERS[r['filter_path']]
    return {'2020-03-20T04:11:37':'short1','2020-03-20T04:18:08':'short2'}.get(r['tpl_start'],run)


def generate(work):
    log = work/'night.csv'
    with log.open() as stream:
        night = list(csv.DictReader(stream))
    assert len(night)==len({r['dp_id'] for r in night})==786
    assert all(58927.5<=float(r['mjd_obs'])<58928.5 for r in night)
    manifest = [['night.csv',log.stat().st_size,sha(log),'',TAP]]
    catalogue,pairs,bias = [],{},[]
    for r in night:
        name = r['dp_id']
        run = choose(r)
        catalogue.append([name,r['dp_cat'],r['dp_type'],r['dp_tech'],r['filter_path'],r['tpl_start'],
                          r['tpl_expno'],r['tpl_nexp'],r['det_chip1id'],run])
        if not run:
            continue
        assert name.startswith('FORS2.2020-03-') and Path(name).name==name
        assert r['access_url']==BASE+name
        raw,digest = unpack(work,name)
        payload = work/name
        manifest.append([name,payload.stat().st_size,sha(payload),digest,r['access_url']])
        h = fits.getheader(io.BytesIO(raw))
        chip = r['det_chip1id']
        assert h['ARCFILE']==name+'.fits' and h['ESO DET CHIP1 ID']==chip
        assert h['ESO DET READ CLOCK']==CLOCK
        assert (h['ESO DET WIN1 BINX'],h['ESO DET WIN1 BINY'])==(2,2)
        assert (h['NAXIS1'],h['NAXIS2'])==(2048,1034)
        assert h['ESO DET OUT1 CONAD']==1.25 and h['ESO DET OUT1 RON']>0
        n = int(r['tpl_expno'])
        if run in BIASES.values():
            assert h['EXTNAME']=='CHIP1' and h['EXPTIME']==0
            bias.append([run,n,name,h['DATE-OBS'],h['ESO DET OUT1 CONAD'],h['ESO DET OUT1 RON']])
            continue
        assert h['ESO INS WOLL NAME']=='WOLL_34' and h['ESO INS COLL NAME']=='COLL_SR'
        assert h['ESO INS FILT1 NAME']==r['filter_path']
        assert h['ESO INS RETA2 ROT']==(n-1)*22.5
        assert h['DATE-OBS']==r['date_obs']
        assert abs(float(r['exposure'])-h['EXPTIME'])<.003
        pairs.setdefault((run,n),{})[h['EXTNAME']]=(name,r,h)
    frames = []
    for (run,n),pair in pairs.items():
        first,r,h = pair['CHIP1']
        second,s,g = pair['CHIP2']
        assert r['det_chip1id']=='CCID20-14-5-3' and s['det_chip1id']=='CCID20-14-5-6'
        for k in ('DATE-OBS','ESO INS RETA2 ROT','ESO ADA POSANG','ESO INS FILT1 NAME'):
            assert h[k]==g[k]
        assert h['CRPIX2']<h['NAXIS2']<g['CRPIX2']
        frames.append([run,n,TARGETS[r['target']],FILTERS[r['filter_path']],r['prog_id'],h['DATE-OBS'],
                       h['EXPTIME'],h['ESO INS RETA2 ROT'],h['ESO ADA POSANG'],h['CRPIX1'],h['CRPIX2'],
                       g['CRPIX2'],h['RA'],h['DEC'],h['ESO INS PIXSCALE']*2,h['ESO DET OUT1 CONAD'],
                       h['ESO DET OUT1 RON'],first,second,int(not run.startswith('short'))])
    assert (len(manifest),len(bias),len(frames))==(113,40,36)
    OUT.mkdir(exist_ok=True)
    store('night','file category type tech filter start i expected chip run',catalogue)
    store('manifest','file bytes sha256 fits_sha256 url',manifest)
    store('bias','run i file utc gain ron',bias)
    store('frames','run i object band programme utc sec angle pa xref y1 y2 ra dec scale gain ron chip1 chip2 use',frames)


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('work',type=Path)
    parser.add_argument('--download',action='store_true')
    args = parser.parse_args()
    args.work.mkdir(exist_ok=True,parents=True)
    if args.download:
        fetch(args.work)
    generate(args.work)
