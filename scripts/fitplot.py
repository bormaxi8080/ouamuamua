"""Summarize the archived fits without rerunning the optional numerical pipeline."""
from pathlib import Path
from graphics import Figure, TEAL, GOLD, MUTED, OUT
from measurements import read

def make():
    f = Figure('Radial acceleration at 1 au', 'Micrometres / s²   ·   Formal ±1σ from diagonal measurement errors', 544)
    x = lambda a: 250 + (a-3.4)*305
    for i in range(7,12):
        f.line(x(i/2),110,x(i/2),361)
        f.text(x(i/2),390,str(i/2),MUTED,16,'middle')
    for i, (r, name) in enumerate(zip(read('fit/solutions.csv')[1:],['Flagged rows','All rows','Without HST','Without 703','Without 568'],strict=True)):
        a,s = float(r['A1_um_s2']),float(r['sigma_A1'])
        y = 132+51*i
        f.text(36,y+6,name)
        f.line(x(a-s),y,x(a+s),y,TEAL,3)
        f.dot(x(a),y,TEAL,6)
        f.text(947,y+6,f'{a:.3f} ± {s:.3f}',TEAL,16,'end')
    f.line(x(4.92),100,x(4.92),360,GOLD,2,True)
    f.text(36,439,'Dashed line   /   Micheli et al. (2018)   4.92 ± 0.16',MUTED)
    f.text(36,478,'Each row refits position, velocity and a radial term proportional to 1/r².',MUTED)
    Path(OUT.parent/'docs/plots').mkdir(exist_ok=True)
    f.save('../docs/plots/fit', 'Source measurements   ·   MOESM2   /   Observatory codes follow MPC   /   Common systematics excluded')

if __name__=='__main__':
    make()
