"""Read a local input cache and pin its contents, or fetch only the pinned ranges."""
from pathlib import Path
import argparse
import csv
import hashlib
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'data/observations'


def read(path):
    with path.open(encoding='utf8', newline='') as f:
        return list(csv.DictReader(f))


def save(name, rows):
    with (OUT/name).open('w', encoding='utf8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def digest(data):
    return hashlib.sha256(data).hexdigest()


class Inputs:
    def __init__(self, directory):
        self.folder = directory
        self.log = []

    def use(self, name, url, start=None, length=None):
        path = self.folder/name
        contents = path.read_bytes()
        if length is not None and len(contents) != length:
            raise ValueError(name)
        self.log.append(dict(file=name, start_byte='' if start is None else start,
                             length=len(contents), sha256=digest(contents), url=url))
        return path

    def finish(self, group):
        save(group+'-inputs.csv', self.log)


def fetch(directory, row):
    name, url = row['file'], row['url']
    if Path(name).name != name or not url.startswith('https://'):
        raise ValueError(name)
    path = directory/name
    if path.exists():
        if digest(path.read_bytes()) != row['sha256']:
            raise ValueError(f'Changed local file {path}')
        return
    args = ['curl', '--proto', '=https', '--proto-redir', '=https', '--retry', '2',
            '--fail', '--silent', '--show-error', '--location', '--max-time', '180']
    if row['start_byte']:
        first = int(row['start_byte'])
        args.extend(['--range', f"{first}-{first+int(row['length'])-1}"])
    with tempfile.NamedTemporaryFile(dir=directory) as f:
        subprocess.run([*args, url], check=True, stdout=f)
        data = Path(f.name).read_bytes()
        if digest(data) != row['sha256']:
            raise ValueError('Archive or catalogue changed: '+name)
        path.write_bytes(data)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('directory', type=Path)
    cli.add_argument('group', choices=[p.name.split('-')[0] for p in OUT.glob('*-inputs.csv')])
    args = cli.parse_args()
    args.directory.mkdir(parents=True, exist_ok=True)
    for item in read(OUT/(args.group+'-inputs.csv')):
        fetch(args.directory, item)
