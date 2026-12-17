"""Catalogue sensitivity and independent scoring of the Hubble arc."""
import csv
import hashlib
import json
import sys
from collections import Counter
from pathlib import Path

import numpy as np
from astropy.coordinates import get_body_barycentric_posvel
from astropy.time import Time

from fit import D, DAY, ROT, EPOCH, inputs, packed, read, solve, solar_1pn

MPC_SHA = '7c93520e8ad02a67602a03fb6ec5fa457fe12f390fc4ab707d7a5ba16ca03919'


def write(name, fields, rows):
    with (D/name).open('w', newline='') as f:
        out = csv.writer(f, lineterminator='\n')
        out.writerow(fields.split())
        out.writerows(rows)


def identify(path, records):
    blob = Path(path).read_bytes()
    if hashlib.sha256(blob).hexdigest() != MPC_SHA:
        raise ValueError('Review updated MPC data before replacing the snapshot')
    mpc = json.loads(blob)[0]['ADES_DF']
    epochs = Time([x['obstime'] for x in mpc]).jd
    matches = []
    for r in records:
        ra = 15*packed(r['ra_hhmmss'])
        dec = packed(r['dec_ddmmss'])
        nearby = []
        for x, t in zip(mpc, epochs):
            dt = (t-float(r['jd_ut']))*DAY
            if x['stn'] != r['mpc'] or abs(dt)>2:
                continue
            separation = 3600*np.hypot((float(x['ra'])-ra)*np.cos(np.deg2rad(dec)), float(x['dec'])-dec)
            if separation <= 2:
                nearby.append((x['obsid'], x['astcat'] or 'UNK', dt, separation))
        matches.append(sorted(nearby))
    seen = Counter(m[0] for group in matches for m in group)
    audit = []
    for r, group in zip(records, matches, strict=True):
        if not group:
            audit.append([r['row'],'missing','','','','',''])
        for uid, cat, dt, sep in group:
            status = 'unique' if len(group)==1 and seen[uid]==1 else 'ambiguous'
            audit.append([r['row'], status, uid, cat, f'{dt:.4f}', f'{sep:.5f}',r['mpc']])
    write('catalogue.csv','row status obsid astcat dt_s offset_arcsec mpc',audit)


def groups(records):
    lon = {r['mpc']:(float(r['east_deg'])+180)%360-180 for r in read('sites.csv')}
    visit = {r['source_row']:r['proposal']+'-'+r['visit'] for r in read('../observations/hst.csv')
             if r['source_row']}
    known = {r['row']:r['astcat'] for r in read('catalogue.csv')
             if r['status']=='unique' and r['astcat']!='UNK'}
    nights, cats = [], []
    for r in records:
        code = r['mpc']
        if code == '250':
            nights.append('HST-'+visit[r['row']])
            cats.append('')  # HST is never included in the ground catalogue experiment
        else:
            # Julian dates change at noon. Use signed local mean solar longitude.
            nights.append(code+'-'+str(int(float(r['jd_ut'])+lon[code]/360)))
            cats.append(known.get(r['row'],''))
    return np.array(nights), np.array(cats)


def covariance(keys, cats, sigma, rho, bias):
    # Add one independent zero-point variance per identified catalogue and axis.
    same = keys[:,None]==keys
    shared = (cats[:,None]==cats) & (cats!='')
    c = np.kron((1-rho)*np.eye(len(keys))+rho*same, np.eye(2))
    return c + bias**2*np.kron(shared,np.eye(2))/np.outer(sigma,sigma)


def check_partials(p, v):
    _, dp, dv = solar_1pn(p,v)
    for j, exact in enumerate(np.hstack([dp,dv]).T):
        h = 1e-6 if j<3 else 1e-8
        def sample(sign):
            z = np.r_[p,v]
            z[j] += sign*h
            return solar_1pn(z[:3],z[3:])[0]
        np.testing.assert_allclose((sample(1)-sample(-1))/(2*h),exact,rtol=1e-6,atol=1e-19)


def main():
    records, *data = inputs()
    if len(sys.argv)>1:
        identify(sys.argv[1],records)
    nights, cats = groups(records)
    use = np.array([r['accept']=='1' for r in records])
    hst = np.array([r['mpc']=='250' for r in records])
    sigma = np.array([[float(r['sigma_ra']),float(r['sigma_dec'])] for r in records])
    t = Time(data[0]+EPOCH, format='jd',scale='tdb')
    sun = get_body_barycentric_posvel('sun',t)[1].xyz.to_value('au/d').T@ROT
    seed = np.array([.9688,.494,-.0715,.0259,.006,.00828,0.])
    check_partials(seed[:3],seed[3:6])
    scores, detail = [], []
    for variant, velocity, rho, bias in [('base',None,0,0), ('solar',sun,0,0),
                                         ('night',sun,.3,0), ('catalogue',sun,.3,.05)]:
        cov = covariance(nights,cats,sigma.ravel(),rho,bias)
        for subset, train in [('ground',use & ~hst), ('full',use)]:
            pick = train.repeat(2)
            w = np.linalg.inv(np.linalg.cholesky(cov[np.ix_(pick,pick)]))
            for model, n in [('gravity',6), ('radial',7)]:
                state, r, j, b = solve(seed,train,n,data,whitening=w,solar_velocity=velocity)
                err = np.linalg.norm(np.linalg.pinv(j)[-1]) if n==7 else None
                d = np.max(abs(r[train]),axis=1)
                test = r[hst & use]
                rms = np.sqrt(np.mean(test**2))
                sky = np.sqrt(np.mean((test*sigma[hst & use])**2))
                key = [variant,subset,model]
                scores.append([*key,train.sum(),len(set(nights[train])),f'{state[-1]:.6f}',
                               '' if err is None else f'{err:.6f}',f'{b@b:.6f}',(d>3).sum(),(d>5).sum(),
                               f'{rms:.6f}',f'{sky:.7f}'])
                for i in np.flatnonzero(use):
                    detail.append([*key,records[i]['row'],nights[i],cats[i],int(train[i]),
                                   *[f'{x:.6f}' for x in r[i]]])
    write('forecast.csv','variant subset model n groups A1 sigma_A1 chi2 above3 above5 HST_rms_sigma HST_rms_arcsec',scores)
    write('forecast-rows.csv','variant subset model row night catalog fitted east_sigma north_sigma',detail)


if __name__ == '__main__':
    main()
