"""Print companions to the 2.7 evidence checks, using only tracked inputs."""
from measurements import read
from observation_plots import figure, label
from comparison_plots import plot, COLORS


def carbon():
    lines=[label(32 if i==0 else 450,36,s) for i,s in enumerate(['3I  ·  ¹²C/¹³C  ·  ±1σ','NIRSpec   /   2025-12-23'])]
    def x(v):
        return 200+8*(v-115)
    for tick in range(120,201,10):
        lines.append(label(x(tick),430,tick,'text-anchor="middle"'))
        lines.append(f'<path d="M{x(tick)} 57V408" stroke="#415665"/>')
    for i,r in enumerate(read('audit/carbon.csv')):
        y=69+22*i+7*(i//5)
        val=int(r['ratio'])
        sigma=int(r['stat_sigma'])
        color=COLORS[i//5]
        name=['CO₂','CO₂ (−P)','CO'][i//5]+'   ·   '+r['order']
        lines.append(label(32,y+6,name,f'fill="{color}" font-size="17"'))
        lines.append(f'<path d="M{x(val-sigma)} {y}H{x(val+sigma)}" stroke="{color}" stroke-width="3"/>')
        lines.append(f'<circle cx="{x(val)}" cy="{y}" r="5" fill="{color}"/>')
    figure('carbon.svg','3I · carbon ratios by baseline order and mask',450,lines)


def spectrum():
    rows=read('audit/co.csv')
    marks=[]
    a=[(float(r['wavelength_um']),float(r['author_mJy'])) for r in rows]
    b=[(float(r['wavelength_um']),float(r['median_mJy'])) for r in rows]
    plot(marks,12,'3I · CO · Fν (mJy) · λ (μm)',['Zenodo','JWST × 5'],
         [4.55,4.6,4.65,4.7,4.75,4.8],[0,5,10,15,20],[a,b])
    delta=[(x,y-ref) for (x,y),(_,ref) in zip(b,a)]
    plot(marks,278,'ΔFν (mJy) · λ (μm)',['ΔFν'],[4.55,4.6,4.65,4.7,4.75,4.8],
         [-1,-.5,0,.5,1],[delta])
    figure('co-audit.svg','3I · CO · median of five cubes versus Zenodo',545,marks)


def water():
    marks=[label(32,36,'3I · MIRI · I(1–1.5″) / I(<0.5″)'),
           label(490,36,'H₂O',f'fill="{COLORS[0]}"'),label(628,36,'Cont.',f'fill="{COLORS[1]}"')]
    for k in range(7):
        y=275-320*k/10
        marks.extend([label(73,y+6,f'{k/10:.1f}','text-anchor="end"'),
                      f'<path d="M92 {y}H842" stroke="#415665"/>'])
    rows=[r for r in read('audit/water.csv') if r['length_km']=='0']
    for i,row in enumerate(rows):
        x=260+390*i
        marks.append(label(x,310,['2025-12-16 · 1C','2025-12-27 · 1B'][i],'text-anchor="middle"'))
        for j,key in enumerate(['line_ratio','continuum_ratio']):
            val=float(row[key])
            h=val*320
            xx=x-110+120*j
            marks.append(f'<rect x="{xx}" y="{275-h:.3f}" width="100" height="{h:.3f}" fill="{COLORS[j]}"/>')
            marks.append(label(xx+50,265-h,f'{val:.3f}','text-anchor="middle"'))
    figure('miri-rings.svg','3I · MIRI · outer ring over central disc',336,marks)


if __name__=='__main__':
    carbon()
    spectrum()
    water()
