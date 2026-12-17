"""Tables for the systematic error tests."""
from calibration_io import ROOT,save as write_table,rows

OUT=ROOT/'data/systematics'


def save(name,columns,values):
    OUT.mkdir(exist_ok=True,parents=True)
    write_table(name,columns,values,OUT)
