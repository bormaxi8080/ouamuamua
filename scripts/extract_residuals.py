"""Convert the pinned Micheli et al. source workbook to normalized residuals."""
import csv
import hashlib
from io import BytesIO
from pathlib import Path
import sys
from urllib.request import urlopen
import xml.etree.ElementTree as ET
from zipfile import ZipFile

URL = 'https://static-content.springer.com/esm/art%3A10.1038%2Fs41586-018-0254-4/MediaObjects/41586_2018_254_MOESM2_ESM.xlsx'
SHA = '7ce4d594c743e72da805cec0f3f94eca6ad99524fd16a8ff7dd73659864dd91b'
OUTPUT = Path(__file__).resolve().parents[1] / 'data/astrometry/residuals.csv'


def extract(payload, angles=None):
    if hashlib.sha256(payload).hexdigest() != SHA:
        raise ValueError("Unexpected workbook checksum. Review the release and column meanings first.")
    with ZipFile(BytesIO(payload)) as archive:
        def xml(part):
            return ET.fromstring(archive.read('xl/' + part + '.xml'))

        shared = [''.join(item.itertext()) for item in xml('sharedStrings')]
        def sheet(index):
            for row in xml(f'worksheets/sheet{index}').findall('.//{*}row'):
                values = []
                for cell in row:
                    raw = cell.findtext('{*}v')
                    values.append(shared[int(raw)] if cell.get('t') == 's' else raw)
                yield values

        names = [s.get('name') for s in xml('workbook').findall('.//{*}sheet')]
        if names != ['Sheet1', 'ab', 'cd']:
            raise ValueError(names)
        ab, cd = sheet(2), sheet(3)
        headers = next(ab)
        if headers != next(cd) or [h.split()[0] for h in headers[:6]] != [
                'Accept', 'JD', 'RES_RA', 'RES_DE', 'SIG_RA', 'SIG_DE']:
            raise ValueError(headers)
        data = []
        for n, (a, b) in enumerate(zip(ab, cd, strict=True), start=2):
            if a[:2]+a[4:6]+a[9:] != b[:2]+b[4:6]+b[9:]:
                raise ValueError(f"Unmatched observations on row {n}")
            if angles is not None:
                angles.append([n,a[0],a[1],a[12].zfill(3),a[10],a[11],a[4],a[5]])
            normalized = [float(row[k])/float(row[k+2]) for row in (a, b) for k in (2, 3)]
            data.append([n, a[0], a[1], a[12].zfill(3), *(f'{v:.7f}' for v in normalized)])
    if len(data) != 216 or sum(int(r[1]) for r in data) != 209:
        raise ValueError("Source flags changed")
    return data


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit("Pass an XLSX path or --download")
    if sys.argv[1] == '--download':
        with urlopen(URL, timeout=30) as response:
            raw = response.read(2_000_000)
    else:
        raw = Path(sys.argv[1]).read_bytes()
    angles = []
    values = extract(raw, angles)
    with (OUTPUT.parents[1]/"fit/angles.csv").open("w", newline="") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(["row","accept","jd_ut","mpc","ra_hhmmss","dec_ddmmss","sigma_ra","sigma_dec"])
        out.writerows(angles)
    with OUTPUT.open('w', encoding='utf-8', newline='') as stream:
        writer = csv.writer(stream, lineterminator='\n')
        writer.writerow(['source_row','accept','jd_ut','mpc','ab_ra','ab_dec','cd_ra','cd_dec'])
        writer.writerows(values)
