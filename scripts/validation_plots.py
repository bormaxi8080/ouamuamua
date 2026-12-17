"""Matched figures for the independent checks, generated from the same public tables as the portal."""
from math import ceil,floor
from measurements import read
from observation_plots import figure,label
from comparison_plots import plot,MID,END


def pair(slug,description,title,note,axis,ticks,panels,tick_labels=None):
    marks=[label(32,35,title),label(853,35,note,END)]
    for i,(name,keys,levels,series) in enumerate(panels):
        assert all(len(points)==len(ticks) for points in series)
        assert all(levels[0]<=y<=levels[-1] for points in series for _,y in points)
        plot(marks,46+264*i,name,keys,ticks,levels,series,tick_labels=tick_labels)
    marks.append(label(460,588,axis,MID))
    figure(slug+'.svg',description,610,marks)


def water():
    series=['diagonal','separable','joint']
    keys=['Diag','x × y × λ','Joint']
    diffs=read('validation/differences.csv')
    test=[r for r in diffs if r['part']=='test']
    ticks=list(range(1,7))
    def errors(field):
        return [list(zip(ticks,[float(r[field]) for r in test if r['method']==m])) for m in series]
    pair('noise-transfer','Paired exposure scatter before and after scaling to a disjoint interval',
         'G235H   ·   2.525–2.560 μm','N = 89','i − j',ticks,[
         ('√χ²ν',keys,[0,1,2,3],errors('scatter')),
         ('√χ²ν / √χ²ν (2.480–2.515 μm)',keys,[.7,.85,1,1.15],errors('calibrated'))],
         [r['a']+' − '+r['b'] for r in test if r['method']=='joint'])
    fits=read('validation/gls.csv')
    def params(field):
        return [[(int(r['position']),float(r[field])) for r in fits if r['method']==m] for m in series]
    pair('water-gls','Correlated noise reduces the water fit statistic more than it changes the production rate',
         'G235H   ·   H₂O   ·   GLS','N = 474','NRS2   ·   #',[1,2,3,4],[
         ('Q   ·   10²⁷ s⁻¹',keys,[.936,.942,.948,.954],params('Q27')),
         ('χ²ν',keys,[0,15,30,45],params('chi2_red'))])


def lines():
    temps=['27','34','41']
    shifts=read('validation/offsets.csv')
    def results(field):
        return [[(float(r['width_nm']),float(r[field])) for r in shifts if r['gas']=='CH3OH' and
                 r['degree']=='3' and r['T']==t] for t in temps]
    keys=[v+' K' for v in temps]
    pair('line-registration','Methanol and common wavelength offsets versus adopted line width',
         'G395H   ·   3.47–3.62 μm','N = 226','FWHM   ·   nm',[1.2,1.32,1.44],[
         ('CH₃OH   ·   δλ (nm)',keys,[.40,.42,.44,.46],results('delta_nm')),
         ('OH + CH₃OH + H₂CO   ·   δλ (nm)',keys,[.40,.42,.44,.46],results('common_nm'))])


def stars():
    points=read('validation/stars.csv')
    names=['10Lac','EtaUMa','HD93521','LamLep','MuCol']
    years=['2015','2020','2025']
    def ratios(side):
        return [[(names.index(r['star'])+1,float(r['ratio'])) for r in points if r['side']==side and
                 r['year']==year and r['tilt']=='0' and r['training']=='0'] for year in years]
    pair('swan-colour','Ratios of measured to predicted signal in five stellar fields for each sensor',
         'SOHO   ·   SWAN','CALSPEC   ·   β = 0','CALSPEC',[1,2,3,4,5],[
         ('SU+Z   ·   F / F₀',years,[.5,1,1.5,2],ratios('1')),
         ('SU−Z   ·   F / F₀',years,[.5,1,1.5,2,2.5],ratios('-1'))],
         ['10 Lac','η UMa','HD 93521','λ Lep','μ Col'])


def miri():
    records=read('validation/effective.csv')
    def curves(region):
        return [[(int(r['position']),float(r[field])) for r in records
                 if r['region']==region and r['T']=='10'] for field in ('measured','predicted')]
    pair('miri-positions','Measured and predicted integrals of the 6.391 micron feature in four exposures',
         'MIRI   ·   6.391 μm','PSG   ·   10 K','MIRI   ·   #   /   MJy nm sr⁻¹',[1,2,3,4],[
         ('r < 0.5″',['MIRI','PSG'],[0,30,60,90],curves('core')),
         ('1″ ≤ r < 1.5″',['MIRI','PSG'],[-30,-15,0,15,30],curves('ring'))])


def dust():
    cases=[r for r in read('validation/polarisation.csv') if r['order']=='10' and r['radii']=='9'
           and r['rotations']=='256' and r['fraction']=='0.5']
    panels=[]
    for shape in ('chain','tetra'):
        curves=[[(float(r['slope']),float(r[band])) for r in cases if r['shape']==shape and r['filter']=='band']
                for band in 'VR']
        values=[y for pts in curves for _,y in pts]
        lo=floor(min(values+[0]))
        step=max(.5,ceil((max(values+[0])-lo)/2)*.5)
        panels.append((shape+'   ·   P (%)',['V','R'],[lo+i*step for i in range(5)],curves))
    pair('vlt-bands','Passband polarisation versus size exponent for two silicate clusters',
         '2I   ·   FORS2   ·   18.06°','f = 0.5   ·   L = 10','s   /   n(a) ∝ a⁻ˢ',[2.5,3.5,4.5],panels)


if __name__=='__main__':
    water()
    lines()
    stars()
    miri()
    dust()
