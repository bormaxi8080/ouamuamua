"""Print and web counterparts of the systematic uncertainty experiments."""
from math import log10,ceil
from statistics import median
from measurements import read
from observation_plots import figure,label
from comparison_plots import plot,MID,END,COLORS


def shifts():
    data=read('systematics/shifts.csv')
    marks=[label(32,35,'3I   ·   CH₄ + CH₃D   ·   91 λ'),label(853,35,'Δλ = 0.665 nm',END)]
    for i,key in enumerate(['linear','pchip']):
        curves=[[(float(r['pixel']),float(r['DH_pct'])) for r in data
                 if r['method']==key and r['species']=='all' and r['floor']==v] for v in ('0','0.02','0.05')]
        plot(marks,46+264*i,('Linear' if not i else 'PCHIP')+'   ·   D/H (%)',['0%','2%','5%'],
             [-.5,-.25,0,.25,.5],[3.6,4,4.4,4.8,5.2],curves)
    marks.append(label(460,588,'δλ / Δλ',MID))
    figure('blend-offsets.svg','Methane D/H for shifted contaminants at three model error levels',610,marks)


def swan():
    data=read('systematics/profiles.csv')
    marks=[label(32,35,'SWAN   ·   TD-1   ·   θ < 0.5°'),label(853,35,'N = 25 + 25',END)]
    for i,side in enumerate(('1','-1')):
        curves=[[(int(r['pixel']),float(r['median'])) for r in data
                 if r['side']==side and r['year']==year and r['lo']=='0'] for year in ('2015','2025')]
        plot(marks,46+264*i,('SU+Z' if not i else 'SU−Z')+'   ·   I / Iₘₐₓ',['2015','2025'],
             [0,4,8,12,16,20,24],[.4,.6,.8,1],curves)
    marks.append(label(460,588,'i',MID))
    figure('swan-decade.svg','Normalised central response for each SWAN detector element in two seasons',610,marks)


def miri():
    data=read('systematics/transfer.csv')
    marks=[label(32,35,'3I   ·   MIRI   ·   1–1.5″ / 0–0.5″'),label(853,35,'b = 0.30 km/s',END)]
    for i,um in enumerate(('6.117','6.391')):
        cases=[r for r in data if r['nodes']=='192' and r['um']==um and r['b_kms']=='0.3']
        curves=[[(int(r['km']),float(r[k])) for r in cases] for k in ['observed','proxy','ratio']]
        plot(marks,46+264*i,um+' μm   ·   I₂ / I₁',['MIRI','2.11','2.13'],[0,500,1000,1500,2000],
             ([.2,.3,.4,.5,.6] if not i else [0,.3,.6,.9,1.2]),curves)
    marks.append(label(460,588,'ℓ (km)',MID))
    figure('expanding-water.svg','Measured ratios, saturation proxy and velocity-resolved model by release scale',610,marks)

    data=read('systematics/neighbors.csv')
    marks=[label(32,35,'HITRAN   ·   6.391 ± 0.004 μm'),label(853,35,'FWHM = 2 nm',END)]
    gases=['H2O','CH4','SO2','NH3','H2CO']
    labels=['H₂O','CH₄','SO₂','NH₃','H₂CO']
    for k,level in enumerate(range(-26,-17,2)):
        y=295-k*50
        marks.extend([label(72,y+6,level,END),f'<path stroke="#53687a" d="M86 {y}H852"/>'])
    marks.append(label(32,69,'log₁₀ S   ·   cm / molecule'))
    for i,temp in enumerate(['10','50','100']):
        color=COLORS[i]
        marks.append(label(472+144*i,69,temp+' K',f'fill="{color}"'))
        for j,gas in enumerate(gases):
            row,=[r for r in data if r['T_K']==temp and r['response']=='G' and r['width_nm']=='2' and r['gas']==gas]
            x=160+151*j
            height=25*(log10(float(row['strength']))+26)
            assert 0<height<200
            marks.append(f'<rect x="{x-45+i*31}" y="{295-height}" width="28" height="{height}" fill="{color}"/>')
            if not i:marks.append(label(x,326,labels[j],MID))
    figure('nearby-lines.svg','Temperature dependence of integrated absorption strengths for five candidate species',350,marks)


def water():
    data=read('systematics/uncertainty.csv')
    marks=[label(32,35,'3I   ·   G235H   ·   128 × 4'),label(853,35,'ρ ≤ 1″',END)]
    for i,name in enumerate(['sdQ','sdOPR']):
        curves=[]
        for method in ('drizzle','emsm','msm'):
            series=[]
            for j,kind in enumerate(('diagonal','space','spectrum','both')):
                values=[float(r[name]) for r in data if r['kernel']==method and r['kind']==kind]
                if j==0:base=values
                series.append((j,median(x/y for x,y in zip(values,base))))
            curves.append(series)
        mx=max(y for c in curves for x,y in c)
        step=ceil(mx)/4
        plot(marks,46+264*i,('Q' if i==0 else 'OPR')+'   ·   σ / σ₀',['Drizzle','EMSM','MSM'],
             [0,1,2,3],[k*step for k in range(5)],curves,tick_labels=['σ₀','x, y','λ','x, y, λ'])
    figure('cube-errors.svg','Median uncertainty inflation across four pointings by gridding and covariance',578,marks)


def grains():
    rows=[r for r in read('systematics/bands.csv') if r['slope']=='2.5' and r['fraction']=='0.5']
    marks=[label(32,35,'2I   ·   18.06°   ·   s = 2.5   ·   f = 0.50'),label(853,35,'4 × 1 024',END)]
    labels=['C 0%','C 25%','T 0%','T 25%']
    for i,key in enumerate('VR'):
        groups=[sorted([r for r in rows if r['weight']==w],key=lambda r:(r['shape'],r['carbon'])) for w in ['nodes','interval']]
        vlt=[-1.05,-.82][i]
        top=46+264*i
        values=[float(r[k+key]) for g in groups for r in g for k in ('min','max')]+[vlt,0.]
        lo,hi=-ceil(-min(values)),ceil(max(values))
        def y(value):return top+213-156*(value-lo)/(hi-lo)
        marks.append(label(32,top+30,key+'   ·   P (%)'))
        for j,name in enumerate(['1','Δa','VLT']):
            marks.append(label(472+144*j,top+30,name,f'fill="{COLORS[j]}"'))
        for k in range(5):
            t=lo+(hi-lo)*k/4
            marks.extend([label(74,y(t)+6,f'{t:g}',END),f'<path stroke="#53687a" d="M86 {y(t)}H852"/>'])
        marks.append(f'<path stroke="{COLORS[2]}" stroke-dasharray="7 5" stroke-width="2" d="M86 {y(vlt)}H852"/>')
        for j,group in enumerate(groups):
            for k,r in enumerate(group):
                x=167+k*194
                if not j:marks.append(label(x,top+243,labels[k],MID))
                x+=16*(2*j-1)
                a,b,c=[y(float(r[p+key])) for p in ['min','max','']]
                marks.append(f'<path stroke="{COLORS[j]}" stroke-width="3" d="M{x} {a}V{b}"/>')
                marks.append(f'<circle cx="{x}" cy="{c}" r="5" fill="{COLORS[j]}"/>')
    figure('dust-weights.svg','Two size weighting rules and ranges across four independent orientation sequences',578,marks)


if __name__=='__main__':
    shifts()
    swan()
    miri()
    water()
    grains()
