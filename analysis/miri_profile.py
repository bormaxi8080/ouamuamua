"""Recover the three series of relative values in C106 Fig. 7 from vector marker centres."""
import csv
import hashlib
from pathlib import Path
import re
import sys

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]


def extract(file):
    with (ROOT/'research/fulltext.csv').open() as f:
        expected = next(r['sha256'] for r in csv.DictReader(f) if r['id']=='C106')
    if hashlib.sha256(Path(file).read_bytes()).hexdigest()!=expected:
        raise ValueError('Expected the indexed C106 v2 PDF')
    form = PdfReader(file).pages[13]['/Resources']['/XObject']['/Im8']
    commands = form.get_data().decode('latin1')
    # The PDF uses relative translations for successive marker centres.
    for i,band in enumerate(['H2O','CO2','dust']):
        markers = re.findall(rf'1 0 0 1 ([\d.-]+) ([\d.-]+) cm /M{i} Do',commands)
        if len(markers)!=24:
            raise ValueError('unexpected sampling')
        x=y=0.
        for j,(dx,dy) in enumerate(markers):
            x+=float(dx)
            y+=float(dy)
            angle = -180+(x-66.496875)*360/502.2
            intensity = .6 + .4*(y-96.8225)/(373.3025-96.8225)
            if abs(angle-(-172.5+j*15))>1e-4 or not 0<intensity<=1.0001:
                raise ValueError('Check axes and marker transforms')
            yield [band,f'{angle:.1f}',f'{intensity:.3f}']


if __name__=='__main__':
    values=list(extract(sys.argv[1]))
    with (ROOT/'data/comparison/miri.csv').open('w',newline='') as f:
        writer=csv.writer(f,lineterminator='\n')
        writer.writerow(['species','azimuth_deg','relative'])
        writer.writerows(values)
