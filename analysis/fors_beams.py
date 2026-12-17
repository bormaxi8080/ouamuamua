"""Measure both FORS2 strips, retaining background, centring and bias controls."""
import argparse
from pathlib import Path

import numpy as np
from astropy.coordinates import GCRS, SkyCoord, get_sun
from astropy.time import Time
from astropy import units as u
from scipy.ndimage import gaussian_filter
from scipy.optimize import least_squares

from calibration_io import rows
from fors_archive import read_frame, store

# Array indices in the original, unflipped detector. Never crop the overscan twice.
Y0,X0 = 20,800
FIELD = np.s_[Y0:232,X0:1246]
SKIES = {'left':[-132],'right':[132],'both':[-132,132],'near':[-66,66]}
SHIFTS = {'base':(0,0),'xp':(.5,0),'xm':(-.5,0),'yp':(0,.5),'ym':(0,-.5)}
RADII = tuple(range(4,37,2))
STARS = tuple(range(6,17,2))


def centroid(image,yguess):
    # Search only the commanded tracking window. Neighbouring field stars are brighter.
    x0,y0 = 1022-X0,yguess-Y0
    cut = image[y0-7:y0+8,x0-6:x0+7]
    j,i = np.unravel_index(gaussian_filter(cut,1.).argmax(),cut.shape)
    x,y = x0+i-6,y0+j-7
    z = image[y-5:y+6,x-5:x+6]
    v,w = np.mgrid[-5:6,-5:6]
    base = np.median(z)
    def residual(p):
        a,dx,dy,sx,sy,b,c,d = p
        core = a*np.exp(-.5*(((w-dx)/sx)**2+((v-dy)/sy)**2))
        return (core+b+c*w+d*v-z).ravel()
    fit = least_squares(residual,[z.max()-base,0.,0.,1.7,1.7,base,0.,0.],
                        bounds=([0,-2,-2,.5,.5,-np.inf,-np.inf,-np.inf],
                                [np.inf,2,2,5,5,np.inf,np.inf,np.inf]),
                        loss='soft_l1',f_scale=max(5.,np.sqrt(abs(base))))
    assert fit.success
    _,dx,dy,sx,sy,*_ = fit.x
    return x+dx,y+dy,2.35482*np.sqrt(sx*sy)


def background(image,x,y,mode):
    x,y = int(round(x)),int(round(y))
    half = 15 if mode=='near' else 28
    sample = np.concatenate([image[y-14:y+15,x+d-half:x+d+half+1].ravel() for d in SKIES[mode]])
    total = len(sample)
    for _ in range(4):
        mid = np.median(sample)
        scale = 1.4826*np.median(abs(sample-mid))
        sample = sample[abs(sample-mid)<=3*max(scale,1.)]
    assert len(sample)>total*.35
    value = np.median(sample)
    sigma = 1.4826*np.median(abs(sample-value))
    return value,sigma,len(sample),total


def sky_scan(image,x,y):
    # Separate 17 x 17 detector windows within an arcminute of each beam.
    for j,dx in enumerate([-214,-194,-174,-154,-134,-114,-94,-74,-54,54,74,94,114,134,154,174,194,214]):
        for k,dy in enumerate((-20,0,20)):
            a,b = int(round(x))+dx,int(round(y))+dy
            box = image[b-8:b+9,a-8:a+9]
            assert box.shape==(17,17)
            centre = np.median(box)
            yield [3*j+k+1,dx,dy,centre,1.4826*np.median(abs(box-centre))]


def aperture(x,y,r,sub=32):
    # Fractional coverage only needs sampling at pixels intersecting the rim.
    a,b = int(round(x)),int(round(y))
    cut = np.s_[b-r-1:b+r+2,a-r-1:a+r+2]
    yy,xx = np.mgrid[b-r-1:b+r+2,a-r-1:a+r+2]
    d = np.hypot(xx-x,yy-y)
    weights = (d<r).astype(float)
    edge = abs(d-r)<=np.sqrt(.5)
    steps = (np.arange(sub)+.5)/sub-.5
    dx = (xx[edge]-x)[:,None]+steps
    dy = (yy[edge]-y)[:,None]
    # Count subpixels inside the circle by column without a 3D array.
    w = np.sqrt(np.maximum(0.,r*r-dx**2))
    upper = np.clip(np.ceil((w-dy+.5)*sub-.5),0,sub)
    lower = np.clip(np.ceil((-w-dy+.5)*sub-.5),0,sub)
    weights[edge] = (upper-lower).mean(axis=1)/sub
    return cut,weights


def halo(raw,x,y):
    # Track compact bright features just outside the reference stellar aperture.
    j,i = int(round(y)),int(round(x))
    yy,xx = np.mgrid[j-17:j+18,i-17:i+18]
    d = np.hypot(xx-x,yy-y)
    selected = (d>=9)&(d<=16)
    values = raw[yy,xx]
    row,col = np.unravel_index(np.where(selected,values,0).argmax(),d.shape)
    return [xx[row,col]+X0+1,yy[row,col]+Y0+1,d[row,col],int(values[row,col])]


def integrate(image,x,y,r,gain,ron):
    cut,w = aperture(x,y,r)
    patch = image[cut]
    gross = (w*patch).sum()
    noise2 = (w**2*(np.maximum(patch,0.)/gain+(ron/gain)**2)).sum()
    return gross,w.sum(),noise2


def geometry(r):
    t = Time(r['utc'])+float(r['sec'])/2*u.s
    coord = SkyCoord(float(r['ra']),float(r['dec']),unit='deg').transform_to(GCRS(obstime=t))
    sun = get_sun(t)
    return [coord.ra.deg,coord.dec.deg,sun.ra.deg,sun.dec.deg,coord.position_angle(sun).deg]


def analyse(work):
    digests = {r['file']:r['fits_sha256'] for r in rows('fors/manifest.csv')}
    def load(name):
        return read_frame(work,name,digests[name])[FIELD].astype(float)
    master,summary = {},[]
    for name in ('before','after'):
        stack = np.stack([load(r['file']) for r in rows('fors/bias.csv') if r['run']==name])
        master[name] = np.median(stack,axis=0)
        for i,arr in enumerate(stack):
            summary.append([name,i+1,np.median(arr),np.median(abs(arr-master[name])),np.percentile(arr,99)])
    master['base'] = (master['before']+master['after'])/2
    centres,skies,signal,pointing,maps,halos,windows = [],[],[],[],[],[],[]
    for r in rows('fors/frames.csv'):
        key = [r['run'],r['i'],r['band']]
        raw = load(r['chip1'])
        image = raw-master['base']
        comet = r['object']=='2I'
        if comet:
            pointing.append([*key,*geometry(r)])
        for beam,guess in [('o',166),('e',75)]:
            # The Vela acquisition sits about seven pixels higher than WD and 2I.
            guess += 7 if r['object']=='Vela' else 0
            prefix = [*key,beam]
            b,a = guess-Y0,1022-X0
            core = raw[b-7:b+8,a-7:a+8]
            if not int(r['use']):
                assert core.max()==65535
                centres.append([*prefix,'','','',int(core.max()),int((core==65535).sum())])
                continue
            assert core.max()<65535
            x,y,width = centroid(image,guess)
            assert abs(x-a)<3 and abs(y-b)<3
            centres.append([*prefix,x+X0+1,y+Y0+1,width,int(core.max()),0])
            if not comet:
                halos.append([*prefix,*halo(raw,x,y)])
            if comet:
                windows.extend([*prefix,*box] for box in sky_scan(image,x,y))
                # Detector samples for the atlas, in ADU per pixel before sky subtraction.
                patch = image[b-40:b+42,a-40:a+42].reshape(41,2,41,2).mean(axis=(1,3))
                for j,line in enumerate(patch):
                    maps.append([*prefix,j-20,*np.rint(line).astype(int)])
            cases = [('base',image,0.,0.)]
            if comet:
                cases.extend((name,image,*delta) for name,delta in SHIFTS.items() if name!='base')
                cases.extend((k,raw-master[k],0.,0.) for k in ('before','after'))
            for case,array,dx,dy in cases:
                if case in ('base','before','after'):
                    for mode in (SKIES if case=='base' else ['left']):
                        skies.append([*prefix,case,mode,*background(array,x,y,mode)])
                for radius in RADII if comet else STARS:
                    flux = integrate(array,x+dx,y+dy,radius,float(r['gain']),float(r['ron']))
                    signal.append([*prefix,case,radius,*flux])
    store('windows','run i band beam box dx dy level sigma',windows)
    store('halo','run i band beam x y distance peak',halos)
    store('bias_stats','run i median mad p99',summary)
    store('centres','run i band beam x y core_fwhm peak clipped',centres)
    store('sky','run i band beam trial sky level sigma kept total',skies)
    store('signal','run i band beam trial radius gross area variance',signal)
    store('pointing','run i band ra dec sun_ra sun_dec phi',pointing)
    store('maps','run i band beam y '+' '.join('c'+str(i) for i in range(41)),maps)


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('work',type=Path)
    analyse(parser.parse_args().work)
