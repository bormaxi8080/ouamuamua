"""Paired C86 checks for both book editions. All values come from the public tables."""
from measurements import read
from visit_plots import paired


def generate():
    spectra = [r for r in read('methane/replay.csv') if r['gas']=='CH3D' and 103<=int(r['i'])<=107]
    paired('methane-ethane','CH₃D   ·   3I/ATLAS   ·   μJy',
           'A   −   C₂H₆   =   B',[r['i'] for r in spectra],list(range(180,251,10)),
           [[float(r[k]) for k in ('notebook','flux')] for r in spectra],['●  A','■  B'])
    slopes = read('methane/slopes.csv')
    paired('methane-slope','SMP LMC 58   ·   H I   ·   Δv / Δλ',
           '10 → 5    /    8 → 5    ·    km s⁻¹ μm⁻¹',['1','2','3','4'],[0,2,4,6,8,10],
           [[float(r['local_kms_um']) for r in slopes if r['mode']==mode]
            for mode in ('linear','wide','curve','weighted')],['●  1125','■  1492'])
    fits = [r for r in read('methane/sensitivity.csv') if r['mode']=='archive' and r['wave']=='full']
    paired('methane-edge','3I/ATLAS   ·   D/H   ·   %',
           'CH₃D   ·   3.320–3.328 μm',['2','3','4'],[3.15,3.2,3.25,3.3,3.35,3.4],
           [[float(r['dh_pct']) for r in fits if r['degree']==d and r['mask']!='soft']
            for d in '234'],['●  76 λ','■  64 λ'])


if __name__ == '__main__':
    generate()
