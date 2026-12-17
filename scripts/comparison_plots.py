"""Language-neutral, print and EPUB counterparts of the interactive figures."""
from math import log10
from measurements import read
from observation_plots import figure, label

COLORS = ['#6edcc8','#fec47f','#99bbfe']
END = 'text-anchor="end"'
MID = 'text-anchor="middle"'


def plot(marks, top, name, keys, ticks, levels, series, cursor=None, tick_labels=None):
    def x(a):
        return 86+762*(a-ticks[0])/(ticks[-1]-ticks[0])

    def y(b):
        return top+213-156*(b-levels[0])/(levels[-1]-levels[0])

    marks.append(label(32,top+30,name))
    for i,key in enumerate(keys):
        left=472+144*i
        marks.append(label(left,top+30,key,f'fill="{COLORS[i]}"'))
    for value in levels:
        yy=y(value)
        marks.extend([label(72,yy+6,value,END),f'<path stroke="#415665" d="M86 {yy}H848"/>'])
    for i,value in enumerate(ticks):
        marks.append(label(x(value),top+243,tick_labels[i] if tick_labels else value,MID))
    if cursor is not None:
        marks.append(f'<path stroke="white" d="M{x(cursor)} {top+52}v166" stroke-dasharray="4 4"/>')
    for i,points in enumerate(series):
        dash=['none','10 5','3 4'][i]
        coords=' '.join(f'{x(a):.2f},{y(b):.2f}' for a,b in sorted(points))
        marks.append(f'<polyline stroke="{COLORS[i]}" stroke-width="3" stroke-dasharray="{dash}" fill="none" points="{coords}"/>')
        if len(points)<=24:
            for a,b in points:
                marks.append(f'<circle cx="{x(a):.2f}" cy="{y(b):.2f}" r="4" fill="{COLORS[i]}"/>')


def flybys():
    rows=read('comparison/orbits.csv')
    marks=[]
    for i,(field,name,levels) in enumerate([('sun_au','r (au)  ·  t − tₚ (d)',[0,2,4,6,7]),
                                           ('speed_km_s','v (km/s)  ·  t − tₚ (d)',[0,30,60,90])]):
        keys=['1I','2I','3I']
        series=[[(int(r['day']),float(r[field])) for r in rows if r['object']==o] for o in keys]
        plot(marks,12+265*i,name,keys,[-179,-90,0,90,179],levels,series,0)
    figure('flybys.svg','1I, 2I, 3I · JPL Horizons · r, v',545,marks)


def dust():
    pol=read('comparison/polarimetry.csv')
    grains=read('comparison/dust.csv')
    marks=[]
    series=[[(float(r['phase_deg']),float(r['Pr_pct'])) for r in pol if r['band']==b] for b in 'VRI']
    plot(marks,12,'2I  ·  Pᵣ (%)  ·  α (°)','VRI',[18,21,24,27,30],[-2,0,2,4,5],series,28.2)
    sizes=['100','1000']
    area=[[(log10(float(r['radius_um'])),float(r['area_relative'])) for r in grains if r['mode_um']==m] for m in sizes]
    plot(marks,277,'a² dn/da  ·  log₁₀(a / μm)',['0.1 mm','1 mm'],[1,2,3,4],[0,.5,1],area)
    figure('borisov-dust.svg','2I · VLT/FORS2 · Divine',545,marks)


def miri():
    rows=read('comparison/miri.csv')
    marks=[]
    series=[[(float(r['azimuth_deg']),float(r['relative'])) for r in rows if r['species']==s]
            for s in ['H2O','CO2','dust']]
    plot(marks,12,'3I  ·  MIRI  ·  I / Iₘₐₓ  ·  PA (°)',['H₂O','CO₂','Cont.'],[-180,-90,0,90,180],[.5,.6,.7,.8,.9,1],series)
    figure('miri.svg','3I · MIRI · 0.8″–1.5″ · H₂O, CO₂, continuum',278,marks)


if __name__=='__main__':
    flybys()
    dust()
    miri()
