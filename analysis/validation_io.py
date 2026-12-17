"""Atomic writes and checked inputs for the independent tests."""
from tempfile import TemporaryDirectory
from pathlib import Path
from calibration_io import ROOT,rows,sha,check,save as write_table

OUT=ROOT/'data/validation'


def save(name,columns,values):
    OUT.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory(dir=OUT) as temp:
        write_table(name,columns,values,Path(temp))
        (Path(temp)/name).replace(OUT/name)


def verify(folder,manifest):
    for row in rows('validation/'+manifest):
        check(folder/row['file'],row['sha256'])
