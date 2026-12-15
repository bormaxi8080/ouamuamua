"""Plot reported photometry and residuals without refitting the orbit."""
import csv
import math
from pathlib import Path
from graphics import Figure, TEAL, RED, BLUE, MUTED

DATA = Path(__file__).resolve().parents[1] / 'data'


def read(path):
    with (DATA / path).open(encoding='utf-8') as stream:
        return list(csv.DictReader(stream))


def photometry():
    data = read('photometry/bannister.csv')
    r = [d for d in data if d['filter'] == 'r_G0303']
    a, b = r[0], r[-1]
    dt = (float(b['mjd']) - float(a['mjd']))*1440
    ratio = 10**(0.4*(float(a['mag'])-float(b['mag'])))
    error = ratio * 0.4 * math.log(10) * math.hypot(float(a['sigma_mag']), float(b['sigma_mag']))
    print(f"GMOS-N r: {dt:.2f} minutes, flux ratio {ratio:.3f} +/- {error:.3f}")
    fig = Figure("A moving point of light   /   29 Oct 2017",
                 "Reported magnitudes with uncertainties   ·   Brighter is higher   ·   Independent clocks per panel", 580)
    y = lambda mag: 160 + (mag - 20.8)*105
    colors = {'r': RED, 'g': TEAL, 'J': BLUE, 'i': BLUE}
    for left, label, subset in [(96, 'Gemini North', data[:9]), (552, 'WHT', data[9:])]:
        start = float(subset[0]['mjd'])
        fig.text(left, 123, label, bold=True, size=19)
        fig.text(left+156, 123, f'MJD {start:.5f} + minutes', MUTED, 14)
        for i in range(42, 48):
            fig.line(left, y(i/2), left+360, y(i/2))
            fig.text(left-11, y(i/2)+5, f'{i/2:.1f}', MUTED, anchor='end')
        for m in range(0,101,20):
            fig.text(left+m*3.6, 495, m, MUTED, anchor='middle')
        for d in subset:
            x = left + (float(d['mjd'])-start)*1440*3.6
            mid = y(float(d['mag']))
            err = float(d['sigma_mag'])*105
            band = d['filter'][0]
            color = colors[band]
            fig.line(x, mid-err, x, mid+err, color, 2)
            for edge in (mid-err, mid+err):
                fig.line(x-4, edge, x+4, edge, color, 1.6)
            fig.dot(x,mid,color,4.4,band=='g')
            fig.text(x, mid-err-10, band, color, 16, 'middle', True)
    fig.text(96, 530, 'GMOS-N   g, r     /     NIRI   J', MUTED)
    fig.text(552, 530, 'ACAM   g, r, i', MUTED)
    fig.save('photometry', 'Bannister et al. (2017), Table 1  ·  14 measurements  ·  No cross-filter or inter-instrument calibration applied')


def residuals():
    data = [d for d in read('astrometry/residuals.csv') if d['accept']=='1']
    fig = Figure("Astrometry   /   The same positions, two orbit models",
                 f"Signed residuals divided by coordinate uncertainty   ·   {len(data)} rows with Accept = 1   ·   Source workbook", 620)
    for left,key,title,color in [(86,'ab','Gravity only',RED),(557,'cd','With radial acceleration',TEAL)]:
        fig.text(left,122,title,color,19,bold=True)
        scale = 13.5
        x = lambda z: left+169+z*scale
        y = lambda z: 319-z*scale
        for v in (-12,-9,-6,-3,0,3,6,9,12):
            fig.line(x(-12),y(v),x(12),y(v),MUTED if v==0 else '#e3eaf0')
            fig.line(x(v),y(-12),x(v),y(12),MUTED if v==0 else '#e3eaf0')
            fig.text(x(v),507,v,MUTED,14,'middle')
            fig.text(left-4,y(v)+4,v,MUTED,14,'end')
        fig.text(left-4,141,'Dec / σ',MUTED,14)
        pts = [(float(r[key+'_ra']),float(r[key+'_dec'])) for r in data]
        if any(max(abs(a), abs(b)) > 12 for a, b in pts):
            raise ValueError('Residual outside axis limits')
        for a,b in pts:
            fig.dot(x(a),y(b),color,3.2)
        count = sum(max(abs(a),abs(b)) > 3 for a,b in pts)
        print(key, 'above 3 sigma:', count, 'coordinate RMS:', math.sqrt(sum(a*a+b*b for a,b in pts)/len(pts)/2))
        fig.text(x(0),535,'RA × cos(Dec) / σ',MUTED,16,'middle')
        fig.text(left,570,f'{count} rows beyond ±3σ on either axis',color,17,bold=True)
    fig.save('residuals', 'Micheli et al. (2018)  ·  Source workbook MOESM2, sheets ab and cd  ·  Diagnostic of supplied residuals, no independent fit')


if __name__ == '__main__':
    photometry()
    residuals()
