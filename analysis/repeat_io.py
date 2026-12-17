"""Shared writer for independent checks on public measurements."""
from calibration_io import ROOT,save as write_rows

OUT=ROOT/'data/repeat'


def save(name,columns,values):
    OUT.mkdir(exist_ok=True)
    write_rows(name,columns,values,OUT)
