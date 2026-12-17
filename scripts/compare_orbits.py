"""Hermite ephemerides centred on each perihelion and independent 2I dust checks."""
import csv
from datetime import datetime,timedelta
import math
from collections import defaultdict
from itertools import pairwise

from events import position
from measurements import DATA,read

OUT = DATA/'comparison'
KM_S = 149597870.7/86400


def write(name,headers,rows):
    with (OUT/name).open('w',encoding='utf8',newline='') as stream:
        w=csv.writer(stream,lineterminator='\n')
        w.writerow(headers.split())
        w.writerows(rows)


def trajectory():
    vectors=defaultdict(list)
    for r in read('flyby/vectors.csv'):
        if r['series'] in ('1i','2i','3i'):
            vectors[r['series']].append([float(r[k]) for k in 'jd_tdb x y z vx vy vz'.split()])
    for event in read('flyby/events.csv'):
        if event['centre']!='sun':
            continue
        key=event['object']
        v=vectors[key]
        assert all(b[0]-a[0]==1 for a,b in pairwise(v))
        for day in range(-179,180):
            t=float(event['offset_days'])+day
            i=math.floor(t)
            if not 0<=i<len(v)-1:
                raise ValueError('Cannot extrapolate')
            u=t-i
            a,b=v[i][1:],v[i+1][1:]
            radius=math.hypot(*position(a,b,u))
            # Analytic derivative of the cubic for unit-day intervals.
            speed=math.hypot(*(6*u*(1-u)*(b[j]-a[j])+(1-u)*(1-3*u)*a[j+3]+
                               u*(3*u-2)*b[j+3] for j in range(3)))*KM_S
            date=datetime(2000,1,1,12)+timedelta(days=v[0][0]-2451545+t,seconds=.5)
            yield [key.upper(),day,date.isoformat(timespec='seconds'),f'{radius:.8f}',f'{speed:.6f}']


def dust(peak):
    # Divine distribution, radius in micrometres, normalized per linear radius.
    alpha=3.5
    gamma=alpha*(peak-1)
    area_peak=1+gamma/(alpha-2)
    def density(a,p):
        return gamma*math.log1p(-1/a)+(p-alpha)*math.log(a)
    for a in sorted({10**(1+3*i/120) for i in range(121)}|{float(peak),area_peak}):
        count=math.exp(density(a,0)-density(peak,0))
        area=math.exp(density(a,2)-density(area_peak,2))
        yield [peak,f'{a:.6f}',f'{count:.8f}',f'{area:.8f}']


def same_phase(rows,angle):
    for band in 'VRI':
        points=sorted((float(r['phase_deg']),float(r['Pr_pct'])) for r in rows if r['band']==band)
        for (a,p),(b,q) in pairwise(points):
            if a<=angle<=b:
                yield [angle,band,a,b,f'{p+(q-p)*(angle-a)/(b-a):.5f}']
                break


def main():
    write('orbits.csv','object day tdb sun_au speed_km_s',trajectory())
    write('dust.csv','mode_um radius_um count_relative area_relative',
          (r for mode in (100,1000) for r in dust(mode)))
    rows=read('comparison/polarimetry.csv')
    write('phase.csv','angle_deg band from_deg to_deg Pr_interpolated_pct',same_phase(rows,28.2))


if __name__=='__main__':
    main()
