"""Repeated pointings, control stars and model sensitivity for both book editions."""
from datetime import date
from statistics import median
from measurements import read
from observation_plots import figure, label
from comparison_plots import plot, MID, END


def pointings():
    water=read('repeat/water.csv')
    marks=[label(32,35,'3I   ·   NIRSpec G235H   ·   2025-12-22'),label(852,35,'ρ ≤ 1″',END)]
    for i,(key,name,levels) in enumerate([('T_K','T (K)',[20,20.25,20.5,20.75,21]),
                                         ('opr','OPR',[2.68,2.71,2.74,2.77,2.8])]):
        lines=[[(int(r['position']),float(r[key])) for r in water if r['center']==center]
               for center in ['profile','integer','alternate']]
        plot(marks,44+i*264,name,['2.50 μm','±0.5 px','2.54 μm'],[1,2,3,4],levels,lines)
    marks.append(label(465,588,'N',MID))
    figure('dither-water.svg','Temperature and ortho/para ratio for four individual JWST pointings',610,marks)
    rows=[r for r in read('repeat/methane.csv') if r['center']=='profile']
    offsets=list(range(-5,6))
    marks=[label(32,35,'3I   ·   G395H   ·   20 × 11'),label(850,35,'λ₀ = 3.31495139 μm',END)]
    lines=[[(k,fn(float(r['raw_uJy']) for r in rows if int(r['offset'])==k)) for k in offsets]
           for fn in [min,median,max]]
    plot(marks,47,'Fν (μJy)',['min','p50','max'],offsets,[0,700,1400,2100,2800],lines,-.5)
    plot(marks,312,'Fν (μJy)',['min','p50','max'],offsets[4:8],[200,400,600,800,1000],[l[4:8] for l in lines],-.5)
    marks.append(label(465,588,'ΔN',MID))
    figure('mask-edge.svg','Observed methane region before template subtraction and detail of the mask boundary',610,marks)


def scanner():
    align=read('repeat/alignment.csv')
    dates=sorted({r['date'] for r in align})
    def x(d):return (date.fromisoformat(d)-date(2025,11,1)).days
    lines=[[(x(d),sum(int(r['matches']) for r in align if r['date']==d and r['ecliptic']==e)) for d in dates]
           for e in ('0','1')]
    marks=[label(32,35,'3I   ·   SWAN   ·   TD-1'),label(852,35,'Δθ ≤ 1°',END)]
    ticks=list(range(10,51,5))
    plot(marks,46,'N / 400',['☉','β = 90°'],ticks,[0,50,100,150,200],lines)
    rates=read('repeat/rates.csv')
    lines=[[(x(r['date']),float(r['Q28'])) for r in rates if r['source']==src] for src in ['EXIS','LYRA','scaled']]
    plot(marks,310,'Q (10²⁸ s⁻¹)   ·   κ = 1',['GOES-18','LYRA','× 1.3603'],ticks,[0,1,2,3,4],lines)
    marks.append(label(465,588,'t − 2025-11-01 (d)',MID))
    figure('stellar-clock.svg','Stellar matches under two roll references and three solar inputs to the coma model',610,marks)


def models():
    rows=sorted((r for r in read('repeat/windows.csv') if r['width_nm']=='2'),key=lambda r:float(r['um']))
    marks=[label(32,35,'3I   ·   MIRI   ·   1–1.5″ / 0–0.5″'),label(849,35,'FWHM = 2 nm',END)]
    lines=[[(i,float(r[k])) for i,r in enumerate(rows)] for k in ('measured','nucleus','km2000')]
    plot(marks,46,'I₂ / I₁',['MIRI','0 km','2 000 km'],list(range(10)),[0,.3,.6,.9,1.2],lines,
         tick_labels=[r['um'] for r in rows])
    marks.append(label(466,327,'λ (μm)',MID))
    figure('fluor-rings.svg','Observed and predicted ring ratios for ten individual water windows',350,marks)
    rows=[r for r in read('repeat/polar.csv') if r['order']=='10' and r['slope']=='2.5' and r['fraction']=='0.5']
    marks=[label(32,35,'2I   ·   18.06°   ·   f = 0.50   ·   s = 2.5'),label(850,35,'ℓ = 10',END)]
    for j,band in enumerate('VR'):
        curves=[]
        for shape,grid in [('chain','previous'),('chain','extended'),('tetra','extended')]:
            vals=[(int(r['rotations']),float(r['pol_pct'])) for r in rows
                  if r['shape']==shape and r['grid']==grid and r['band']==band]
            curves.append(vals)
        plot(marks,46+264*j,band+'   ·   P (%)',['C 0.20','C 0.28','T 0.28'],[512,1024,2048],
             [[-6,-4,-2,0,2],[-1,0,1,2,3]][j],curves)
    marks.append(label(465,588,'N',MID))
    figure('polar-grid.svg','Polarisation versus orientation count for two chains and a tetrahedron',610,marks)


if __name__=='__main__':
    pointings()
    scanner()
    models()
