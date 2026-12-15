"""Geometric minima on each one-day JPL Hermite segment adjacent to the daily minimum."""
from collections import defaultdict
import csv
from datetime import datetime,timedelta
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def position(a,b,u):
    return [(1+2*u)*(1-u)**2*a[j]+u*(1-u)**2*a[j+3]
            + u*u*(3-2*u)*b[j]+u*u*(u-1)*b[j+3] for j in range(3)]


def closest(states):
    i = min(range(len(states)),key=lambda i:math.hypot(*states[i][:3]))
    if i==0 or i==len(states)-1:
        raise ValueError('minimum at range boundary')
    def distance(t):
        j = math.floor(t)
        return math.hypot(*position(states[j],states[j+1],t-j))
    lo,hi = i-1,i+1
    for _ in range(55):
        d = (hi-lo)/3
        if distance(lo+d)<distance(hi-d):
            hi -= d
        else:
            lo += d
    mid = .5*(lo+hi)
    return mid,distance(mid)


def build():
    data=defaultdict(list)
    with (ROOT/'data/flyby/vectors.csv').open() as f:
        for row in list(csv.reader(f))[1:]:
            data[row[0]].append(list(map(float,row[1:])))
    with (ROOT/'data/flyby/events.csv').open('w',newline='') as f:
        out=csv.writer(f,lineterminator='\n')
        out.writerow(['object','centre','tdb','au','offset_days'])
        for key in ('1i','2i','3i'):
            for centre in ('sun','earth'):
                states=[]
                for a,b in zip(data[key],data[key+'-earth'],strict=True):
                    assert a[0]==b[0]
                    states.append([x-y for x,y in zip(a[1:],b[1:])] if centre=='earth' else a[1:])
                t,au=closest(states)
                dt=datetime(2000,1,1,12)+timedelta(days=data[key][0][0]-2451545+t,seconds=30)
                out.writerow([key,centre,dt.strftime('%Y-%m-%dT%H:%M'),f'{au:.8f}',f'{t:.8f}'])


if __name__=='__main__':
    build()
