"""Render the numerical stacks and aperture-normalized radial profiles."""
import csv
from math import asinh
from statistics import median
from graphics import Figure, MUTED, TEAL, RED
from measurements import read, DATA

f=Figure("Gemini North   /   GMOS   ·   29 Oct 2017",
         "Three tracked exposures per filter   ·   Median of normalized images   ·   41 × 41 pixels", 840)
for left,band in [(90,'r'), (550,'g')]:
    f.text(left,119,band+'   /   3 × 300 s',size=19,bold=True)
    with (DATA/f'gmos/stack-{band}.csv').open() as stream:
        for j,row in enumerate(csv.reader(stream)):
            for i,v in enumerate(row):
                a=int(max(0,min(255,45+45*asinh(float(v)*1300))))
                f.elements.append(f'<rect x="{left+8*i}" y="{135+8*j}" width="8" height="8" fill="rgb({a},{a},{a})"/>')
    x=lambda i:left+20*i
    y=lambda v:700-32*asinh(v*1000)
    for t in (0,.001,.01,.05):
        f.line(left,y(t),left+310,y(t))
        f.text(left-7,y(t)+5,str(t),MUTED,13,'end')
    for i in range(0,16,3):
        f.text(x(i),760,i,MUTED,14,'middle')
    for path,color in [('psf',RED),('profiles',TEAL)]:
        rows=[r for r in read('gmos/'+path+'.csv') if r['filename'][-9:-5] in
              ({'0042','0073','0044','0045','0071'} if band=='r' else {'0043','0074','0046','0047','0070'})]
        f.curve([(x(i),y(median(float(row[f'r{i}']) for row in rows))) for i in range(16)],color,path=='psf')
    f.text(left,508,'Median pixel / aperture flux   ·   asinh scale',MUTED,15)
f.text(90,793,'1I   /   object',TEAL,bold=True)
f.text(316,793,'Stars   /   sidereal frames',RED,bold=True)
f.text(722,793,'Radius in pixels',MUTED)
f.save('../docs/plots/gmos','GN-2017B-DD-8   ·   Col-OSSOS / CANFAR   ·   Camera axes   ·   Differential counts, no absolute calibration')
