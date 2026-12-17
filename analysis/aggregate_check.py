"""Recheck the two withheld optical bands with a denser orientation grid."""
import argparse
from pathlib import Path
from aggregate import WAVE, RADIUS, material, optics, rows, save


def validate(file):
    m=material(file)
    grid=rows('retrieval/aggregate.csv')
    phase=rows('retrieval/phase.csv')
    for shape in ('chain','tetra'):
        for a in RADIUS:
            print(shape,a,flush=True)
            def match(r):
                return r['shape']==shape and float(r['radius_um'])==a and r['coupled']=='1'
            for band in ('V','R'):
                lam=WAVE[band]
                r,=[r for r in phase if match(r) and r['band']==band and r['phase_deg']=='18.06']
                out=optics(shape,a,m(lam),lam,[18.06],8,10)
                for entry in filter(match,grid):
                    f=float(entry['fraction'])
                    s,p=[f*out[i,0]+(1-f)*float(r[k]) for i,k in ((1,'s_large'),(3,'p_large'))]
                    before=float(entry['P'+band+'18_06'])
                    after=100*(s-p)/(s+p)
                    yield [shape,a,f,band,before,after,int(before*after<0)]


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('silicate',type=Path)
    save('orientations.csv','shape radius_um fraction band sample256 sample1024 flipped',
         validate(parser.parse_args().silicate))
