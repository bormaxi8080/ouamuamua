"""Coarse opaque spheres + optionally porous fine spheres at the observed VLT angles."""
import argparse
import csv
import numpy as np
import miepython as mie
from methane_weights import DATA, write


def index(vacuum):
    # Bruggeman mixture of vacuum and the same test solid in both bands.
    solid = (1.6-.1j)**2
    b = (1-vacuum)*(2*solid-1)+vacuum*(2-solid)
    return np.sqrt((b+np.sqrt(b*b+8*solid))/4)


def population(radius, area, vacuum, freq, band, angles, coarse):
    m = index(vacuum)
    area = area/area.sum()
    thermal = []
    for nu in freq:
        x = 2*np.pi*radius*nu/299792.458
        ext,sca,_,_ = mie.efficiencies_mx(m,x)
        thermal.append(np.dot(area,ext-sca)*nu**3/np.expm1(.04799243*nu/197))
    mu = np.cos(np.radians(angles))
    if coarse:
        # External reflection. Cross section / projected area = R/(4 pi) per sr.
        c=np.sqrt((1+mu)/2)
        z=np.sqrt(m*m-1+c*c)
        s=abs((c-z)/(c+z))**2/(4*np.pi)
        p=abs((m*m*c-z)/(m*m*c+z))**2/(4*np.pi)
    else:
        s,p=np.zeros_like(mu),np.zeros_like(mu)
        for filt,wave in [('V',.55),('R',.65),('I',.80)]:
            take=band==filt
            for a,w in zip(radius,area):
                s1,s2=mie.S1_S2(m,2*np.pi*a/wave,-mu[take],norm='qsca')
                s[take]+=w*abs(s1)**2
                p[take]+=w*abs(s2)**2
    return np.array(thermal),s,p


def models(n):
    def rows(name):
        with (DATA/name).open() as f:
            return list(csv.DictReader(f))
    optical=rows('comparison/polarimetry.csv')
    alma=rows('audit/alma.csv')
    freq,y,err=np.array([[float(r[k]) for r in alma] for k in ['frequency_GHz','flux_uJy','rms_uJy']])
    fit=np.array([r['fit']=='1' for r in alma])
    band=np.array([r['band'] for r in optical])
    angles,pr,dp=np.array([[float(r[k]) for r in optical] for k in ['phase_deg','Pr_pct','error_pct']])
    # Predict the negative branch without using it to select a model.
    train=(angles>20)&np.array([r['flag']!='b' for r in optical])
    coarse=np.geomspace(1.01,1e4,2*n)
    area=np.exp(3.5*999*np.log1p(-1/coarse))/np.sqrt(coarse)
    large=population(coarse,area,0,freq,band,angles,True)
    for void in (0,.4,.7):
        for median in (.1,.2,.4,.8):
            z=np.linspace(-4,4,n)
            small=population(median*np.exp(.35*z),np.exp(-.5*z*z),void,freq,band,angles,False)
            for frac in (.01,.05,.2,.5,.8):
                mm,s,p=[(1-frac)*a+frac*b for a,b in zip(large,small)]
                amp=np.sum((mm*y/err**2)[fit])/np.sum(((mm/err)**2)[fit])
                pred=100*(s-p)/(s+p)
                chi_mm=np.sum((((amp*mm-y)/err)**2)[fit])
                chi_vlt=np.sum((((pred-pr)/dp)**2)[train])
                yield [void,median,frac,amp*mm[-1],chi_mm,chi_vlt,chi_mm+chi_vlt,*pred]


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--steps',default=160,type=int)
    args=parser.parse_args()
    with (DATA/'comparison/polarimetry.csv').open() as f:
        keys=['P'+r['band']+r['phase_deg'].replace('.','_') for r in csv.DictReader(f)]
    write('mixtures.csv','void median_um fraction flux106 chi_mm chi_vlt score '+' '.join(keys),models(args.steps))
