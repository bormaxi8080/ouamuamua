"""Print companions to the six coma experiments, using archived results only."""
from datetime import date
from measurements import read
from observation_plots import figure, label
from comparison_plots import plot, COLORS, MID, END


def water():
    rows=read('retrieval/spaxels.csv')
    colors=['#22385b','#27587c','#28818a','#3ba796','#86cab3','#f3dd8a','#ffad50','#e66b36']
    marks=[label(30,33,'3I   ·   JWST / G235H   ·   2025-12-22   ·   Δx = Δy = 0.1″')]
    for j,(key,unit,limits) in enumerate([('T_K','T (K)',[9,12,15,18,21,24,27]),
        ('N18','N (10¹⁸ m⁻²)',[.3,.5,.7,.9,1.2,1.5,2]),('opr','OPR',[2,2.3,2.5,2.7,2.9,3.1,3.5])]):
        start=35+292*j
        marks.append(label(start+123,72,unit,MID))
        for r in rows:
            x=start+7*(17+int(r['x']))
            y=89+7*(17-int(r['y']))
            fill=colors[sum(float(r[key])>=n for n in limits)]
            marks.append(f'<rect x="{x}" y="{y}" width="7" height="7" fill="{fill}"/>')
        marks.append(f'<circle cx="{start+122.5}" cy="211.5" r="70" stroke="white" fill="none" stroke-dasharray="4 3"/>')
        for i,c in enumerate(colors):
            marks.append(f'<rect x="{start+i*31}" y="350" width="31" height="13" fill="{c}"/>')
        for i,n in enumerate(limits):
            marks.append(label(start+31*(i+1),385,n,MID+' font-size="16"'))
    figure('spin-water.svg','3I · G235H · temperature, column and ortho to para ratio within 1.8 arcsec',405,marks)


def methane():
    rows=read('retrieval/joint.csv')
    marks=[label(32,35,'3I   ·   CH₄ + CH₃D   ·   D/H (%)   ·   p16–p84'),label(841,35,'C86   3.18 ± 0.30',END)]
    def y(x):return 280-58*(float(x)-2.5)
    marks.append(f'<rect x="77" y="{y(3.48)}" width="770" height="{.6*58}" fill="#455567"/>')
    for tick in (3,4,5,6):
        marks.extend([label(61,y(tick)+6,tick,END),f'<path stroke="#637385" d="M77 {y(tick)}H847"/>'])
    for i,r in enumerate(rows):
        x=126+i*82
        color=COLORS[i%3]
        marks.extend([f'<path stroke="{color}" stroke-width="3" d="M{x} {y(r["p16"])}V{y(r["p84"])}"/>',
                      f'<circle cx="{x}" cy="{y(r["DH_pct"])}" r="6" fill="{color}"/>',
                      label(x,301,str(round(float(r['floor'])*100))+'%',MID)])
        if i%3==1:marks.append(label(x,335,'n = '+r['degree'],MID))
    figure('joint-dh.svg','3I · methane D/H by polynomial degree and added CH₄ uncertainty',356,marks)


def blur():
    rows=sorted([r for r in read('retrieval/blur.csv') if r['length_km']=='0'],key=lambda r:float(r['um']))
    marks=[]
    plot(marks,8,'3I · MIRI · I / I₀',['MIRI','τ → 0','τ = 3'],list(range(10)),[0,.3,.6,.9,1.2],
         [[(i,float(r[k])) for i,r in enumerate(rows)] for k in ['measured','thin','tau3']],
         5.5,[r['um'] for r in rows])
    marks.append(label(464,289,'λ (μm)  ·  2025-12-27   /   2025-12-16',MID))
    figure('star-blur.svg','3I · ten MIRI features with empirical blurring on HD 163466',310,marks)


def hydrogen():
    rows=[r for r in read('retrieval/hydrogen.csv') if r['history']=='power']
    marks=[]
    series=[[((date.fromisoformat(r['date'])-date(2025,11,1)).days,float(r[key])) for r in rows]
            for key in ('published','pressure','kappa')]
    plot(marks,8,'3I · SWAN · Q (10²⁸ s⁻¹)',['Tan et al.','κ = 1','κ = 1.28'],
         list(range(10,51,5)),list(range(7)),series,44)
    marks.append(label(465,290,'Δt (d)   ·   0 = 2025-11-01   /   44 = 2025-12-15',MID))
    figure('swan-scale.svg','3I · SWAN power law and absolute scale sensitivity',309,marks)


def dust():
    rows=read('retrieval/orientations.csv')
    marks=[label(32,34,'2I   ·   α = 18.06°   ·   P (%)   ·   f = 0.05')]
    for j,band in enumerate(['V','R']):
        subset=[r for r in rows if r['fraction']=='0.05' and r['band']==band]
        top=46+j*260
        series=[[(float(r['radius_um']),float(r['sample1024'])) for r in subset if r['shape']==shape]
                for shape in ('chain','tetra')]
        obs=-1.05 if j==0 else -.82
        series.append([(.04,obs),(.28,obs)])
        levels=[-3,-2,-1,0,1,2,3,4]
        plot(marks,top,band,['○○○○','△ + ○','VLT'],[.04,.08,.12,.16,.20,.28],levels,series)
    marks.append(label(460,597,'a (μm)',MID))
    figure('dust-clusters.svg','2I · linear chain and tetrahedron at 1,024 orientations',617,marks)


if __name__=='__main__':
    water()
    methane()
    blur()
    hydrogen()
    dust()
