"""FORS2 print and offline figures derived from detector measurements."""
from math import sqrt
from comparison_plots import COLORS, MID, END, plot
from measurements import read
from observation_plots import figure, label


def pair():
    maps = [r for r in read('fors/maps.csv') if r['band']=='V' and r['i']=='1']
    pos = read('fors/positions.csv')[0]
    assert pos['band']=='V' and pos['i']=='1'
    low = min(float(pos[k+'left']) for k in 'oe')
    colors = ['#101b30','#183455','#1d5075','#226e84','#328c8d','#56a88b','#95c47d','#d6d574','#ffeb96','#fff8d8']
    marks = [label(450,35,'2I   ·   FORS2   /   CHIP1   /   V   /   03:02:33 UTC   /   0°',MID)]
    for k,x0,y0 in [('o',78,167.5),('e',493,76.5)]:
        paths = ['']*len(colors)
        for row in maps:
            if row['beam']!=k:
                continue
            for i in range(41):
                c = sqrt(max(0,(float(row['c'+str(i)])-low)/6000))
                paths[min(9,int(c*10))]+=f'M{x0+8*i} {56+8*(20-int(row["y"]))}h8v8h-8Z'
        for path,color in zip(paths,colors):
            if path:
                marks.append(f'<path fill="{color}" d="{path}"/>')
        x = x0+164+4*(float(pos[k+'x'])-1023.5)
        y = 220-4*(float(pos[k+'y'])-y0)
        for stroke,width in [('#000',5),('#fff',2)]:
            marks.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="32" stroke="{stroke}" stroke-width="{width}" fill="none"/>')
        marks.append(label(x0+164,414,f'{k}   ·   y = {float(pos[k+"y"]):.2f} px',MID))
    for i,col in enumerate(colors):
        marks.append(f'<rect x="{276+35*i}" y="438" width="35" height="17" fill="{col}"/>')
    marks.extend((label(261,453,f'{low:.0f}',END),label(640,453,f'{low+6000:.0f} ADU')))
    figure('fors-pair.svg','FORS2 · V · 2I · o / e · r = 8 px',478,marks)


def standards():
    rows = read('fors/standards.csv')
    marks = []
    for i,b in enumerate('VR'):
        data = [[(int(r['radius']),float(r['excess'])) for r in rows if r['star']==s and r['band']==b]
                for s in ('WD','Vela')]
        plot(marks,9+i*254,f'2I   /   {b}   ·   100 (g − 1)   /   %',['WD','Vela'],[6,8,10,12,14,16],
             [-.4,0,.4,.8,1.2],data,cursor=8)
    marks.append(label(450,553,'r   /   px',MID))
    figure('fors-standards.svg','FORS2 · WD 1620-391 / Vela1 95',576,marks)


def growth():
    rows = read('fors/growth.csv')
    refs = read('fors/geometry.csv')
    marks = []
    for i,b in enumerate('VR'):
        subset = [r for r in rows if r['band']==b and r['sky']=='left' and r['method']=='wd']
        data = [[(int(r['radius']),float(r[key])) for r in subset] for key in ('pr','nq')]
        level = float(next(r['observed'] for r in refs if r['band']==b))
        data.append([(4,level),(36,level)])
        plot(marks,10+260*i,f'2I   /   {b}   ·   %',['Pᵣ','NQ','Tab. 1'],[4,8,12,16,20,24,28,32,36],
             [-1.2,-.8,-.4,0,.4],data,cursor=8)
    marks.append(label(450,562,'r   /   px',MID))
    figure('fors-growth.svg','FORS2 · 2I · P / NQ',588,marks)


def sky():
    rows = read('fors/scan.csv')
    marks = [label(32,36,'2I   ·   Pᵣ   /   %   ·   r = 8 px'),label(640,36,'●   V',f'fill="{COLORS[0]}"'),
             label(770,36,'■   R',f'fill="{COLORS[1]}"')]
    for j in range(7):
        y = 62+35*j
        marks.extend([label(75,y+6,f'{-j/5:g}',END),f'<path stroke="#485c68" d="M90 {y}H850"/>'])
    for i,b in enumerate('VR'):
        quiet = [r for r in rows if r['band']==b and r['radius']=='8' and r['quiet']=='1']
        assert len(quiet)==11
        for r in quiet:
            x = 131+67*(int(r['rank'])-1)+14*i
            y = 62-175*float(r['pr'])
            if i:
                marks.append(f'<rect x="{x-5}" y="{y-5:.2f}" width="10" height="10" fill="{COLORS[i]}"/>')
            else:
                marks.append(f'<circle cx="{x}" cy="{y:.2f}" r="6" fill="{COLORS[i]}"/>')
                marks.append(label(x+7,303,r['rank'],MID))
    marks.append(label(450,346,'σ   ↑     ·     11 / 54',MID))
    figure('fors-sky.svg','FORS2 · 2I · P · 11 / 54',370,marks)


if __name__=='__main__':
    pair()
    standards()
    growth()
    sky()
