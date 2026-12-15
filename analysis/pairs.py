"""Two missing ground positions: counts for fixed residuals, local fits and nonlinear checks."""
import csv
from itertools import combinations
from collections import Counter
import numpy as np
from fit import inputs, read, solve, D


def save(file, header, rows):
    with (D / file).open('w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow(header.split())
        w.writerows(rows)


def baseline(model, mask, data):
    seed = next(r for r in read('solutions.csv') if r['model'] == model)
    state = np.array([float(seed[k]) for k in 'x y z vx vy vz A1_um_s2'.split()])
    n = 6 if model == 'gravity' else 7
    return solve(state, mask, n, data)


def local(a, b, pair):
    # QR in scale-free coordinates. Delete four *scalar* rows for each pair.
    scales = np.linalg.norm(a, axis=0)
    q, r = np.linalg.qr(a/scales, mode='reduced')
    residual = b - q @ (q.T @ b)
    idx = (pair[:, :, None]*2 + np.arange(2)).reshape(-1, 4)
    changes, counts = [], []
    for start in range(0, len(idx), 512):
        omit = idx[start:start+512]
        x = q[omit]
        xt = x.transpose(0, 2, 1)
        z = np.linalg.solve(np.eye(4) - x @ xt, residual[omit, None])
        shift = (xt @ z)[:, :, 0] - q.T @ b
        delta = np.linalg.solve(r, shift.T).T / scales
        changes.extend(delta[:, -1])
        trial = b + shift @ q.T
        np.put_along_axis(trial, omit, 0., axis=1)
        norm = np.abs(trial.reshape(len(omit), -1, 2)).max(axis=2)
        counts.extend(zip((norm > 3).sum(axis=1), (norm > 5).sum(axis=1)))
    return np.asarray(changes), np.asarray(counts)


def main():
    rec, *data = inputs()
    use = np.array([row['accept'] == '1' for row in rec])
    selected = np.flatnonzero(use)
    ids = [rec[i]['row'] for i in selected]
    ground = [i for i,j in enumerate(selected) if rec[j]['mpc'] != '250']
    pairs = np.array(list(combinations(ground, 2)))
    pub = {r['source_row']: r for r in read('../astrometry/residuals.csv') if r['accept'] == '1'}
    assert list(pub) == ids
    fixed = np.array([max(abs(float(pub[i][k])) for k in ('ab_ra','ab_dec')) for i in ids])
    def remaining(limit):
        return (fixed > limit).sum() - (fixed[pairs] > limit).sum(axis=1)
    gs, _, ga, gb = baseline('gravity', use, data)
    rs, _, ra, rb = baseline('radial', use, data)
    _, ng = local(ga, gb, pairs)
    change, nr = local(ra, rb, pairs)
    a1 = rs[-1] + change
    counts = Counter(zip(remaining(3),remaining(5),ng[:,0],ng[:,1],nr[:,0]))
    save('pair-counts.csv','fixed_gt3 fixed_gt5 gravity_local_gt3 gravity_local_gt5 radial_local_gt3 n_pairs',
         [(*key,count) for key,count in sorted(counts.items())])
    # Independent check of the QR update, with full orbit reintegration at diagnostic pairs.
    examples = [('minimum_A1',a1.argmin()), ('maximum_A1',a1.argmax()),
                ('minimum_gt3',ng[:,0].argmin()), ('maximum_gt3',ng[:,0].argmax())]
    for i in np.linspace(0,len(pairs)-1,9,dtype=int):
        examples.append(('grid_'+str(i),i))
    for i in np.flatnonzero(ng[:,0] == 25):
        examples.append(('threshold_'+str(i),i))
    rows=[]
    for label,i in examples:
        u,v = pairs[i]
        mask = use.copy()
        mask[selected[[u,v]]] = False
        _,g,_,_ = solve(gs,mask,6,data)
        fit,h,_,_ = solve(rs,mask,7,data)
        def count(r,t):
            return (np.max(abs(r[mask]),axis=1)>t).sum()
        rows.append([label,ids[u],ids[v],f'{a1[i]:.8f}',f'{fit[-1]:.8f}',*ng[i],count(g,3),count(g,5),nr[i,0],count(h,3)])
    save('pair-checks.csv','case row_i row_j local_A1 nonlinear_A1 local_gt3 local_gt5 nonlinear_gt3 nonlinear_gt5 radial_local_gt3 radial_nonlinear_gt3',rows)
    print(len(pairs), 'ground pairs', 'A1', a1.min(), a1.max(), 'gravity >3', ng[:,0].min(),ng[:,0].max())


if __name__ == '__main__':
    main()
