"""Common paths and deterministic, full-precision-enough tables for calibration checks."""
from pathlib import Path
import csv
import hashlib

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'data/calibration'


def sha(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()


def check(path,expected):
    if sha(path)!=expected:raise ValueError('Input changed: '+str(path))
    return path


def rows(name):
    with (ROOT/'data'/name).open() as f:return list(csv.DictReader(f))


def save(name,cols,values,folder=OUT):
    with (folder/name).open('w',newline='') as f:
        writer=csv.writer(f,lineterminator='\n')
        writer.writerow(cols.split())
        for row in values:
            writer.writerow([f'{v:.11g}' if isinstance(v,float) else v for v in row])
