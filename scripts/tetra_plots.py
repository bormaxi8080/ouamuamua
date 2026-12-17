"""Print figures for the 2I tetrahedron orientation checks, in both books."""
from math import ceil, floor, log10
from comparison_plots import COLORS, MID, END
from measurements import read
from observation_plots import figure, label
from radii_plots import marks, point


def sample(name):
    return [r for r in read('tetra/'+name+'.csv') if r['model']=='system' and
            r['carbon']=='0' and r['slope']=='2.5' and r.get('fraction','0.2')=='0.2']


def scatter(name,title,caption,labels,pairs,log=False):
    out = marks(title)
    values = sum(pairs,[])
    lo,hi = floor(min(values)),ceil(max(values))
    def y(v):
        return 270-198*(v-lo)/(hi-lo)
    ticks = range(lo,hi+1) if log else [lo+(hi-lo)*i/4 for i in range(5)]
    for v in ticks:
        out.extend([label(92,y(v)+6,f'1e{v}' if log else f'{v:g}',END),
                    f'<path d="M105 {y(v)}H862" stroke="#485c68"/>'])
    for i,(pair,text) in enumerate(zip(pairs,labels,strict=True)):
        x = 105+(i+.5)*757/len(pairs)
        for j,value in enumerate(pair):
            out.append(point(x+20*j-10,y(value),j))
        out.append(label(x,306,text,MID))
    out.append(label(450,352,caption,MID))
    figure('tetra-'+name+'.svg',title+' · '+caption,378,out)


def generate():
    stats = {r['before']:r for r in read('tetra/stability.csv') if r['model']=='system'}
    for name,caption,keys,labels in [
        ('angles','L     /     N(ψ) = 24                     N(ψ)     /     L = 41',
         ['d11','d17','d23','d29','s6','s12'],['11→17','17→23','23→29','29→41','6→12','12→24']),
        ('steps','N(a)     ·     80–280 nm     /     L = 41     /     N(ψ) = 24',
         ['r11','r21','r41'],['11 → 21','21 → 41','41 → 81'])]:
        pairs = [[log10(float(stats[key]['max'+b])) for b in 'VR'] for key in keys]
        scatter(name,'2I   ·   max |ΔP|   /   %     ·     18 × (V, R)',caption,labels,pairs,True)
    runs = sample('rotations')
    pairs = [[float(r[b]) for b in 'VR'] for r in runs]
    scatter('runs','2I   ·   P   /   %     ·     q = 2.5     /     f = 20%',
            '1–8   ×   256     /     Σ = 2048     /     L = 41     ·     N(a) = 21',
            [*map(str,range(1,9)),'Σ','L'],pairs)
    cases = {r['run']:r for r in sample('bounds')}
    title = '2I   ·   f   /   %     ·     q = 2.5'
    out = marks(title)
    def x(v):
        return 165+680*v
    for tick in range(0,101,20):
        pos = x(tick/100)
        out.extend([label(pos,319,tick,MID),f'<path d="M{pos} 62V292" stroke="#475863"/>'])
    for i,key in enumerate(('all','r11','r21','r41','r81')):
        row = cases[key]
        out.append(label(113,91+i*46,'Σ' if i==0 else 'L · '+key[1:],END))
        for j,b in enumerate('vr'):
            y = 78+i*46+15*j
            if not row[b+'lo']:
                out.append(label(153,y+6,'∅',END))
                continue
            a,c = [x(float(row[b+k])) for k in ('lo','hi')]
            out.append(f'<path d="M{a} {y}H{c}" stroke="{COLORS[j]}" stroke-width="4"/>')
            out.extend(point(v,y,j) for v in (a,c))
    out.append(label(450,358,'Σ   ·   N(a) = 21     /     L   ·   N(a) = 11, 21, 41, 81',MID))
    figure('tetra-bounds.svg',title,382,out)


if __name__=='__main__':
    generate()
