"""Build a daily ecliptic series with cubic interpolation of five-day planetary states."""
import csv
import json
from pathlib import Path
from collections import defaultdict

ROOT = Path(__file__).resolve().parents[1]


def at(rows, i):
    if len(rows) == 361:
        return rows[i][1:4]
    k, r = divmod(i, 5)
    if not r:
        return rows[k][1:4]
    a, b, t = rows[k], rows[k+1], r/5
    return [(1-3*t*t+2*t**3)*a[j] + (3*t*t-2*t**3)*b[j]
            + 5*t*(1-t)**2*a[j+3] + 5*t*t*(t-1)*b[j+3] for j in range(1,4)]


def build():
    groups = defaultdict(list)
    with (ROOT/'data/flyby/vectors.csv').open() as f:
        for row in list(csv.reader(f))[1:]:
            groups[row[0]].append(list(map(float, row[1:])))
    out = []
    for code in ('1i','2i','3i'):
        start = groups[code][0][0]
        epoch = {'jd':start}
        for suffix in ('', 'earth', '199', '299', '499', '599', '699', '799', '899'):
            v = groups[code+('-' if suffix else '')+suffix]
            step = 1 if suffix in ('','earth') else 5
            if [r[0] for r in v] != [start+day for day in range(0,361,step)]:
                raise ValueError((code,suffix))
            epoch[suffix or "iso"] = [[round(x,8) for x in at(v,i)] for i in range(361)]
        out.append(epoch)
    (ROOT/'lab/paths.js').write_text("const paths = "+json.dumps(out,separators=(',',':'))+";\n")


if __name__ == '__main__':
    build()
