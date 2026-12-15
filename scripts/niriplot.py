"""Aperture sensitivity, including the widest aperture where the trend reverses."""
from graphics import Figure, TEAL, GOLD, MUTED
from measurements import read


def make():
    f = Figure('Gemini North   /   NIRI     ·     2017-10-29', 'J     ·     F₂ / F₁   and   F₃ / F₁      /      Aperture radius in pixels', 545)
    data = read('photometry/niri-apertures.csv')
    x = lambda radius: 95 + 67*(radius-5)
    y = lambda ratio: 410 - 450*(ratio-.7)
    for i in range(7,14):
        f.line(86, y(i/10), 780, y(i/10))
        f.text(70,y(i/10)+5,f'{i/10:.1f}',MUTED,16,'end')
    for r in [5,7,9,12,15]:
        f.text(x(r),439,str(r),MUTED,16,'middle')
    for n,color in [('2',TEAL),('3',GOLD)]:
        rows = [r for r in data if r['stack']==n]
        ref = float(rows[0]['published_ratio'])
        f.line(86,y(ref),780,y(ref),color,2,True)
        f.text(796,y(ref)+5,'J'+n+' / J1   '+f'{ref:.3f}',color,16)
        prev = None
        for r in rows:
            point = (x(int(r['radius_px'])),y(float(r['ratio_to_first'])))
            if prev:
                f.line(*prev,*point,color,2)
            f.dot(*point,color,6)
            prev = point
    f.text(36,479,'Dashed   /   Bannister et al. (2017)     ·     Points   /   Instrumental aperture sums',MUTED)
    f.save('../docs/plots/niri','Col-OSSOS   ·   Reduced stacks    /    Shared denominator    /    No absolute calibration')


if __name__=='__main__':
    make()
