"""Build a static payload so the guide also works from file:// without a server."""
import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def records(file):
    with (ROOT / file).open(encoding="utf-8") as f:
        return list(csv.DictReader(f))


def payload():
    rows = records('data/orbital/distances.csv')
    values = [[round(float(r[k]), 6) for k in ('earth_au', 'sun_au', 'earth_million_km')] for r in rows]
    data = {'version': (ROOT / 'VERSION').read_text().strip(), 'times': [r['time_tdb'] for r in rows],
            'series': values, 'sources': records('research/sources.csv')}
    return 'const archive = ' + json.dumps(data, ensure_ascii=False, indent=1) + ';\n'


def versioned_index():
    data = (ROOT / 'index.html').read_text(encoding="utf-8")
    version = (ROOT / 'VERSION').read_text().strip()
    return re.sub(r'(web/(?:style[.]css|(?:app|data)[.]js))(?:[?]v=[0-9.]+)?',
                  lambda match: match[1] + '?v=' + version, data)


if __name__ == '__main__':
    (ROOT / 'index.html').write_text(versioned_index(), encoding='utf-8')
    (ROOT / 'web/data.js').write_text(payload(), encoding='utf-8')
