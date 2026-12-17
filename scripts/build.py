"""Rebuild tracked derivatives. Run from any directory with Python 3.10+."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def build():
    for step in ('claims', 'bibliography', 'exports', 'distances', 'orbit', 'measurements', 'stations', 'events', 'compare_orbits', 'visitors', 'comparison_plots', 'audit', 'audit_plots', 'reduction_plots', 'retrieval_plots', 'calibration_plots', 'repeat_plots', 'systematic_plots', 'validation_plots', 'miri_plots', 'visit_plots', 'methane_plots', 'swan_plots', 'dust_plots', 'radii_plots', 'fors_plots', 'tetra_plots', 'flyby', 'spindata', 'fitplot', 'gmosplot', 'niriplot', 'observation_plots', 'recoil', 'physical_plots', 'galaxy', 'mission', 'assist', 'webdata', 'localize'):
        subprocess.run([sys.executable, str(ROOT / 'scripts' / f'{step}.py')], check=True, cwd=ROOT)


if __name__ == '__main__':
    build()
