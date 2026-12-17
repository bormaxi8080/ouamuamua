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
    data = (ROOT / 'explorer.html').read_text(encoding="utf-8")
    version = (ROOT / 'VERSION').read_text().strip()
    return re.sub(r'(web/(?:style[.]css|(?:app|data)[.]js))(?:[?]v=[0-9A-Za-z.-]+)?',
                  lambda match: match[1] + '?v=' + version, data)


def release_date(log, version):
    from datetime import date
    matches = re.findall(r'^## '+re.escape(version)+r' — (\d{4}-\d{2}-\d{2})$', log, re.M)
    if len(matches)!=1:
        raise ValueError(f'Expected one dated entry for {version}')
    return date.fromisoformat(matches[0]).isoformat()


if __name__ == '__main__':
    cff = ROOT / 'CITATION.cff'
    version = (ROOT / 'VERSION').read_text().strip()
    date = release_date((ROOT / 'CHANGELOG.md').read_text(),version)
    content = re.sub('^version: .*$',f'version: "{version}"',cff.read_text(),flags=re.M)
    cff.write_text(re.sub('^date-released: .*$',f'date-released: "{date}"',content,flags=re.M))
    (ROOT / 'explorer.html').write_text(versioned_index(), encoding='utf-8')
    (ROOT / 'web/data.js').write_text(payload(), encoding='utf-8')
