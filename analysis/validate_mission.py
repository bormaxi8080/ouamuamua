"""Independent propagation of 24 Lambert departure states. Run from repository root."""
from pathlib import Path
import sys
import numpy as np
from scipy.integrate import solve_ivp
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from mission import endpoints,lambert,MU,AU


def acceleration(t,s):
    return np.r_[s[3:],-MU*s[:3]/np.linalg.norm(s[:3])**3]


if __name__=='__main__':
    rows=endpoints()
    errors=[]
    for i in (0,12,165,324):
        for years in (5,26,45):
            j=i+round(years*365.25/30)
            a,b=rows[i],rows[j]
            for direction in (1,-1):
                dt=b[0]-a[0]
                v,w=lambert(a[1:4],b[7:10],dt,direction)
                sol=solve_ivp(acceleration,[0,dt],a[1:4]+v,method="DOP853",rtol=1e-11,atol=1e-14)
                assert sol.success
                errors.append(np.linalg.norm(sol.y[:3,-1]-b[7:10])*AU)
                assert np.linalg.norm(sol.y[3:,-1]-w)<1e-8
    print(len(errors),'propagations. Maximum closure error, km:',max(errors))
    assert max(errors)<5
