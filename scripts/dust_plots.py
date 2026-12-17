"""Print figures for the four wavelength and rotation experiments on 2I."""
from math import ceil, floor, log10
from measurements import read
from comparison_plots import COLORS, MID, END, plot
from observation_plots import figure, label
from visit_plots import paired


def response():
    series = []
    for band in 'VR':
        rows = [r for r in read('bands/curves.csv') if r['band']==band]
        base = [float(r['base']) for r in rows]
        system = [a*float(r['air'])*float(r['al'])*float(r['thor']) for a,r in zip(base,rows)]
        norm = sum(system)
        points = []
        total = 0.
        for r,b,s in zip(rows,base,system):
            total += 100*(s/norm-b)
            points.append((float(r['nm']),total))
        assert abs(total)<1.e-6
        series.append(points)
    marks = []
    plot(marks,10,'FORS2   ·   Δ F(≤ λ)   ·   %',['V','R'],[340,430,520,610,700,790,880],
         [-4,-3,-2,-1,0],series)
    marks.append(label(450,289,'λ   ·   nm',MID))
    figure('dust-response.svg','2I · FORS2 · Δ F(≤ λ) · %',312,marks)


def resolution():
    rows = [r for r in read('bands/stability.csv') if r['model']=='system' and '-' in r['test']]
    marks = [label(32,38,'2I   ·   max |ΔP|   ·   %'),label(636,38,'●   V',f'fill="{COLORS[0]}"'),
             label(772,38,'■   R',f'fill="{COLORS[1]}"')]
    assert len(rows)==4
    y = lambda value: 263-49*(log10(value)+4)
    for i in range(-4,1):
        v = 10.**i
        marks.extend([label(112,y(v)+6,f'{v:g}',END),f'<path stroke="#415665" d="M128 {y(v)}H856"/>'])
    for j,b in enumerate('VR'):
        pts = []
        for i,r in enumerate(rows):
            u = 205+188*i+16*j
            v = y(float(r['max'+b]))
            assert 67<=v<=263
            pts.append(f'{u},{v:.3f}')
            color = COLORS[j]
            if j:
                marks.append(f'<rect x="{u-6}" y="{v-6:.3f}" width="12" height="12" fill="{color}"/>')
            else:
                marks.append(f'<circle cx="{u}" cy="{v:.3f}" r="6" fill="{color}"/>')
                marks.append(label(u+8,303,r['test'].replace('-',' → '),MID))
        dash = '9 5' if j else 'none'
        marks.append(f'<polyline points="{" ".join(pts)}" stroke="{color}" stroke-dasharray="{dash}" stroke-width="2" fill="none"/>')
    figure('dust-resolution.svg','2I · 9 → 129 · max |ΔP|',330,marks)


def example(name):
    return [r for r in read('bands/'+name+'.csv') if r['model']=='system' and
            r['shape']=='chain' and r['carbon']=='0' and r['slope']=='2.5']


def rotations():
    rows = [r for r in example('replicas') if r['fraction']=='0.2']
    pairs = [[float(r[k]) for k in 'VR'] for r in rows]
    flat = sum(pairs,[])
    low,high = floor(min(flat)),ceil(max(flat))
    ticks = [low+(high-low)*i/4 for i in range(5)]
    paired('dust-rotations','2I   ·   P   ·   %     /     q = 2.5     /     f = 20%',
           '4 × 256   ·   Σ = 1024',['2019','2027','3037','4079','Σ'],ticks,pairs,['●  V','■  R'],0)


def fractions():
    row = next(r for r in example('allowed') if r['seed']=='all')
    series = []
    for b in 'vr':
        pairs = []
        for i in range(101):
            s,p = [i*float(row[b+k])+(100-i)*float(row[b+k.upper()]) for k in 'sp']
            pairs.append((i,100*(s-p)/(s+p)))
        series.append(pairs)
    low = min(y for points in series for _,y in points)
    high = max(y for points in series for _,y in points)
    marks = []
    levels = list(range(2*floor(low/2),2*ceil(high/2)+1,2))
    plot(marks,10,'2I   ·   P   ·   %     /     q = 2.5',['V','R'],[0,20,40,60,80,100],levels,series)
    marks.append(label(450,290,'f   ·   %',MID))
    figure('dust-fractions.svg','2I · f · P(V) · P(R)',312,marks)


def generate():
    response()
    resolution()
    rotations()
    fractions()


if __name__=='__main__':
    generate()
