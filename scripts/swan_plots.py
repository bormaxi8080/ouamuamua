"""Print counterparts to the four SWAN experiments."""
from measurements import read
from comparison_plots import COLORS, MID, plot
from observation_plots import figure, label
from visit_plots import paired


def skies():
    fields = [r for r in read('swan/examples.csv') if r['date'].startswith('2020') and r['side']=='1']
    cat = read('swan/td1.csv')
    marks = [label(450,35,'SWAN   ·   SU+Z   ·   '+fields[0]['date']+'      /      TD-1   ·   156.5 nm',MID)]
    for cx,star,title in [(225,'10Lac','10 Lac'),(675,'EtaUMa','η UMa')]:
        subset = [r for r in fields if r['star']==star]
        near = [r for r in cat if r['star']==star and r['target']=='0' and float(r['r'])<=4 and float(r['f1565'] or 0)>0]
        marks.append(label(cx,74,title+'   ·   n = '+str(len(subset)),MID))
        def xy(p):
            return cx+37*float(p['east']),247-37*float(p['north'])
        for radius in [2,2.5,4]:
            dash = 'none' if radius==2 else '5 4'
            marks.append(f'<circle cx="{cx}" cy="247" r="{radius*37}" fill="none" stroke="#aab8c6" stroke-dasharray="{dash}"/>')
        for r in subset:
            x,y = xy(r)
            marks.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="2.2" fill="{COLORS[0]}"/>')
        for r in sorted(near,key=lambda t:-float(t['f1565']))[:3]:
            x,y = xy(r)
            marks.append(f'<rect x="{x-5:.2f}" y="{y-5:.2f}" width="10" height="10" fill="{COLORS[1]}" stroke="#0d1a25"/>')
        marks.append(f'<path d="M{cx-9} 247h18 M{cx} 238v18" stroke="white" stroke-width="3"/>')
    marks.extend([label(102,435,'●  SWAN',f'fill="{COLORS[0]}"'),label(282,435,'■  TD-1',f'fill="{COLORS[1]}"'),
                  label(479,435,'2°    /    2.5–4°      ·      E →     N ↑')])
    figure('swan-rays.svg','SWAN · 10 Lac, η UMa · TD-1',457,marks)


def generate():
    skies()
    sample = [r for r in read('swan/comparison.csv') if r['width']=='0.75' and r['star']=='10Lac'
              and r['correction']=='flat' and r['model']=='uv1565']
    sample.sort(key=lambda r:(r['year'],-int(r['side'])))
    paired('swan-held','10 Lac   ·   σ = 0.75°   ·   156.5 nm','RMS   /   RMS₀     ·     F   /   F₀',
           [r['year'][2:]+(' +Z' if r['side']=='1' else ' −Z') for r in sample],
           [.75,.85,.95,1.05,1.15,1.25],
           [[float(r[k]) for k in ('test_ratio','ratio')] for r in sample],['●  RMS','■  F'],1)
    values = [r for r in read('swan/history.csv') if r['method']=='aperture']
    marks = []
    plot(marks,10,'SWAN   ·   G₂₀₁₅ / G   ·   %',['SU+Z','SU−Z'],[2015,2020,2025],[50,75,100],
         [[(int(r['year']),100*float(r['relative'])) for r in values if r['side']==s] for s in ('1','-1')])
    figure('swan-history.svg','SWAN · 2015–2025 · %',278,marks)
    values = [r for r in read('swan/scenarios.csv') if r['source']=='EXIS']
    def curve(key,method):
        return [(int(r['date'][-2:])+30*int(r['date'][5:7]=='12'),float(r[key])) for r in values if r['method']==method]
    marks = []
    plot(marks,10,'Q(H₂O)   ·   10²⁸ s⁻¹   ·   EXIS',['Tan et al.','3.2 / 4.1','2°'],
         [13,20,27,34,41,47],[0,2,4,6],[curve('published','map'),curve('Q28','paper'),curve('Q28','aperture')],
         tick_labels=['11-13','11-20','11-27','12-04','12-11','12-17'])
    figure('swan-lyalpha.svg','3I/ATLAS · 2025 · SWAN · Lyα',278,marks)


if __name__=='__main__':
    generate()
