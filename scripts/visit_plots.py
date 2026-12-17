"""Paired NIRSpec comparisons and rounding intervals for the two book editions."""
from measurements import read
from observation_plots import figure, label
from comparison_plots import COLORS, MID, END


def paired(name, title, note, groups, ticks, values, labels, target=None):
    marks = [label(36,39,title)]
    for j, key in enumerate(labels):
        marks.append(label(614+140*j,39,key,f'fill="{COLORS[j]}"'))
    def x(value):
        return 117+732*(value-ticks[0])/(ticks[-1]-ticks[0])
    for v in ticks:
        px = x(v)
        marks.append(f'<path d="M{px} 64V282" stroke="#455b6a"/>')
        marks.append(label(px,309,v,MID))
    if target is not None:
        px = x(target)
        marks.append(f'<path d="M{px} 64V282" stroke="#eee" stroke-dasharray="6 5"/>')
    for i, (group, pair) in enumerate(zip(groups,values,strict=True)):
        y = 89+167*i/(len(groups)-1)
        marks.append(label(96,y+7,group,END))
        a,b = map(x,pair)
        assert 117<=a<=849 and 117<=b<=849
        marks.extend([f'<path d="M{a} {y}H{b}" stroke="#9ab1be" stroke-width="3"/>',
                      f'<circle cx="{a}" cy="{y}" r="7" fill="{COLORS[0]}"/>',
                      f'<rect x="{b-5}" y="{y-5}" width="10" height="10" fill="{COLORS[1]}"/>'])
    marks.append(label(450,352,note,MID))
    figure(name+'.svg',title+' · '+note,380,marks)


def generate():
    visits = ['071','072','073','074']
    summary = read('transfer/summary.csv')
    scores = [[float(next(r['calibrated'] for r in summary if int(r['visit'])==int(v) and
               r['part']=='lines' and r['mask']==mask and r['model']=='joint'))
               for mask in ('all','trim')] for v in visits]
    paired('visit-scatter','G395H   ·   007 → 071–074   ·   3.300–3.360 μm',
           'median   √(χ² / ν)   /   007     ·     6 × ΔFν',visits,[0,.5,1,1.5,2,2.5,3],
           scores,['●  90 λ','■  58 λ'],1)
    fits = [r for r in read('transfer/water.csv') if r['model']=='joint']
    values = [[float(r['Q27']) for r in fits if r['position']==p] for p in '1234']
    paired('visit-water','G235H   ·   005   ·   2.571–2.759 μm',
           'H₂O   ·   Q   /   10²⁷ s⁻¹',['#1','#2','#3','#4'],[.9,.95,1,1.05,1.1,1.15,1.2],
           values,['●  474 λ','■  361 λ'])
    values = [[100*float(r[k]) for k in ['low','high']] for r in read('transfer/ratios.csv')]
    paired('visit-ratios','CO₂ / H₂O   ·   %   ·   2025-12-23','Q   ·   % CO   ·   §4.1     /     ± 0.05',
           ['1 · Q','1 · %','§4.1'],list(range(95,105)),values,['●  min','■  max'])


if __name__ == '__main__':
    generate()
