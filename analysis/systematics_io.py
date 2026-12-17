"""Tables for the systematic error tests."""
from pathlib import Path
from tempfile import TemporaryDirectory
from calibration_io import ROOT,save as write_table,rows

OUT=ROOT/'data/systematics'


def save(name,columns,values):
    OUT.mkdir(exist_ok=True,parents=True)
    # Keep partial calculations out of snapshot manifests and offline builds.
    with TemporaryDirectory(dir=OUT) as folder:
        write_table(name,columns,values,Path(folder))
        (Path(folder)/name).replace(OUT/name)
