"""Conditional H2 inventory. Radial heat conduction with a radiating surface."""
import csv
from itertools import product
from pathlib import Path

import numpy as np
from scipy.linalg import solve_banded
from scipy.optimize import brentq

DATA = Path(__file__).resolve().parents[1]/'data'
R, RHO, CAP, DAY = 50., 500., 2000., 86400.
MASS = 4*np.pi*R**3*RHO/3
START = '2017-10-14T00:00'
BANDS = (25,80,110)


def trajectory():
    with (DATA/'orbital/distances.csv').open() as f:
        rows = list(csv.DictReader(f))
    t = [r['time_tdb'] for r in rows]
    r = np.array([float(x['sun_au']) for x in rows])
    # Warm-up only. Match the first Horizons radius with the incoming hyperbola.
    ecc, q = 1.201133796102373, .2559115812959116
    a = q/(ecc-1)
    def days(radius):
        h = np.arccosh((radius/a+1)/ecc)
        return (ecc*np.sinh(h)-h)*a**1.5/.01720209895
    grid = np.arange(0,days(100)-days(r[0]),2.)[:0:-1]
    pre = [brentq(lambda x: days(x)-days(r[0])-d, r[0], 100.) for d in grid]
    return t, r, pre


def simulate(k, step, times, radii, pre, substeps):
    # Per unit area at R. Cell 0 touches the surface, last interface area is zero.
    edges = np.linspace(R,0,round(R/step)+1)
    depth = R-(edges[1:]+edges[:-1])/2
    capacity = -np.diff(edges**3)/(3*R**2)*RHO*CAP
    conduct = k/step*(edges[1:-1]/R)**2
    thermal = np.full(len(depth),10.)
    surface = 10.
    peak = thermal.copy()
    max_surface = surface
    matrices = {}
    residual = 0.
    def advance(distance, seconds):
        nonlocal thermal, surface, peak, max_surface, residual
        if seconds not in matrices:
            mat = np.zeros((3,len(depth)))
            mat[1] = capacity/seconds
            mat[1,:-1] += conduct
            mat[1,1:] += conduct
            mat[0,1:] = mat[2,:-1] = -conduct
            response = solve_banded((1,1),mat,np.eye(1,len(depth))[0])
            matrices[seconds] = mat,response
        mat,response = matrices[seconds]
        base = solve_banded((1,1),mat,capacity/seconds*thermal,check_finite=False)
        resistance = step/(2*k)+response[0]
        solar = .9*1361/(4*distance**2)
        # Eliminate cell temperatures to solve the nonlinear boundary exactly.
        surface = brentq(lambda x: .9*5.670374419e-8*x**4+(x-base[0])/resistance-solar,0,1200)
        flux = (surface-base[0])/resistance
        new = base + response*flux
        residual = max(residual,abs((new-thermal)@capacity/seconds-flux))
        thermal = new
        peak = np.maximum(peak,new)
        max_surface = max(max_surface,surface)

    def front(temp):
        # Depth of the connected shell that has crossed the threshold at least once.
        if max_surface<temp:
            return 0.
        below = np.flatnonzero(peak<temp)
        if not len(below):
            return R
        i = below[0]
        z, hi = (depth[i-1],peak[i-1]) if i else (0,max_surface)
        return z+(depth[i]-z)*(hi-temp)/(hi-peak[i])

    for d in pre:
        advance(d,2*DAY)
    history = []
    for i,(t,d) in enumerate(zip(times,radii)):
        if i:
            for j in range(substeps):
                advance(radii[i-1]+(j+.5)*(d-radii[i-1])/substeps,DAY/(4*substeps))
        fronts = [front(x) for x in BANDS]
        if t==START:
            before = np.array(fronts)
        history.append([k,t,d,surface,*np.interp([.5,1,2,4],depth,thermal),*fronts])
    swept = MASS*((1-before/R)**3-(1-np.array(fronts)/R)**3)
    if np.min(swept)<0 or residual>1e-6:
        raise ArithmeticError('Nonmonotone front or failed energy balance')
    return history,swept,residual


def save(file, fields, rows):
    with (DATA/'physics'/file).open('w',newline='') as f:
        w = csv.writer(f,lineterminator='\n')
        w.writerow(fields.split())
        for row in rows:
            w.writerow([f'{x:.9g}' if isinstance(x,float) else x for x in row])


def main():
    times,radii,pre = trajectory()
    impulse = MASS*4.92e-6*np.trapezoid(radii[times.index(START):]**-2,dx=DAY/4)
    need = impulse/(1000*.5)
    history,checks,inventory = [],[],[]
    for k in (.01,.1):
        for dz,parts in [(.1,1),(.05,2),(.025,4)]:
            profile,swept,err = simulate(k,dz,times,radii,pre,parts)
            checks.append([k,dz,6/parts,*swept,err])
        history.extend(profile)
        for phase,peaks in [('amorphous',BANDS),('crystalline',(25,110))]:
            for initial,formed,kept,escaped in product([0.,.01],[.01,.1],[.1,1.],[.25,1.]):
                # H2 / initial H2O by number. No recycling or double release.
                scale = .5*(initial+formed)*kept*escaped*2/18
                available = [scale*swept[BANDS.index(p)] for p in peaks]
                inventory.append([k,phase,initial,formed,kept,escaped,impulse,need,
                                  min(available),np.mean(available),max(available),
                                  np.mean(available)/need])
    save('heating.csv','k time_tdb au surface_K T05_K T1_K T2_K T4_K front25_m front80_m front110_m',history)
    save('resolution.csv','k dz_m dt_h bulk25_kg bulk80_kg bulk110_kg energy_residual_W_m2',checks)
    save('inventory.csv','k phase initial formed retained escape impulse_Ns need_kg min_kg equal_kg max_kg equal_ratio',inventory)


if __name__=='__main__':
    main()
