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


def main():
    folder = ROOT/'data/physics'
    folder.mkdir(exist_ok=True)
    with (folder/'recoil.csv').open('w',newline='') as f:
        out = csv.writer(f,lineterminator='\n')
        out.writerow('species source limit_per_s D_m rho_kg_m3 v_m_s f mass_kg required_per_s ratio critical_D_m'.split())
        for (gas,ref,mu,q),d,rho,v,frac in product(GAS,[10,20,50,100,200],[100,500,1000],[200,500],[0.5,1]):
            vals = budget(d,rho,v,frac,mu,q)
            out.writerow([gas,ref,q,d,rho,v,frac,*[f'{x:.9g}' for x in vals]])


if __name__=='__main__':
    main()
