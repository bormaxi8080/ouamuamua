"""Language-neutral print figures for the thermal and photometric comparisons."""
from observation_plots import figure, label
from measurements import read

MINT, GOLD, BLUE = '#6edcc8','#fec47f','#99bbfe'
END, MID = 'text-anchor="end"', 'text-anchor="middle"'


def ice():
    data = read('physics/heating.csv')
    marks = [label(32,40,'1I   /   T (K)    ·    z = 1 m'),
             label(480,40,'k = 0.01',f'fill="{MINT}"'),
             label(640,40,'0.1',f'fill="{GOLD}"'),label(710,40,'W / (m · K)')]
    x = lambda i: 78+780*i/616
    y = lambda v: 318-float(v)
    marks.append(f'<rect x="{x(296):.1f}" y="78" width="{858-x(296):.1f}" height="240" fill="#1a3142"/>')
    for t in [25,80,110,160,210]:
        marks.extend([label(61,y(t)+6,t,END),f'<path d="M78 {y(t)}H858" stroke="#607583" stroke-dasharray="6 5"/>'])
    for k,color in [('0.01',MINT),('0.1',GOLD)]:
        series = [r for r in data if r['k']==k]
        points = ' '.join(f"{x(i):.1f},{y(r['T1_K']):.2f}" for i,r in enumerate(series))
        marks.append(f'<polyline points="{points}" fill="none" stroke="{color}" stroke-width="4"/>')
        for i,align in [(0,''),(156,MID),(296,MID),(616,END)]:
            if k=='0.01':
                marks.append(label(x(i),348,series[i]['time_tdb'][:10],align))
    figure('heating.svg','1I · temperature at 1 m · two conductivities · shaded 80-day interval',370,marks)


def spin():
    rows = read('physics/skill.csv')
    marks = [label(28,43,'RMSE  /  mag'),label(318,43,'○',f'fill="{BLUE}" font-size="30"'),
             label(410,43,'Lambert',f'fill="{MINT}"'),label(584,43,'Lommel–Seeliger',f'fill="{GOLD}"')]
    for tick in range(5):
        y = 310-56*tick
        marks.extend([label(63,y+6,f'{tick/10:.1f}',END),f'<path d="M78 {y}H870" stroke="#425968"/>'])
    for j,r in enumerate(rows):
        x = 158+106*(j%3)+397*(j//3)
        h = float(r['rmse_mag'])*560
        marks.extend([f'<rect x="{x-37}" y="{310-h:.2f}" width="74" height="{h:.2f}" fill="{[BLUE,MINT,GOLD][j%3]}"/>',
                      label(x,round(301-h,2),f'{h/560:.3f}',MID)])
    marks.extend([label(264,347,'HST   ·   V   ·   2017-11-22',MID),
                  label(661,347,'CFHT   ·   w   ·   2017-11-23',MID)])
    figure('forecast.svg','Test RMSE in magnitudes · sphere, Lambert and Lommel–Seeliger',370,marks)


if __name__=='__main__':
    ice()
    spin()
