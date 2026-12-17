"""Photon weights for the two FORS2 sequences on 2020-03-20."""
import argparse
import csv
from html import unescape
import re
from pathlib import Path
import numpy as np
from calibration_io import ROOT, rows, save as write, check

OUT = ROOT/'data/bands'


def save(name, fields, records):
    write(name+'.csv', fields, records, OUT)


def exposures(work):
    with (work/'obs.csv').open() as f:
        records = [r for r in csv.DictReader(f) if r['dp_cat']=='SCIENCE'
                   and r['prog_id']=='104.20TY.004' and r['dp_tech']=='POLARIMETRY']
    assert len(records)==32
    for band, name in [('V','v_HIGH'), ('R','R_SPECIAL')]:
        for i in range(1,9):
            pair = [r for r in records if r['filter_path']==name and int(r['tpl_expno'])==i]
            pair.sort(key=lambda r:r['det_chip1id'])
            assert [r['det_chip1id'] for r in pair]==['CCID20-14-5-3','CCID20-14-5-6']
            a,b = pair
            fields = 'date_obs exposure tel_airm_start tel_airm_end'.split()
            assert all(a[f]==b[f] for f in fields)
            yield [band,i,*(a[f] for f in fields),a['dp_id'],b['dp_id']]


def settings(work):
    for r,src in zip(rows('bands/exposures.csv'),rows('bands/headers.csv'),strict=True):
        text = unescape((work/src['file']).read_text())
        def value(key):
            hit = re.search('^'+re.escape(key)+r" *=\s*'?([^'\s]+)",text,re.M)
            if not hit:
                raise ValueError(key)
            return hit[1]
        assert value('ARCFILE')==r['chip3']+'.fits'
        assert value('EXTNAME')=='CHIP1' and value('HIERARCH ESO DET CHIP1 ID')=='CCID20-14-5-3'
        assert 0<float(value('CRPIX2'))<int(value('NAXIS2'))
        config = [value('HIERARCH ESO INS '+k) for k in
                  ('COLL NAME','WOLL NAME','FILT1 NAME','FILT1 ID','RETA2 ROT')]
        assert config[:2]==['COLL_SR','WOLL_34']
        assert config[2:4]=={'V':['v_HIGH','+114'],'R':['R_SPECIAL','+76']}[r['band']]
        assert float(config[4])==22.5*(int(r['i'])-1)
        yield [r['band'],r['i'],r['chip3'],value('CRPIX2'),*config]


def response(work):
    from pypdf import PdfReader
    from astropy.io import fits
    text = PdfReader(work/'patat.pdf').pages[14].extract_text()
    points = re.findall(r'(\d{4,5}) (0\.\d{3}) (?:0\.\d{3}|\(\*\))',text)
    ang,extinction = np.array(sorted(points,key=lambda p:int(p[0])),float).T
    assert len(ang)==77 and np.all(np.diff(ang)>0)
    text = ' '.join(re.sub('<.*?>',' ',(work/'qe').read_text(errors='replace'),
                           flags=re.S).replace('&nbsp;',' ').split())
    parts = re.findall(r'length \[nm\] ([\d ]+)PRNU .*?QE \[%\] ([.\d ]+)',text)
    assert len(parts)==4 and text.index('Belenos')<text.index('Thor')
    qe = [[np.fromstring(p[j]+q[j],sep=' ') for j in (0,1)] for p,q in [parts[:2],parts[2:]]]
    assert [len(x) for x,_ in qe]==[41,35]
    al = (work/'al').read_text().split('data: |')[1]
    wave,n,k = np.loadtxt(al.splitlines()).T
    sun = fits.getdata(work/'sun_reference_stis_002.fits')
    for band,f in zip(('V','R'),rows('validation/filters.csv')[:2],strict=True):
        a,t = np.loadtxt(work/f['file']).T
        nm = a/10
        for x in (ang/10,wave*1000,sun['WAVELENGTH']/10,qe[0][0],qe[1][0],nm):
            assert np.all(np.diff(x)>0) and x[0]<=nm[0] and nm[-1]<=x[-1]
        flux = np.interp(a,sun['WAVELENGTH'],sun['FLUX'])
        base = np.maximum(t,0)*a*flux*np.gradient(a)
        base[[0,-1]] *= .5
        base /= base.sum()
        legacy = [r for r in rows('validation/nodes.csv') if r['band']==band and r['filter']=='band']
        for power in range(6):
            target = sum(float(r['weight'])*float(r['um'])**power for r in legacy)
            np.testing.assert_allclose(base@(nm/1000)**power,target,rtol=1e-9)
        obs = [r for r in rows('bands/exposures.csv') if r['band']==band]
        x = np.array([(float(r['start'])+float(r['end']))/2 for r in obs])
        mag = np.interp(a,ang,extinction)
        air = np.average(10**(-.4*x[:,None]*mag),axis=0,weights=[float(r['sec']) for r in obs])
        z = np.interp(nm,wave*1000,n+1j*k)
        mirrors = abs((1-z)/(1+z))**4
        detectors = [np.interp(nm,wl,val)/100 for wl,val in qe]
        for row in zip(nm,base,mag,air,mirrors,*detectors,strict=True):
            yield [band,*row]


def weights(band):
    curves = [r for r in rows('bands/curves.csv') if r['band']==band]
    nm,w,air,al,b,t = np.array([[float(r[f]) for f in
                                 'nm base air al belenos thor'.split()] for r in curves]).T
    central = w@nm/w.sum()
    slope = (nm-central)/1000
    for key,factor in [('filter',1.),('air',air),('mirrors',al),('detector',t),
                       ('system',air*al*t),('belenos',air*al*b),
                       ('blue',air*al*t*(1-slope)),('red',air*al*t*(1+slope))]:
        raw = w*factor
        yield key,nm,raw/raw.sum()


def summaries():
    for band in ('V','R'):
        for key,nm,w in weights(band):
            mean = w@nm
            yield [band,key,mean,np.sqrt(w@(nm-mean)**2),100*w[nm<480].sum(),100*w[nm>750].sum()]


if __name__=='__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--work',type=Path,required=True)
    work = cli.parse_args().work
    for manifest in ('validation/filters.csv','bands/sources.csv','bands/headers.csv'):
        for f in rows(manifest):
            check(work/f['file'],f['sha256'])
    save('exposures','band i utc sec start end chip3 chip6',exposures(work))
    save('settings','band i dp_id crpix2 collimator wollaston filter id angle',settings(work))
    save('curves','band nm base mag air al belenos thor',response(work))
    save('weights','band model nm width below480 above750',summaries())
