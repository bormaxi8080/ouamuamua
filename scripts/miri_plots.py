"""Print and offline counterparts of the shared MRS footprint, response and transfer."""
from measurements import read
from observation_plots import figure,label
from comparison_plots import plot,MID,END,COLORS


def coverage():
    marks=[label(32,34,'3I / ATLAS   ·   MIRI   ·   6.391 μm'),label(859,34,'N ↑   E ←',END)]
    cells=[r for r in read('miri/tiles.csv') if r['anchor']=='peak']
    rows=[r for r in read('miri/overlap.csv') if r['samples']=='16' and r['line']=='6.391'
          and r['sky']=='both' and r['anchor']=='peak']
    for i,r in enumerate(r for r in rows if r['mask']=='own'):
        left=34+214*i
        marks.append(label(left+96,72,f"#{i+1}   ·   {100*float(r['f_ring']):.1f}%",MID))
        for cell in cells:
            x=left+8*(23-int(cell['col']))
            y=88+8*(23-int(cell['row']))
            for key,color in [('total','#34485c'),('p'+r['position'],COLORS[1]),('common',COLORS[0])]:
                width=int(cell[key])/32
                if width:marks.append(f'<rect x="{x}" y="{y}" width="{width:.2f}" height="7.7" fill="{color}"/>')
    curves=[[(int(r['position']),float(r['difference'])) for r in rows if r['mask']==m] for m in ['common','own']]
    plot(marks,298,'ΔI   ·   MJy nm / sr',['∩ 1–4','1, 2, 3, 4'],[1,2,3,4],[-100,-75,-50,-25,0,25],curves)
    marks.append(label(450,580,'1.0–1.5″   −   0–0.5″   /   #',MID))
    figure('miri-shared.svg','Sky coverage and the change in annulus minus core brightness on the intersection',604,marks)


def profile():
    marks=[label(32,36,'MIRI   ·   H I 13–7   ·   6.29761 μm'),label(856,36,'SMP LMC 058',END)]
    rows=[r for r in read('miri/features.csv') if r['line']=='H13-7']
    curves=[[(1000*(float(r['um'])-float(r['reference_um'])),float(r['flux_mJy'])) for r in rows
             if r['visit']==v and abs(float(r['um'])-float(r['reference_um']))<=.007] for v in '123']
    assert all(28<=y<=39 for points in curves for _,y in points)
    plot(marks,48,'Fν (mJy)   /   Δλ (nm)',['001','002','003'],[-7,-3.5,0,3.5,7],[28,31,34,37,40],curves)
    trials=[r for r in read('miri/forecast.csv') if r['mode']=='nebula' and r['T']=='10' and r['region']=='ring' and r['anchor']=='peak']
    curves=[[(int(r['position']),float(r[k])) for r in trials] for k in ('measured','predicted')]
    plot(marks,324,'6.391 μm   ·   MJy nm / sr',['MIRI','PSG'],[1,2,3,4],[-20,-10,0,10,20,30],curves)
    marks.append(label(450,602,'1.0–1.5″   /   #   ·   FWHM = 1.854 nm',MID))
    figure('miri-predict.svg','Independent reference line and annular water predictions from two training bands',628,marks)


def quench():
    marks=[label(32,36,'3I / ATLAS   ·   H₂O   ·   6.391 μm'),label(852,36,'k = 10⁻⁹ cm³ s⁻¹',END)]
    rows=[r for r in read('miri/excitation.csv') if r['nodes']=='128' and r['rate']=='1e-09']
    curves=[[(int(r['km']),float(r['ratio'])) for r in rows if r['frame']==f] for f in ['full','peak','track']]
    plot(marks,44,'I₂ / I₁',['100%','∩ Fν','∩ FITS'],[0,500,1000,1500,2000],[.2,.3,.4,.5,.6],curves)
    marks.append(label(450,324,'d (km)',MID))
    figure('miri-quench.svg','Predicted annular to central ratios for three water production scales and three masks',348,marks)


if __name__=='__main__':
    coverage()
    profile()
    quench()
