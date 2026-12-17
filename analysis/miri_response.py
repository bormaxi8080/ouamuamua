"""Fit independent MRS 1B calibration features from the SMP LMC 058 commissioning spectra."""
import argparse
from pathlib import Path

from astropy.io import fits
import numpy as np
from scipy.optimize import least_squares

from calibration_io import ROOT,rows,sha,check,save as write_table

OUT=ROOT/'data/miri'
# Observed (not lab) wavelengths and FWHM from Jones et al. 2023, table 1.
FEATURES=[('H15-7',5.71681,83.412),('H9-6',5.91359,92.157),('H14-7',5.96218,88.577),
          ('KIV',5.98787,79.335),('H13-7',6.29761,79.420)]
C=299792.458


def save(name,cols,data):
    OUT.mkdir(exist_ok=True)
    write_table(name,cols,data,OUT)


def extract(folder):
    known={r['file']:r['sha256'] for r in rows('miri/nebula.csv')} if (OUT/'nebula.csv').exists() else {}
    inputs=[]
    samples=[]
    for visit in (1,2,3):
        obs=f'o{visit:03d}'
        name=f'jw01049-{obs}_t001_miri_ch1-medium_x1d.fits'
        url='https://stpubdata.s3.amazonaws.com/jwst/public/jw01049/L3/t/'+obs+'/'+name
        path=folder/name
        if known:check(path,known[name])
        with fits.open(path) as h:
            hdr=h[0].header
            assert hdr['TARGPROP']=='SMP-LMC-058'
            inputs.append([name,sha(path),url,hdr['DATE-BEG'],hdr['CAL_VER'],hdr['CRDS_CTX']])
            data=h['EXTRACT1D']
            assert data.header['TUNIT1']=='um' and data.header['TUNIT2']=='Jy'
            t=data.data
            x=t['WAVELENGTH']
            y=t['FLUX']*1000
            e=t['FLUX_ERROR']*1000
            valid=np.isfinite(y+e)&(e>0)&((t['DQ']&1)==0)
            for line,lam,v in FEATURES:
                ids=np.flatnonzero((abs(x-lam)<=.009)&valid)
                samples.extend([visit,line,lam,v,x[i],y[i],e[i]] for i in ids)
    save('nebula.csv','file sha256 url start version context',inputs)
    save('features.csv','visit line reference_um reference_kms um flux_mJy err_mJy',samples)


def fits_by_line():
    samples=rows('miri/features.csv')
    for visit in (1,2,3):
        for line,lam,v in FEATURES:
            selected=[r for r in samples if int(r['visit'])==visit and r['line']==line]
            wave,y,err=np.array([[float(r[k]) for k in ('um','flux_mJy','err_mJy')] for r in selected]).T
            for radius,degree,weights in [(7,1,0),(5,1,0),(9,2,0),(7,1,1)]:
                keep=abs(wave-lam)*1000<=radius
                x=(wave[keep]-lam)*1000
                a=y[keep]
                e=err[keep] if weights else np.ones_like(a)
                baseline=np.polynomial.legendre.legvander(x/radius,degree)
                def solve(params):
                    centre,width=params
                    kernel=np.exp(-4*np.log(2)*((x-centre)/width)**2)
                    design=np.column_stack([kernel,baseline])
                    coef=np.linalg.lstsq(design/e[:,None],a/e,rcond=None)[0]
                    return (design@coef-a)/e,coef[0]
                opt=least_squares(lambda p:solve(p)[0],[0,1.8],bounds=([-1.6,.65],[1.6,4]))
                assert opt.success and len(a)>degree+4
                delta,width=opt.x
                res,amp=solve(opt.x)
                rms=np.sqrt(np.mean((res*e)**2))
                peak=lam+.001*delta
                flag=int(bool(opt.active_mask.any()) or amp<=0 or amp<3*rms)
                yield [visit,line,radius,degree,weights,len(a),lam,v,delta,width,C*.001*width/peak,
                       amp,rms,flag]


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--work',type=Path)
    folder=p.parse_args().work
    if folder:extract(folder)
    save('widths.csv','visit line radius_nm degree weighted n reference_um reference_kms delta_nm width_nm kms peak_mJy rms_mJy flag',fits_by_line())
