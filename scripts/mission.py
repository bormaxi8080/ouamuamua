"""Direct zero-revolution Lambert solutions for the archived JPL states."""
import csv
import json
from datetime import date,timedelta
from math import pi,sqrt,sin,cos,cosh,sinh,hypot,isfinite
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
D=ROOT/'data/mission'
AU=149597870.7
MU=132712440041.279419*86400**2/AU**3


def cs(z):
    if abs(z)<1e-5:
        return .5-z/24+z*z/720, 1/6-z/120+z*z/5040
    a=sqrt(abs(z))
    if z>0:
        return (1-cos(a))/z,(a-sin(a))/a**3
    return (cosh(a)-1)/(-z),(sinh(a)-a)/a**3


def lambert(r1,r2,days,sign):
    p,q=hypot(*r1),hypot(*r2)
    A=sign*sqrt(p*q+sum(a*b for a,b in zip(r1,r2)))
    if abs(A)<1e-10:
        raise ValueError('Undefined transfer plane')

    def time(z):
        c,s=cs(z)
        y=p+q+A*(z*s-1)/sqrt(c)
        if y<=0:
            return -1,y
        return ((y/c)**1.5*s+A*sqrt(y))/sqrt(MU),y

    lo,hi=-1.,4*pi*pi-.01
    while time(lo)[0]>days and lo>-2048:
        lo*=2
    if not time(lo)[0]<=days<=time(hi)[0]:
        raise ValueError("Time outside bracket")
    for _ in range(65):
        mid=(lo+hi)/2
        dt,y=time(mid)
        if dt<days:
            lo=mid
        else:
            hi=mid
    if abs(dt-days)>1e-5:
        raise ValueError('Unresolved time of flight')
    g=A*sqrt(y/MU)
    v1=[(b-(1-y/p)*a)/g for a,b in zip(r1,r2)]
    v2=[((1-y/q)*b-a)/g for a,b in zip(r1,r2)]
    return v1,v2


def solve(a,b,sign):
    v1,v2=lambert(a[1:4],b[7:10],b[0]-a[0],sign)
    def velocity(v,w):
        return hypot(*(x-y for x,y in zip(v,w)))*AU/86400
    excess=velocity(v1,a[4:7])
    relative=velocity(v2,b[10:13])
    h=hypot(*(a[1+i]*v1[(i+1)%3]-a[1+(i+1)%3]*v1[i] for i in range(3)))
    energy=sum(v*v for v in v1)/2-MU/hypot(*a[1:4])
    ecc=sqrt(1+2*energy*h*h/MU**2)
    # Minimum on this arc. An outward hyperbolic departure is past perihelion.
    minimum=h*h/MU/(1+ecc) if sum(x*y for x,y in zip(v1,a[1:4]))<0 else hypot(*a[1:4])
    values=[excess,relative,minimum,hypot(*b[7:10])]
    if not all(map(isfinite,values)):
        raise ValueError('Invalid state')
    return [round(x,9 if i==2 else 5) for i,x in enumerate(values)]


def endpoints():
    with (D/'endpoints.csv').open() as f:
        rows=[list(map(float,r)) for r in list(csv.reader(f))[1:]]
    if any(r[0]!=2461406.5+30*i for i,r in enumerate(rows)):
        raise ValueError('Expected a 30-day grid from 2027-01-01')
    return rows


def main():
    rows=endpoints()
    start=date(2027,1,1)
    dates=[(start+timedelta(days=30*i)).isoformat() for i in range(len(rows))]
    grid=[]
    with (D/'transfers.csv').open('w',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(['departure','arrival','arc','years','vinf_kms','flyby_kms','min_sun_au','target_au'])
        for i in range(0,325,3):
            samples=[]
            for year in range(5,46):
                j=i+round(year*365.25/30)
                pair=[solve(rows[i],rows[j],s) for s in [1,-1]]
                samples.append([dates[j],*pair])
                for label,values in zip(['short','long'],pair):
                    w.writerow([dates[i],dates[j],label,round((j-i)*30/365.25,5),*values])
            grid.append([dates[i],samples])
    (ROOT/'lab/transfers.js').write_text('const transfers='+json.dumps(grid,separators=(',',':'))+';\n')


if __name__=='__main__':
    main()
