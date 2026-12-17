"""Conditional momentum balance at 2 au. Q limits are literature benchmarks, not refitted."""
import csv
from itertools import product
from math import pi
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
# Rounded mass numbers in u. O05, O06 and H18 are permanent catalogue IDs.
UNIT = 1.66054e-27
GAS = [('CO','O06',28,9e21),('CO','H18',28,9e23),('CO2','O06',44,9e22)]


def budget(diameter, density, speed, fraction, molecular_mass, limit):
    acceleration = 4.92e-6 / 2**2
    impulse = fraction * speed * molecular_mass * UNIT
    mass = pi/6 * diameter**3 * density
    need = mass * acceleration / impulse
    threshold = (6*limit*impulse/(pi*density*acceleration))**(1/3)
    return mass, need, need/limit, threshold


def comparison(diameter, density, speed, fraction, mu, benchmark, residence, arm=0.01):
    """Relative Haser scaling at fixed aperture and a signed effective lever arm."""
    if min(diameter,density,speed,mu,benchmark)<=0 or not 0<fraction<=1 or abs(arm)>1:
        raise ValueError('Unphysical recoil parameters')
    limit = benchmark*(speed/500 if residence else 1)
    mass,need,ratio,dcrit = budget(diameter,density,speed,fraction,mu,limit)
    force = mass*4.92e-6/4
    torque = force*arm*diameter/2
    angular = torque*86400
    return force,need,limit,ratio,dcrit,torque,angular


def main():
    folder = ROOT/'data/physics'
    folder.mkdir(exist_ok=True)
    with (folder/'aperture.csv').open('w',newline='') as f:
        out = csv.writer(f,lineterminator='\n')
        out.writerow(('species source D_m rho_kg_m3 v_m_s f residence arm_R force_N required_per_s '
                      'limit_per_s ratio critical_D_m torque_Nm delta_L_day_Nms').split())
        for (gas,ref,mu,q),d,v,mode in product(GAS,[20,50,100],[200,500,1000],[0,1]):
            vals = comparison(d,500,v,1,mu,q,mode)
            out.writerow([gas,ref,d,500,v,1,mode,.01,*[f'{x:.9g}' for x in vals]])
    with (folder/'recoil.csv').open('w',newline='') as f:
        out = csv.writer(f,lineterminator='\n')
        out.writerow('species source limit_per_s D_m rho_kg_m3 v_m_s f mass_kg required_per_s ratio critical_D_m'.split())
        for (gas,ref,mu,q),d,rho,v,frac in product(GAS,[10,20,50,100,200],[100,500,1000],[200,500],[0.5,1]):
            vals = budget(d,rho,v,frac,mu,q)
            out.writerow([gas,ref,q,d,rho,v,frac,*[f'{x:.9g}' for x in vals]])


if __name__=='__main__':
    main()
