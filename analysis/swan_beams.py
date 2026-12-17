"""Extract ray footprints from L1 and keep the L2 pixel transfer separate from stellar fluxes."""
import argparse
from pathlib import Path

from astropy.io import fits
import numpy as np

from calibration_io import rows, check
from swan_archive import TARGETS, save
from swan_pointing import project
from swan_repeat import vec


def offsets(rays, lon, lat):
    # Orthonormal frame at the star. This handles the longitude wrap at 10 Lac.
    a,b = np.deg2rad([lon,lat])
    x,y,z = np.array([[np.cos(a)*np.cos(b),np.sin(a)*np.cos(b),np.sin(b)],
                           [-np.sin(a),np.cos(a),0],
                           [-np.cos(a)*np.sin(b),-np.sin(a)*np.sin(b),np.cos(b)]])@rays.T
    return np.rad2deg(np.array([np.arctan2(y,x),np.arcsin(z),np.arccos(x)])).T


def extract(work):
    products = {r['file']:r for k in ('systematics/sky_files','validation/star_files')
                for r in rows(k+'.csv') if r['file'].startswith(('fsky','swan_'))}
    sample = [r for r in rows('validation/starlight.csv') if r['star'] in TARGETS]
    beams, units, pixels = [], [], []
    for name in sorted(k for k in products if k.startswith('fsky')):
        meta = products[name]
        path = check(work/name,meta['sha256'])
        start = fits.getheader(path)['DATE_OBS']
        date = start[:10]
        other = 'swan_bckgn_sm_20'+name[4:10]+'_0001.fts'
        for side in [1,-1]:
            # As in star_trials, exclude the solar avoidance zone but no fictitious comet.
            def unused(t):
                return t*0+720,t*0,t*0,t*0+1
            c,L,mask,_,_,_,lon,lat,h = project(work,dict(meta,start=start),side,unused,
                                                ecliptic=True,map_digest=products[other]['sha256'])
            gain = np.nanmedian(np.where(mask,L/np.maximum(c,.01),np.nan),axis=0)
            assert np.isfinite(gain).all()
            centre = np.median(gain)
            for i,g in enumerate(gain):
                pixels.append([date,side,i,mask[:,i].sum(),g,g/centre])
            k = 1 if side==1 else 2
            volts = fits.getdata(path,7+8*(k-1)).view('>f4').astype(float)
            hv = np.median(volts[np.isfinite(volts)&(volts>1900)])
            units.append([date,side,name,len(c),h[f'DHTSU{k}'],hv,h['ABSCAL'],h['SUCAL'],
                          h['ABSCAL']*(1 if side==1 else h['SUCAL']),centre])
            rays = vec(lon.ravel(),lat.ravel())
            for ref in sample:
                if (ref['date'],ref['side'])!=(date,str(side)):
                    continue
                l,b = float(ref['lon']),float(ref['lat'])
                idx = np.flatnonzero(((rays@vec(l,b)[0])>=np.cos(np.deg2rad(4))) & (c.ravel()>0))
                coords = offsets(rays[idx],l,b)
                core,sky = coords[:,2]<=2,coords[:,2]>=2.5
                assert (core.sum(),sky.sum())==(int(ref['core']),int(ref['sky']))
                raw = c.ravel()[idx]
                flux = 2*np.pi*(1-np.cos(np.pi/90))*(raw[core].mean()-np.median(raw[sky]))
                np.testing.assert_allclose(flux,float(ref['counts_sr']),rtol=1e-8)
                for j,(dx,dy,r),value in zip(idx,coords,raw,strict=True):
                    beams.append([date,side,ref['star'],j//25,j%25,dx,dy,r,value])
    assert len(units)==90 and len(sample)==178
    save('units','date side file packets code hv abscal sucal nominal median',units)
    save('pixels','date side pixel n gain relative',pixels)
    save('beams','date side star packet pixel east north r cps',beams)


if __name__=='__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--work',required=True,type=Path)
    extract(cli.parse_args().work)
