"""Reduce independent, matched Ly-alpha on/background measurements supplied as CSV.

This is a conditional estimator for future data, not a PHEBUS file decoder.
There is deliberately no fallback to the published SWAN coefficient.
"""
import argparse
import csv
import math
import sys

FIELDS = ('pair phebus swan side calibration geometry on_counts off_counts on_live_s off_live_s '
          'area_cm2 omega_sr enclosed transfer swan_cps swan_sd').split()


def reduce_pairs(records):
    used = set()
    result = []
    for row in records:
        if set(row)!=set(FIELDS) or any(not (row[k] or '').strip() for k in FIELDS):
            raise ValueError('Incomplete matched pair')
        if row['side'] not in ('1','-1'):
            raise ValueError('Missing SWAN sensor')
        for key in ('pair','phebus','swan'):
            token = (key,row[key].strip())
            if token in used:
                raise ValueError('Repeated observation or pair')
            used.add(token)
        obs,bg,t,u,area,omega,f,transfer,cps,sd = (float(row[k]) for k in FIELDS[6:])
        if not all(math.isfinite(v) and v>0 for v in (t,u,area,omega,f,transfer,cps,sd)):
            raise ValueError('Positive response, integration times and SWAN errors required')
        if f>1 or omega>4*math.pi or not all(v.is_integer() and v>=0 for v in (obs,bg)):
            raise ValueError('Invalid aperture or event counts')
        net = obs/t-bg/u
        if net<=0:
            raise ValueError('A non-detection cannot set a positive scale')
        factor = 4*math.pi/(1e6*area*omega*f)
        brightness = factor*net
        stat = factor*math.sqrt(obs/t**2+bg/u**2)
        gain = brightness*transfer/cps
        error = gain*math.hypot(stat/brightness,sd/cps)
        if not all(math.isfinite(v) and v>0 for v in (brightness,stat,gain,error)):
            raise ValueError('Invalid result')
        result.append([row[k] for k in FIELDS[:6]]+[brightness,stat,gain,error])
    if not result:
        raise ValueError('No paired measurements')
    return result


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('csv',type=argparse.FileType('r'))
    args = parser.parse_args()
    with args.csv as f:
        results = reduce_pairs(csv.DictReader(f))
    out = csv.writer(sys.stdout,lineterminator='\n')
    out.writerow(FIELDS[:6]+['phebus_R','stat_R','gain_R_per_cps','stat_gain'])
    out.writerows(results)
