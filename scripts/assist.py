"""Patched conic screening with a tangential impulse at a common perijove."""
import csv
import json
from datetime import date,timedelta
from math import acos,asin,dist,hypot,sqrt
from mission import D, AU, lambert, endpoints, solve

R = 71492.0  # km, equatorial radius
GM = 126686534.0  # km^3/s^2
SPEED = AU/86400


def patch(a,b):
    v,w=hypot(*a),hypot(*b)
    angle=acos(max(-1,min(1,sum(x*y for x,y in zip(a,b))/(v*w))))
    def turn(r):
        return asin(1/(1+r*v*v/GM))+asin(1/(1+r*w*w/GM))
    lo,hi=1.2*R,100*R
    if not turn(hi)<=angle<=turn(lo):
        return None
    for _ in range(50):
        mid=(lo+hi)/2
        if turn(mid)>angle:
            lo=mid
        else:
            hi=mid
    dv=abs(sqrt(v*v+2*GM/mid)-sqrt(w*w+2*GM/mid))
    return mid/R,dv


def grid():
    rows=endpoints()
    with (D/'jupiter.csv').open() as f:
        planet=[list(map(float,r)) for r in list(csv.reader(f))[1:]]
    def stamp(i):
        return (date(2027,1,1)+timedelta(days=i*30)).isoformat()
    def relative(v,j):
        return [(a-b)*SPEED for a,b in zip(v,j[4:7])]
    for i in range(0,121,3):
        start=rows[i]
        for k in range(i+15,i+46,6):
            j=planet[k]
            assert j[0]==rows[k][0]
            for s in (1,-1):
                excess,_,first,_=solve(start,[j[0]]+[0]*6+j[1:],s)
                _,arrival=lambert(start[1:4],j[1:4],(k-i)*30,s)
                for year in (10,20,30,40):
                    n=k+round(year*365.25/30)
                    for t in (1,-1):
                        _,relative_speed,second,_=solve(j,rows[n],t)
                        if min(first,second)<.00466:
                            continue
                        outgoing,_=lambert(j[1:4],rows[n][7:10],(n-k)*30,t)
                        result=patch(relative(arrival,j),relative(outgoing,j))
                        if result is None:
                            continue
                        radius,dv=result
                        yield [stamp(i),stamp(k),stamp(n),s,t,excess,round(radius,4),
                               round(dv,5),relative_speed,min(first,second)]


def main():
    rows=sorted(grid(),key=lambda r:r[5]+r[7])
    with (D/'assists.csv').open('w',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow('launch jupiter target arc1 arc2 earth_vinf_kms rp_Rj impulse_kms encounter_kms min_sun_au'.split())
        w.writerows(rows)
    (D.parents[1]/'lab/assists.js').write_text('const assists = '+json.dumps(rows[:100])+';\n')
    print(len(rows),rows[0])


if __name__=='__main__':
    main()
