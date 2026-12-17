"""Inspect public level-3 JWST cubes and Zenodo outputs. No PSG retrieval or notebook execution."""
import argparse
import csv
from hashlib import sha256
import io
from pathlib import Path
import re
from urllib.request import urlopen
import warnings
import zipfile

from astropy.io import fits
import numpy as np

OUT = Path(__file__).resolve().parents[1] / 'data/audit'
NIR = (7, 71, 72, 73, 74)
BACK = {6:12, 15:16}
# Centres read from C106 Fig. 2. The visits sample different sides of the band.
LINES = {6:[6.642,6.672,6.827,6.865], 15:[6.049,6.117,6.185,6.345,6.391,6.492]}


def save(name, headers, rows):
    with (OUT/name).open('w',newline='',encoding='utf8') as stream:
        w=csv.writer(stream,lineterminator='\n')
        w.writerow(headers.split())
        w.writerows(rows)


def inputs(folder, download):
    files={}
    with (OUT/'products.csv').open() as f:
        for r in csv.DictReader(f):
            path=folder/r['file']
            if download and not path.exists():
                with urlopen(r['url'], timeout=180) as reply:
                    raw=reply.read()
                if sha256(raw).hexdigest()!=r['sha256']:
                    raise ValueError('Archive reprocessed? '+path.name)
                path.write_bytes(raw)
            if sha256(path.read_bytes()).hexdigest()!=r['sha256']:
                raise ValueError('Checksum mismatch: '+path.name)
            key=0 if path.suffix=='.zip' else int(path.name.split('_')[0][-3:])
            files[key]=path
    return files


def zenodo(path):
    rows=[]
    with zipfile.ZipFile(path) as z:
        def member(suffix):
            name,=[k for k in z.namelist() if k.startswith('data/') and k.endswith(suffix)]
            return z.read(name).decode()
        for gas in ['CH4','CH3D']:
            spec=member('.'+gas+'-residuals.masked.txt')
            model=member('.'+gas+'-model.txt')
            def get(tag):
                return re.search('<'+tag+'>(.*)',model)[1].strip().split(',')[-1]
            start,end=[re.search('#Obs. '+w+' (.*)',spec)[1].strip().replace(' ','T') for w in ('Start','End')]
            assert get('GENERATOR-BEAM-UNIT')=='arcsec' and get('ATMOSPHERE-UNIT')=='pct'
            assert get('ATMOSPHERE-TYPE')=='GSFC['+gas+']' and '#Aperture radius (arcsec) 0.75' in spec
            rows.append([gas,start,end,get('GENERATOR-BEAM'),get('ATMOSPHERE-PRESSURE'),
                         get('RETRIEVAL-VALUES'),get('RETRIEVAL-SIGMAS')])
        save('zenodo.csv','carrier start end diameter_arcsec ref_s scale_pct scale_sigma_pct',rows)
        return np.loadtxt(io.StringIO(member('-CO-G395H.txt')))


def cube(file):
    with fits.open(file) as h:
        hdr=h['SCI'].header
        assert hdr['CTYPE3']=='WAVE' and hdr['CUNIT3']=='um' and hdr['BUNIT']=='MJy/sr'
        a=h['SCI'].data.astype('float64')
        a[(h['DQ'].data&1)!=0]=np.nan
        wave=hdr['CRVAL3']+(np.arange(len(a))+1-hdr['CRPIX3'])*hdr['CDELT3']
        info=[h[0].header[k] for k in ('DATE-BEG','DATE-END','CAL_VER','CRDS_CTX','TARGPROP')]
        return a,wave,abs(hdr['CDELT1'])*3600,hdr['PIXAR_SR']*1e9,info


def centre(a):
    with warnings.catch_warnings():
        warnings.simplefilter('ignore', RuntimeWarning)
        image=np.nanmedian(a[::7],axis=0)
    image[np.isfinite(a[::7]).mean(axis=0)<.62]=np.nan
    y,x=np.unravel_index(np.nanargmax(image),image.shape)
    return x,y


def extract(a,radius,lo,hi):
    aperture=(radius>=lo)&(radius<hi)
    pixels=a[:,aperture]
    count=np.isfinite(pixels).sum(axis=1)
    mean=np.divide(np.nansum(pixels,axis=1),count,out=np.full(len(a),np.nan),where=count>0)
    return mean,count/aperture.sum(),int(aperture.sum())


def water(wave,brightness,coverage,scale,n,lo,hi,cube_id):
    # Signed, local continuum subtraction. Include negative residuals.
    for peak in LINES[cube_id]:
        dx=wave-peak
        core=np.abs(dx)<=.004
        wings=(np.abs(dx)>=.006)&(np.abs(dx)<=.010)
        if np.min(coverage[core|wings])<.85 or core.sum()<9:
            raise ValueError('Insufficient coverage')
        baseline=np.polyfit(dx[wings],brightness[wings],1)
        line=brightness[core]-np.polyval(baseline,dx[core])
        yield [cube_id,lo,hi,n,peak,round(min(coverage[core|wings]),4),
               round(line.sum()*(wave[1]-wave[0])*1000,6),round(baseline[-1],6),
               round(line.max()*scale*n,6),round(wave[core][line.argmax()],6)]


def main(files):
    authors=zenodo(files[0])
    log,signals=[],[]
    co=[]
    samples=[]
    for visit in (*NIR,6,15):
        a,wave,step,scale,info=cube(files[visit])
        if visit in BACK:
            bg,bw,_,_,bi=cube(files[BACK[visit]])
            assert np.array_equal(wave,bw) and 'background' in bi[-1].lower()
            log.append([BACK[visit],*bi,'','',len(wave),round(step,3)])
            a-=np.nanmedian(bg,axis=(1,2))[:,None,None]
        x,y=centre(a)
        log.append([visit,*info,x,y,len(wave),round(step,3)])
        yy,xx=np.indices(a.shape[1:])
        radius=np.hypot(xx-x,yy-y)*round(step,5)
        if visit in NIR:
            inner,cov,n=extract(a,radius,0,.75)
            outer,f,_=extract(a,radius,1.6,1.8)
            ix=np.searchsorted(wave,authors[:,0]-.0001)
            assert np.allclose(wave[ix],authors[:,0],atol=.00001) and min(cov[ix])>.95
            co.append(inner[ix]*scale*n)
            for j in np.where(((wave>=4.17)&(wave<=4.37))|((wave>=4.45)&(wave<=5.10)))[0]:
                if np.isfinite(outer[j]) and f[j]>=.5:
                    samples.append([visit,round(wave[j],7),round(f[j],4),round(outer[j],6)])
        else:
            for lo,hi in [(0,.5),(.5,1),(1,1.5)]:
                mean,cov,n=extract(a,radius,lo,hi)
                signals.extend(water(wave,mean,cov,scale,n,lo,hi,visit))
    save('log.csv','visit start end pipeline crds target x y channels pixel_arcsec',log)
    save('miri.csv','visit r0 r1 pixels centre_um min_coverage line_MJy_sr_nm continuum_MJy_sr peak_mJy peak_um',signals)
    save('annulus.csv','visit wavelength_um coverage MJy_sr',samples)
    save('co.csv','wavelength_um author_mJy median_mJy o007 o071 o072 o073 o074',
         (['%.7f'%v for v in row] for row in zip(authors[:,0],authors[:,1]*1000,np.median(co,axis=0),*co)))


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('folder',type=Path)
    cli.add_argument('--download',action='store_true')
    args=cli.parse_args()
    args.folder.mkdir(parents=True,exist_ok=True)
    main(inputs(args.folder,args.download))
