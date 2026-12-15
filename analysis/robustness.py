"""Station deletion, power law, correlated noise and nonlinear parametric bootstrap."""
import csv
import numpy as np
from fit import D, inputs, solve, read


def blocks(rows, rho):
    keys = [(r['mpc'], int(float(r['jd_ut']) + .5)) for r in rows]
    corr = np.array([[rho if a == b else 0. for b in keys] for a in keys])
    np.fill_diagonal(corr, 1.)
    return np.linalg.inv(np.linalg.cholesky(np.kron(corr, np.eye(2))))


def main():
    rows, *data = inputs()
    mask = np.array([r['accept']=='1' for r in rows])
    station = np.array([r['mpc'] for r in rows])
    ref = read('solutions.csv')[1]
    state = np.array([float(ref[k]) for k in 'x y z vx vy vz A1_um_s2'.split()])
    white = blocks([r for r, m in zip(rows, mask) if m], .30)
    cases = [('r2',mask,2,None), ('r1',mask,1,None), ('r2_corr',mask,2,white)]
    cases += [('omit_'+code,mask & (station!=code),2,None) for code in sorted(set(station))]
    with (D/'sensitivity.csv').open('w',newline='') as f:
        out = csv.writer(f,lineterminator='\n')
        out.writerow('variant n A1 sigma chi2'.split())
        for name,use,p,w in cases:
            sol,base,a,b = solve(state,use,7,data,p,w)
            if name=='r2':
                baseline = base.copy()
            out.writerow([name,int(use.sum()),*(f'{v:.6f}' for v in (sol[-1],np.linalg.norm(np.linalg.pinv(a)[-1]),b@b))])
    # Generate observations around the nominal prediction, not around noisy measurements.
    rng = np.random.default_rng(20171019)
    values = []
    for i in range(256):
        perturbation = rng.standard_normal(baseline.shape)-baseline
        sol,_,_,_ = solve(state,mask,7,data,noise=perturbation)
        values.append(sol[-1])
    np.savetxt(D/'nonlinear.csv',values,fmt='%.6f',header='A1_um_s2',comments='')
    print(np.percentile(values,[2.5,50,97.5]))


if __name__ == '__main__':
    main()
