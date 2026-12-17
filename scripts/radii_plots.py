"""Bilingual print figures from the 2I size and orientation study."""
from math import ceil, floor, log10
from comparison_plots import COLORS, MID, END
from measurements import read
from observation_plots import figure, label
from visit_plots import paired


def example(name):
    return [r for r in read('radii/'+name+'.csv') if r['model']=='system' and
            r['shape']=='chain' and r['carbon']=='0' and r['slope']=='2.5'
            and r.get('fraction','0.2')=='0.2']


def marks(title):
    return [label(34,40,title),label(638,40,'●   V',f'fill="{COLORS[0]}"'),
            label(772,40,'■   R',f'fill="{COLORS[1]}"')]


def point(x,y,band):
    color = COLORS[band]
    if band:
        return f'<rect x="{x-5:.3f}" y="{y-5:.3f}" width="10" height="10" fill="{color}"/>'
    return f'<circle cx="{x:.3f}" cy="{y:.3f}" r="6" fill="{color}"/>'


def steps():
    rows = example('steps')
    pairs = [[float(r[k])-float(rows[-1][k]) for k in 'VR'] for r in rows]
    step = ceil(50*max(map(abs,sum(pairs,[]))))/100
    ticks = [round(i*step,2) for i in range(-2,3)]
    paired('radii-steps','2I   ·   ΔP   /   q = 2.5   /   f = 20%',
           'N(a)     ·     80–280 nm     /     P(N) − P(21)     /     %',
           [r['radii'] for r in rows],ticks,pairs,['●   V','■   R'],0)


def runs():
    rows = example('series')
    title = '2I   ·   P   /   %     ·     q = 2.5     /     f = 20%'
    out = marks(title)
    values = [float(r[b]) for r in rows for b in 'VR']
    lo,hi = floor(min(values)),ceil(max(values))
    def y(v):
        return 272-196*(v-lo)/(hi-lo)
    for i in range(5):
        v = lo+(hi-lo)*i/4
        out.extend([label(74,y(v)+6,f'{v:g}',END),f'<path d="M88 {y(v)}H860" stroke="#485c68"/>'])
    out.append('<path d="M644 60V311" stroke="#b6c6d0" stroke-dasharray="5 5"/>')
    for i,r in enumerate(rows):
        x = 116+i*70
        for j,b in enumerate('VR'):
            out.append(point(x+16*j-8,y(float(r[b])),j))
        out.append(label(x,306,str(i+1) if i<8 else ('1–4','5–8','1–8')[i-8],MID))
    out.append(label(450,349,'8 × 256     /     N(a) = 21     /     N(λ) = 65',MID))
    figure('radii-runs.svg',title,374,out)


def convergence():
    rows = {r['before']:r for r in read('radii/stability.csv') if r['model']=='system'}
    keys = ['axis11','axis21','n12','n24']
    names = ['11 → 21','21 → 41','12² → 24²','24² → 40²']
    title = '2I   ·   max |ΔP|   /   %     ·     18 × (V, R)'
    out = marks(title)
    values = [[log10(float(rows[k]['max'+b])) for b in 'VR'] for k in keys]
    lo,hi = floor(min(sum(values,[]))),ceil(max(sum(values,[])))
    def y(v):
        return 266-188*(v-lo)/(hi-lo)
    for i in range(lo,hi+1):
        out.extend([label(97,y(i)+6,f'1e{i}',END),f'<path d="M110 {y(i)}H857" stroke="#485c68"/>'])
    for i,(pair,name) in enumerate(zip(values,names,strict=True)):
        x = 201+188*i
        for j,v in enumerate(pair):
            out.append(point(x+22*j-11,y(v),j))
        out.append(label(x,305,name,MID))
    out.extend([label(295,342,'N(a)',MID),label(671,342,'N(μ) × N(φ)',MID)])
    figure('radii-axis.svg',title,370,out)


def bounds():
    cases = {r['run']:r for r in example('bounds')}
    title = '2I   ·   f   /   %     ·     q = 2.5'
    out = marks(title)
    x = lambda v: 186+665*v
    for tick in range(0,101,20):
        pos = x(tick/100)
        out.extend([label(pos,319,tick,MID),f'<path d="M{pos} 62V292" stroke="#475863"/>'])
    for i,(name,key) in enumerate([('9 × 1024','old129'),('21 × 1024','first'),('21 × 2048','all'),
                                    ('21 × 40²','axis21'),('41 × 40²','axis41')]):
        row = cases[key]
        out.append(label(159,91+i*46,name,END))
        for j,b in enumerate('vr'):
            y = 78+i*46+15*j
            if row[b+'lo']=='':
                out.append(label(173,y+6,'∅',END))
                continue
            a,c = [x(float(row[b+k])) for k in ('lo','hi')]
            out.append(f'<path d="M{a} {y}H{c}" stroke="{COLORS[j]}" stroke-width="4"/>')
            out.extend(point(v,y,j) for v in (a,c))
    out.append(label(450,358,'N(a) × N(Ω)     /     f ∈ [0, 100] %',MID))
    figure('radii-bounds.svg',title,382,out)


if __name__=='__main__':
    steps()
    runs()
    convergence()
    bounds()
