"""Bilingual print companions to the reductions. Only local, archived inputs."""
from datetime import date
from comparison_plots import plot, COLORS, MID, END
from measurements import read
from observation_plots import figure, label


def fields():
    from math import floor, degrees, atan
    rows=read('reduction/fields.csv')
    marks=[label(32,34,'SOHO / SWAN  ·  3I  ·  2025  ·  λ →   β ↑  ·  1° × 1°')]
    colors=['#3772bd','#305988','#263c58','#182535','#4b4528','#98702e','#feba4a','#fff8ba']
    for i,day in enumerate(('2025-11-13','2025-12-03','2025-12-17')):
        signal,=[r for r in read('reduction/signal.csv') if r['radius_km']=='5000000' and r['date']==day]
        x0=43+i*286
        marks.append(label(x0+121,72,day,MID))
        for r in rows:
            if r['date']!=day:continue
            y=88+(5-int(r['dy']))*22
            for j,k in enumerate('m5 m4 m3 m2 m1 center p1 p2 p3 p4 p5'.split()):
                x=x0+22*j
                value=r[k]
                color=colors[sum(float(value)>=t for t in [-30,-15,-5,5,15,30,60])] if value else '#000'
                marks.append(f'<rect x="{x}" y="{y}" width="22" height="22" fill="{color}"/>')
                if not value:marks.append(f'<path stroke="#aaa" d="M{x+3} {y+19}l16 -16"/>')
        lon,lat=float(signal['lon']),float(signal['lat'])
        cx=x0+22*(5+lon-floor(lon))
        cy=88+22*(6-lat+floor(lat))
        radius=degrees(atan(5e6/149597870.7/float(signal['delta'])))*22
        for stroke,width in [('#000',4),('#fff',2)]:
            marks.append(f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="{radius:.2f}" stroke="{stroke}" stroke-width="{width}" fill="none"/>')
    for i,color in enumerate(colors):
        marks.append(f'<rect x="{110+85*i}" y="354" width="85" height="16" fill="{color}"/>')
    for i,t in enumerate([-30,-15,-5,5,15,30,60]):
        marks.append(label(195+85*i,398,t,MID))
    figure('swan-fields.svg','SOHO SWAN · local residual maps with mid-exposure apertures at 5 million km',416,marks)


def swan():
    rows=[r for r in read('reduction/recovery.csv') if r['radius_km']=='5000000']
    marks=[]
    origin=date(2025,11,1)
    series=[ [((date.fromisoformat(r['date'])-origin).days,float(r[field]))
              for r in rows if r['history']==history]
             for field,history in [('published','power'),('scaled_Q','power'),('scaled_Q','steady')] ]
    plot(marks,10,'3I · SWAN · Q (10²⁸ s⁻¹)',['Tan et al.','Q ∝ r⁻ⁿ','Q = const'],
         list(range(10,51,5)),list(range(7)),series,30)
    marks.append(label(467,290,'Δt (d)   ·   0 = 2025-11-01   /   30 = 2025-12-01',MID))
    figure('swan-recovery.svg','SWAN · November calibration applied to December with two activity histories',312,marks)


def transfer():
    rows=read('reduction/transfer.csv')
    obs={r['visit']:float(r['line_ratio']) for r in read('audit/water.csv')}
    marks=[]
    lengths=[0,500,2000,10000,50000]
    for j,visit in enumerate(['6','15']):
        top=12+262*j
        series=[[(lengths.index(int(r['length_km'])),float(r['ratio'])) for r in rows
                 if r['visit']==visit and r['psf']=='1' and r['tau']==tau] for tau in ('0','1','3')]
        plot(marks,top,'I / I₀ · 2025-12-'+['16','27'][j]+' · MIRI',['τ = 0','τ = 1','τ = 3'],
             [0,1,2,3,4],[0,.25,.5,.75,1],series,tick_labels=lengths)
        y=top+213-156*obs[visit]
        marks.append(f'<path d="M86 {y:.2f}H848" stroke="white" stroke-width="2" stroke-dasharray="14 5 2 5"/>')
    marks.append(label(467,565,'L (km)',MID))
    figure('miri-transfer.svg','MIRI · apparent line profile at three effective optical depths and five release scales',582,marks)


def methane():
    rows=read('reduction/weights.csv')
    marks=[]
    for j,(grid,counts) in enumerate([('native','98 + 110'),('shared','98 + 98')]):
        def values(kind):
            return [(int(r['degree']),float(r['dh_pct'])) for r in rows if r['grid']==grid and r['weights']==kind]
        plot(marks,10+255*j,'D/H (%) · N = '+counts,['PSG σ','σ (inst.)'],[2,3,4],
             [3.1,3.3,3.5,3.7],[values('archive'),values('instrument')])
    marks.append(label(467,553,'n   ·   Pₙ(λ)',MID))
    figure('methane-window.svg','3I · methane D/H proxy by polynomial degree, grid and uncertainty model',572,marks)


def dust():
    obs=[r for r in read('comparison/polarimetry.csv') if r['phase_deg']=='18.06']
    model=min(read('reduction/mixtures.csv'),key=lambda r:float(r['score']))
    marks=[label(32,38,'2I · P (%) · 18.06°'),label(380,38,'VLT ± 1σ',f'fill="{COLORS[0]}"'),
           label(556,38,'0.2 μm · 5% · 0%',f'fill="{COLORS[1]}"')]
    def y(v):
        return 203-59*v
    for value in [-2,-1,0,1,2]:
        marks.extend([label(70,y(value)+6,value,END),
                      f'<path d="M86 {y(value)}H848" stroke="#708390"/>'])
    for i,r in enumerate(obs):
        x=294+i*345
        marks.append(label(x,357,r['band'],MID))
        p,e=float(r['Pr_pct']),float(r['error_pct'])
        for j,val in enumerate([p,float(model['P'+r['band']+'18_06'])]):
            left=x-90+j*100
            marks.append(f'<rect x="{left}" y="{min(y(val),y(0)):.2f}" width="80" height="{abs(y(0)-y(val)):.2f}" fill="{COLORS[j]}"/>')
            marks.append(label(left+40,y(val)+(-9 if val>0 else 34),f'{val:+.2f}',MID))
        marks.append(f'<path d="M{x-50} {y(p-e)}V{y(p+e)} M{x-64} {y(p-e)}h28 M{x-64} {y(p+e)}h28" stroke="white" stroke-width="3"/>')
    figure('mixtures.svg','2I · VLT and the lowest-scoring mixture at the withheld phase angle',375,marks)


def coverage():
    paired={(r['visit'],int(r['x']),int(r['y'])) for r in read('reduction/pixels.csv') if r['order']=='2'}
    rows=[r for r in read('reduction/ring.csv') if r['order']=='2' and r['dx']==r['dy']=='0']
    marks=[label(32,34,'NRS2 · 2025-12-23 · 1.6″ ≤ ρ < 1.8″'),label(733,34,'N ↑    E ←')]
    for i,row in enumerate(rows):
        cx=110+i*170
        visit=row['visit']
        marks.append(label(cx,75,'#'+visit,MID))
        for y in range(-17,18):
            for x in range(-17,18):
                if not 256<=x*x+y*y<324:continue
                style=f'fill="{COLORS[0]}"' if (visit,x,y) in paired else 'fill="none" stroke="#a3b2c0" stroke-width=".65"'
                marks.append(f'<rect x="{cx+4*x-2}" y="{163-4*y-2}" width="3.6" height="3.6" {style}/>')
        marks.append(label(cx,170,f"{100*int(row['paired'])/int(row['total']):.1f}%",MID))
        marks.append(label(cx,267,row['paired']+' / '+row['total'],MID))
    figure('nrs2-coverage.svg','NRS2 · paired spaxels across five visits with a quadratic continuum',295,marks)


if __name__=='__main__':
    coverage()
    fields()
    swan()
    transfer()
    methane()
    dust()
