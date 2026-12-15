"""Astrometric registration and aperture photometry of calibrated tracking-mode GMOS frames."""
from pathlib import Path
import numpy as np
import csv
from astropy.io import fits
from astropy.wcs import WCS
from scipy.ndimage import gaussian_filter
from scipy.signal import fftconvolve

D=Path(__file__).resolve().parents[1]/'data/gmos'


def records(name):
    with (D/name).open() as f:
        return list(csv.DictReader(f))


def pixels(w, ra, dec):
    return np.column_stack(w.all_world2pix(ra,dec,0))


def predict(h, w):
    cat=records('gaia.csv')
    dec=np.array([float(r['dec']) for r in cat])
    ra=np.array([float(r['ra']) for r in cat])
    # Gaia DR3 epoch J2016.0, propagate to October 2017.
    ra+=1.824*np.array([float(r['pmra'] or 0) for r in cat])/3.6e6/np.cos(np.deg2rad(dec))
    dec+=1.824*np.array([float(r['pmdec'] or 0) for r in cat])/3.6e6
    stars=pixels(w,ra,dec)
    track=records('track.csv')
    hour,minute,seconds=map(float,h['UTSTART'].split(':'))
    minute+=hour*60+seconds/60+h['EXPTIME']/120-345
    assert 0<=minute<len(track)-1
    coords=[np.interp(minute,np.arange(len(track)),[float(r[k]) for r in track]) for k in ['ra','dec']]
    return stars,pixels(w,*[np.array([c]) for c in coords])[0]


def match(image,stars):
    # Find the peak of the cross-correlation with an 83-pixel star trail.
    yy,xx=np.mgrid[-18:19,-50:51]
    kernel=np.exp(-.5*((yy+.09*xx)/2.2)**2)*(abs(xx)<42)
    offsets=[]
    for x,y in np.rint(stars).astype(int):
        if not (150<x<image.shape[1]-150 and 130<y<image.shape[0]-130):
            continue
        patch=image[y-125:y+126,x-145:x+146]
        sky=np.nanmedian(patch)
        a=np.clip(np.nan_to_num(patch-sky),-500,2500)
        conv=fftconvolve(a,kernel[::-1,::-1],mode='same')
        cy,cx=np.unravel_index(np.argmax(conv),conv.shape)
        offsets.append([x,y,cx-145,cy-125,conv[cy,cx]/kernel.sum()])
    return np.array(offsets)

def register(m):
    # Local mode of the offset distribution rejects chip edges and chance alignments.
    d=m[:,2:4]
    neighbour=np.linalg.norm(d[:,None]-d[None,:],axis=2)<6
    keep=(np.abs(d)<110).all(axis=1)&(m[:,4]>100)
    sizes=neighbour@keep.astype(int)
    cluster=neighbour[np.argmax(sizes)]&keep
    if cluster.sum()<5:
        raise ValueError("Insufficient reference trails")
    return np.median(d[cluster],axis=0),int(cluster.sum())


def aperture(image,x,y,radius=6):
    cut=image[y-20:y+21,x-20:x+21].astype(float)
    dy,dx=np.mgrid[-20:21,-20:21]
    rad=np.hypot(dx,dy)
    sky=np.median(cut[(rad>=11)&(rad<18)])
    return (cut-sky)[rad<=radius].sum(),cut-sky


def extract(directory,download=False):
    import hashlib
    from urllib.request import urlopen
    profiles=[]
    results=[]
    comparisons=[]
    stacks=[]
    yy,xx=np.mgrid[-20:21,-20:21]
    rad=np.hypot(xx,yy)
    for row in records('inputs.csv'):
        p=directory/row['filename']
        if not p.exists() and download:
            directory.mkdir(parents=True,exist_ok=True)
            with urlopen(row['url'],timeout=150) as source:
                payload=source.read(30000000)
            if hashlib.sha256(payload).hexdigest()!=row['sha256']:
                raise ValueError('Unexpected CANFAR download')
            p.write_bytes(payload)
        if hashlib.sha256(p.read_bytes()).hexdigest()!=row['sha256']:
            raise ValueError(p)
        with fits.open(p) as f:
            h=f[0].header
            if h['RATRACK']==0:
                # Sidereal reference frames bracket the non-sidereal series.
                from scipy.ndimage import maximum_filter
                im=f[1].data
                field=im[150:-150,200:-200].astype(float)
                sky=np.nanmedian(field)
                smooth=gaussian_filter(np.nan_to_num(field-sky),1.6)
                peaks=(maximum_filter(smooth,31)==smooth)&(smooth>1500)&(smooth<15000)
                stars=[]
                for y,x in zip(*np.where(peaks)):
                    flux,cut=aperture(im,x+200,y+150)
                    if not np.isfinite(cut).all() or flux<=0 or cut.max()>35000:
                        continue
                    if not (.02<cut.max()/flux<.11 and cut[rad>9].max()<cut.max()*.15):
                        continue
                    stars.append([np.median(cut[(rad>=j)&(rad<j+1)])/flux for j in range(16)])
                if not stars:
                    raise ValueError(p)
                comparisons.append([p.name,h['FILTER2'],len(stars)]+[f'{v:.8f}' for v in np.median(stars,axis=0)])
                continue
            assert h['DATE-OBS']=='2017-10-29' and h['EXPTIME']==300 and h['RATRACK']!=0
            im=f[1].data
            stars,target=predict(h,WCS(f[1].header))
            shift,count=register(match(im,stars))
            x0,y0=np.rint(target+shift).astype(int)
            crop=gaussian_filter(im[y0-18:y0+19,x0-18:x0+19],2)
            cy,cx=np.unravel_index(crop[9:28,9:28].argmax(),(19,19))
            x,y=x0+cx-9,y0+cy-9
            if np.hypot(x-x0,y-y0)>9:
                raise ValueError("Ambiguous peak")
            flux,cut=aperture(im,x,y)
            blank=[aperture(im,x+i,y+j)[0] for i in range(-144,145,24)
                   for j in range(-144,145,24) if np.hypot(i,j)>=48]
            error=1.4826*np.median(np.abs(blank-np.median(blank)))
            if flux<=0 or not np.isfinite(cut).all():
                raise ValueError("Invalid aperture")
            results.append([p.name,h['FILTER2'],h['UTSTART'],count,x0,y0,x,y,
                            f'{flux:.1f}',f'{error:.1f}',f'{flux/error:.2f}'])
            print(*results[-1])
            stacks.append(cut/flux)
            profiles.append([p.name]+[f'{np.median(cut[(rad>=j)&(rad<j+1)])/flux:.8f}' for j in range(16)])
    def save(file, rows):
        with (D/file).open('w',newline='') as stream:
            csv.writer(stream,lineterminator='\n').writerows(rows)
    save('apertures.csv',[['filename','filter','ut_start','matched','pred_x','pred_y','x','y',
                           'counts','sky_error','counts_over_sky'],*results])
    save('psf.csv',[['filename','filter','n']+[f'r{i}' for i in range(16)],*comparisons])
    save('profiles.csv',[['filename']+[f'r{i}' for i in range(16)],*profiles])
    for band in ('r','g'):
        stack=np.median([s for s,row in zip(stacks,results) if row[1][0]==band],axis=0)
        np.savetxt(D/f'stack-{band}.csv',stack,delimiter=',',fmt='%.9f')


if __name__=='__main__':
    import argparse
    cli=argparse.ArgumentParser()
    cli.add_argument('directory',type=Path,help='Path to ten calibrated FITS files outside the repository')
    cli.add_argument('--download',action='store_true')
    args=cli.parse_args()
    extract(args.directory,args.download)
