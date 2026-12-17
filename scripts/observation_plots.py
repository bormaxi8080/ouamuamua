"""Render language-neutral figures from the verified observation tables."""
import csv
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]


def rows(name):
    with (ROOT/'data/observations'/name).open(encoding='utf-8') as stream:
        return list(csv.DictReader(stream))


def figure(file, title, height, marks):
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 {height}" width="900" height="{height}">
<title>{escape(title)}</title>
<rect width="900" height="{height}" fill="#0d1a25" rx="14"/>
<g font-family="Arial,sans-serif" font-size="20" fill="#eef5fa">
{''.join(marks)}
</g></svg>
"""
    (ROOT/'docs/plots'/file).write_text(svg,encoding='utf-8')


def label(x,y,text,style=''):
    return f'<text x="{x}" y="{y}" {style}>{escape(str(text))}</text>\n'


def acam():
    data = rows('acam-stacks.csv')
    colors = ['#6edcc8','#99bbfe','#fec47f']
    marks = [label(32,41,'WHT / ACAM   ·   2017-10-29   ·   F / σ')]
    for i, r in enumerate((4,6,8)):
        marks.append(label(594+i*98,41,f'● {r} px',f'fill="{colors[i]}"'))
    for tick in (0,3,6,9,12,15,18):
        y = 346-15*tick
        marks.extend([label(48,y+6,tick,'text-anchor="end" font-size="16"'),
                      f'<path stroke="#415665" d="M65 {y}H870"/>'])
    for j, band in enumerate(('r₁','g','r₂','i','r₃','z','r₄')):
        x = 118+116*j
        marks.append(label(x,378,band,'text-anchor="middle"'))
        for k,r in enumerate((4,6,8)):
            val = next(float(a['snr_sky']) for a in data if a['run']==str(j+1) and int(a['radius_px'])==r)
            h = val*15
            marks.append(f'<rect x="{x-36+25*k}" y="{346-h:.2f}" width="22" height="{h:.2f}" fill="{colors[k]}"/>')
    marks.append('<path d="M65 301H870" stroke="white" stroke-width="2" stroke-dasharray="6 5"/>')
    figure('acam.svg','WHT/ACAM · aperture signal over sky scatter · 4, 6, 8 px · dashed 3σ',400,marks)


def tails():
    data = rows('tails.csv')
    marks = [label(32,40,'GMOS-N   ·   6 × 58   ·   N / 348 (%)'),
             label(540,40,'F(tail) / F(r ≤ 6 px) →')]
    for i,angle in enumerate(range(0,360,45)):
        y = 92+i*41
        marks.append(label(70,y+25,f'{angle}°','text-anchor="end"'))
        for j,ratio in enumerate(('0','0.05','0.1','0.2','0.4','0.8')):
            x = 96+129*j
            if not i:
                marks.append(label(x+62,79,f'{100*float(ratio):.0f}%','text-anchor="middle"'))
            case = [r for r in data if r['tail_ratio']==ratio and int(r['angle_deg'])==angle]
            assert len(case)==6 and all(int(r['validation'])==58 for r in case)
            rate = sum(int(r['detections']) for r in case)/348
            shade = '#%02x%02x%02x' % tuple(round(a+(b-a)*rate) for a,b in [(24,110),(51,220),(70,200)])
            ink = '#ffffff' if rate<.4 else '#07151f'
            marks.extend([f'<rect x="{x}" y="{y}" width="125" height="37" rx="5" fill="{shade}"/>',
                          label(x+62,y+25,f'{rate*100:.1f}',f'fill="{ink}" text-anchor="middle"')])
    figure('tails.svg','GMOS-N · recovery rate by orientation and injected tail flux (%)',440,marks)


if __name__=='__main__':
    acam()
    tails()
