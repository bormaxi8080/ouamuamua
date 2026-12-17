"""Language-neutral graphics shared by both print editions and the portal."""
from datetime import date
from math import log10
from measurements import read
from observation_plots import figure, label
from comparison_plots import plot, COLORS, MID, END


def influence():
    rows=[r for r in read('calibration/influence.csv') if float(r['floor'])==0]
    marks=[label(32,36,'3I   ·   CH₄ + CH₃D   ·   92 λ'),label(850,36,'σ₊ = 0',END)]
    for j,(key,title,ticks,scale) in enumerate([('share','χ² (%)',[0,5,10,15,20],100),
                                              ('delta_pp','Δ D/H (pp)',[-2,-1.5,-1,-.5,0,.5],1)]):
        top=82+242*j
        marks.append(label(32,top,title))
        def y(v):return top+165-145*(v-ticks[0])/(ticks[-1]-ticks[0])
        for t in ticks:
            marks.extend([label(72,y(t)+6,t,END),f'<path stroke="#53687a" d="M86 {y(t)}H848"/>'])
        extreme=max(rows,key=lambda r:abs(float(r[key])))
        for r in rows:
            x=86+762*(float(r['um'])-3.255)/.065
            pos=y(scale*float(r[key]))
            c=COLORS[j]
            marks.extend([f'<path stroke="{c}" stroke-width="2" d="M{x} {y(0)}V{pos}"/>',
                          f'<circle cx="{x}" cy="{pos}" r="3" fill="{c}"/>'])
            if r==extreme:
                marks.append(label(x+14 if not j else x-14,pos-6,f"{float(r['um']):.6f}",END if j else ''))
        for t in range(326,333):
            marks.append(label(86+762*(t/100-3.255)/.065,top+194,t/100,MID))
    marks.append(label(470,554,'λ (μm)',MID))
    figure('channel-shifts.svg','3I · methane residual scores and leave-one-out D/H shifts',575,marks)


def lines():
    rows=sorted((r for r in read('calibration/depth.csv') if float(r['rho_as'])==.25 and float(r['b_kms'])==.3),
                key=lambda r:float(r['um']))
    marks=[label(30,39,'3I   ·   MIRI   ·   log₁₀ τ₀'),label(862,39,'ρ = 0.25″    b = 0.30 km/s',END)]
    for power in range(-10,1,2):
        y=80-20*power
        marks.extend([label(60,y+6,power,END),f'<path stroke="#53687a" d="M76 {y}H862"/>'])
    for i,r in enumerate(rows):
        x=116+i*78
        y=80-20*log10(float(r['tau']))
        c=COLORS[int(r['visit']=='6')]
        marks.append(f'<rect x="{x-15}" y="{y}" width="30" height="{280-y}" fill="{c}"/>')
        marks.append(label(x,309,r['um'],MID))
    marks.extend([label(120,349,'T = 10 K',f'fill="{COLORS[0]}"'),label(398,349,'λ (μm)',MID),
                  label(820,349,'T = 16.9 K',END+f' fill="{COLORS[1]}"')])
    figure('water-depth.svg','MIRI · logarithmic line-centre optical depth, ordered by window',372,marks)


def passage():
    rows=[r for r in read('calibration/scan.csv') if r['steps']=='16' and r['goes']=='18' and r['lag_d']=='0']
    def series(key):return [((date.fromisoformat(r['date'])-date(2025,11,1)).days,float(r[key])) for r in rows]
    marks=[label(32,35,'3I   ·   SWAN + GOES-18   ·   Δλ☉ = 0')]
    ticks=[10,15,20,25,30,35,40,45,50]
    plot(marks,43,'Δt (h)',['SU−Z','SU+Z'],ticks,[-12,-6,0,6,12],
         [[point for r,point in zip(rows,series('shift_h')) if r['side']==side] for side in ('-1','1')])
    plot(marks,307,'Q (10²⁸ s⁻¹)',['Tan et al.','κ = 1','κ = 1.28'],ticks,[0,2,4,6],
         [series(k) for k in ['published','Q28','adjusted']])
    marks.append(label(467,587,'t − 2025-11-01 (d)',MID))
    figure('scan-clock.svg','3I · SWAN scan offsets and water production rates',610,marks)


def orientations():
    rows=read('calibration/precision.csv')
    marks=[label(32,36,'2I   ·   18.06°   ·   P (%)'),label(854,36,'72 × 3',END)]
    for j,band in enumerate(['V','R']):
        fields={}
        for r in rows:
            if r['band']==band:
                key=(r['shape'],r['carbon'],r['slope'],r['fraction'])
                fields.setdefault(key,{})[r['order'],r['rotations']]=float(r['pol_pct'])
        seq=sorted(fields.values(),key=lambda m:m['8','512'])
        top=44+253*j
        marks.append(label(31,top+30,band))
        for i,k in enumerate(['5 / 128','8 / 128','8 / 512']):
            marks.append(label(420+146*i,top+30,k,f'fill="{COLORS[i]}"'))
        def y(v):return top+189-22*v
        for level in [-1,0,2,4,6]:
            marks.extend([label(58,y(level)+6,level,END),f'<path stroke="#53687a" d="M70 {y(level)}H854"/>'])
        obs=y(-1.05 if not j else -.82)
        marks.extend([f'<path stroke="white" stroke-dasharray="6 5" d="M70 {obs}H854"/>',label(738,obs+22,'VLT',MID)])
        for n,m in enumerate(seq):
            x=81+n*21
            for i,k in enumerate([('5','128'),('8','128'),('8','512')]):
                marks.append(f'<circle cx="{x+5*(i-1)}" cy="{y(m[k])}" r="3.3" fill="{COLORS[i]}"/>')
            if n in [0,8,17,26,35]:marks.append(label(x,top+239,n+1,MID))
    figure('dust-orders.svg','2I · 36 mixtures per band ranked by the 512-orientation prediction',569,marks)


def water():
    rows=read('calibration/blocks.csv')
    paired=[r for r in rows if r['block']=='4' and r['quantity']=='T_K' and (r['lo'],r['hi'])!=('0','10')]
    marks=[label(32,36,'3I   ·   G235H   ·   2025-12-22'),label(850,36,'Δ = 3.0.0 − 1.20.2',END)]
    x=[(float(r['lo'])+float(r['hi']))/20 for r in paired]
    ticks=[0,.3,.6,1,1.3,1.6,1.8]
    pairs=[list(zip(x,[float(r[k]) for r in paired])) for k in ['replay','archive']]
    values=[v for series in pairs for _,v in series]
    lo=int(min(values))-1
    step=int((max(values)-lo)/4)+1
    plot(marks,45,'T (K)',['1.20.2','3.0.0'],ticks,[lo+step*i for i in range(5)],pairs)
    errors=[]
    for block in ('1','4','6'):
        lookup={(r['lo'],r['hi']):float(r['se']) for r in rows if r['quantity']=='T_K' and r['block']==block}
        errors.append(list(zip(x,[lookup[r['lo'],r['hi']] for r in paired])))
    step=(int(max(v for series in errors for _,v in series)*100/4)+1)/100
    plot(marks,305,'SE (ΔT)   ·   K',['1 × 1','4 × 4','6 × 6'],ticks,[round(step*i,2) for i in range(5)],errors)
    marks.append(label(460,588,'ρ (″)',MID))
    figure('paired-blocks.svg','3I · mean temperature and block errors on the paired difference',611,marks)


if __name__=='__main__':
    water()
    influence()
    lines()
    passage()
    orientations()
