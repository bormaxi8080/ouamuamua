"""Weighted astrometric fit in the heliocentric ecliptic J2000 frame."""
import csv
from pathlib import Path
import numpy as np
from astropy.time import Time
from astropy.coordinates import EarthLocation
from astropy.utils import iers
from scipy.interpolate import CubicHermiteSpline
from scipy.integrate import solve_ivp

iers.conf.auto_download = False
D = Path(__file__).resolve().parents[1]/'data/fit'
AU, DAY, EPOCH = 149597870.7, 86400., 2458040.5
FACTOR = DAY**2/AU**3
SUN = 132712440041.279419*FACTOR
AUNIT = 1e-9*DAY**2/AU  # one micrometre/s² in au/day²
GM = np.array([22031.868551,324858.592,398600.435507,4902.800118,42828.375816,
               126712764.1,37940584.8418,5794556.4,6836527.10058])*FACTOR
eps = np.deg2rad(84381.448/3600)
ROT = np.array([[1,0,0],[0,np.cos(eps),-np.sin(eps)],[0,np.sin(eps),np.cos(eps)]])


def read(file):
    with (D/file).open(encoding="utf8") as f:
        return list(csv.DictReader(f))


def packed(value):
    x = abs(float(value))
    return np.copysign(x//10000 + (x//100%100)/60 + x%100/3600, float(value))


def inputs():
    records = read('angles.csv')
    t = Time([float(r['jd_ut']) for r in records], format='jd', scale='utc')
    times = t.tdb.jd-EPOCH
    sites = {r['mpc']:r for r in read('sites.csv')}
    hst = {round(float(r['jd_ut']),8):[float(r[k]) for k in 'xyz'] for r in read('hst.csv')}
    geocentric = np.zeros((len(t),3))
    for j,r in enumerate(records):
        if r['mpc']=='250':
            continue
        site = sites[r['mpc']]
        lon,rad = np.deg2rad(float(site['east_deg'])),float(site['rho_cos'])
        geocentric[j] = [rad*np.cos(lon),rad*np.sin(lon),float(site['rho_sin'])]
    site = EarthLocation.from_geocentric(*(6378.137*geocentric.T), unit='km')
    station = site.get_gcrs_posvel(t)[0].xyz.to_value('au').T
    for j,r in enumerate(records):
        if r['mpc']=='250':
            station[j] = hst[round(float(r['jd_ut']),8)]
    planets = read('planets.csv')
    grid = np.arange(-3,84.01,.25)
    pos,vel = [],[]
    for name in ['pl1','pl2','geo','moon','pl4','pl5','pl6','pl7','pl8']:
        a = np.array([[float(row[k]) for k in ['jd_tdb','x','y','z','vx','vy','vz']]
                      for row in planets if row['body']==name])
        curve = CubicHermiteSpline(a[:,0]-EPOCH,a[:,1:4],a[:,4:],extrapolate=False)
        pos.append(curve(grid))
        vel.append(curve(grid,1))
    ephem = CubicHermiteSpline(grid,np.stack(pos,axis=1),np.stack(vel,axis=1),extrapolate=False)
    observer = ephem(times)[:,2] + station@ROT
    ra,dec = np.deg2rad([[15*packed(r['ra_hhmmss']),packed(r['dec_ddmmss'])] for r in records]).T
    east = np.array([-np.sin(ra),np.cos(ra),np.zeros_like(ra)]).T
    north = np.array([-np.cos(ra)*np.sin(dec),-np.sin(ra)*np.sin(dec),np.cos(dec)]).T
    sigmas = np.array([[float(r['sigma_ra']),float(r['sigma_dec'])] for r in records])
    tangent = np.stack([east,north],axis=1)@ROT*206264.806247/sigmas[:,:,None]
    return records,times,ephem,observer,tangent


def solar_1pn(p, v):
    """Schwarzschild correction in au/day² and partials wrt position and velocity."""
    r = np.linalg.norm(p)
    k = SUN*(499.004783836/DAY)**2/r**3
    a = 4*SUN/r - v@v
    b = 4*(p@v)
    force = k*(a*p + b*v)
    dp = k*(a*np.eye(3) - 4*SUN*np.outer(p,p)/r**3 + 4*np.outer(v,v))
    dv = k*(b*np.eye(3) - 2*np.outer(p,v) + 4*np.outer(v,p))
    return force, dp - 3*np.outer(force,p)/r**2, dv


def evaluate(state, times, ephem, observer, tangent, power=2, solar_velocity=None):
    # Integrate the state and its derivatives with respect to all seven parameters.
    mu = SUN-AUNIT*state[6] if power==2 else SUN
    eye = np.eye(3)

    def rhs(t,y):
        p = y[:3]
        planets = ephem(t)
        delta = planets-p
        w = GM/np.linalg.norm(delta,axis=1)**3
        r = np.linalg.norm(p)
        force = -mu*p/r**3 + w@delta - (GM/np.linalg.norm(planets,axis=1)**3)@planets
        jac = mu*(3*np.outer(p,p)/r**5-eye/r**3)
        jac += 3*(delta.T*(w/np.sum(delta**2,axis=1)))@delta - w.sum()*eye
        ds = y[6:].reshape(6,7)
        deriv = jac@ds[:3]
        if solar_velocity is not None:
            correction, dp, dv = solar_1pn(p, y[3:6])
            force += correction
            deriv += dp@ds[:3] + dv@ds[3:]
        if power!=2:
            # d(p / r^(k+1)) / dp
            coeff = AUNIT*state[6]/r**(power+1)
            force += coeff*p
            deriv += coeff*(eye-(power+1)*np.outer(p,p)/r**2)@ds[:3]
        deriv[:,6] += AUNIT*p/r**(power+1)
        return np.concatenate((y[3:6],force,ds[3:].ravel(),deriv.ravel()))

    sol = solve_ivp(rhs,(0,times.max()+.01),np.r_[state[:6],np.eye(6,7).ravel()],
                    rtol=2e-12,atol=1e-14,dense_output=True,method="DOP853")
    if not sol.success:
        raise RuntimeError(sol.message)
    light = 499.004783836/DAY
    te = times
    for _ in range(5):
        q = sol.sol(te).T
        delta = q[:,:3]-observer
        if solar_velocity is not None:
            delta += solar_velocity*(te-times)[:,None]
        distance = np.linalg.norm(delta,axis=1)
        te = times-light*distance
        if solar_velocity is not None:
            ro = np.linalg.norm(q[:,:3],axis=1)
            total = ro + np.linalg.norm(observer,axis=1)
            shapiro = 2*SUN*light**3
            te -= shapiro*np.log((total+distance)/(total-distance))
    u = delta/distance[:,None]
    # O-C projected onto local east, north. Differentiate photon emission time too.
    projection = -tangent/distance[:,None,None]
    res = -np.einsum('ijk,ik->ij',tangent,u)
    dr = q[:,6:].reshape(-1,6,7)[:,:3,:]
    velocity = q[:,3:6]
    grad = light*u
    denom = 1+np.sum(grad*velocity,axis=1)
    if solar_velocity is not None:
        velocity = velocity + solar_velocity
        radial = q[:,:3]/ro[:,None]
        factor = 2*shapiro/(total**2-distance**2)
        grad = (light+factor*total)[:,None]*u - (factor*distance)[:,None]*radial
        denom = 1+np.sum(grad*velocity,axis=1) + factor*distance*np.sum(radial*solar_velocity,axis=1)
    dt = -np.einsum('ij,ijk->ik',grad,dr)/denom[:,None]
    dr += velocity[:,:,None]*dt[:,None,:]
    dr -= u[:,:,None]*np.einsum('ij,ijk->ik',u,dr)[:,None,:]
    return res, projection@dr


def solve(state, mask, params, data, power=2, whitening=None, noise=None, solar_velocity=None):
    state = state.copy()
    for _ in range(10):
        r,j = evaluate(state,*data,power,solar_velocity)
        if noise is not None:
            r = r + noise
        a,b = j[mask,:,:params].reshape(-1,params),r[mask].ravel()
        if whitening is not None:
            a, b = whitening@a, whitening@b
        scale = np.linalg.norm(a,axis=0)
        step = np.linalg.lstsq(a/scale,-b,rcond=None)[0]/scale
        if np.linalg.norm(a@step)<1e-4:
            return state,r,a,b
        state[:params] += step
    raise RuntimeError('fit did not converge')


def main():
    rec,*data = inputs()
    lines = (D.parent/'orbital/horizons-1I.txt').read_text().split('$$SOE')[1].split('$$EOE')[0]
    seed = next(r for r in csv.reader(lines.strip().splitlines()) if float(r[0])==EPOCH)
    state = np.array([*map(float,seed[2:8]),0.])
    use = np.array([r['accept']=='1' for r in rec])
    codes = np.array([r['mpc'] for r in rec])
    summaries = []
    residuals = []
    for name,n,mask in [('gravity',6,use),('radial',7,use),('all',7,np.ones_like(use)),
                        ('no_HST',7,use&(codes!='250')),('no_703',7,use&(codes!='703')),
                        ('no_568',7,use&(codes!='568'))]:
        fit,r,a,b = solve(state,mask,n,data)
        inverse = np.linalg.pinv(a)
        sigma = np.linalg.norm(inverse[-1]) if n==7 else 0.
        row = [name,int(mask.sum()),*fit,sigma,b@b,np.sqrt(np.mean(b*b))]
        print(name,mask.sum(),row[-4:],flush=True)
        summaries.append(row)
        if name in ['gravity','radial']:
            residuals.append(r)
        if name=='radial':
            # Local measurement-noise Monte Carlo, with fixed linearized design.
            rng = np.random.default_rng(20171019)
            samples = fit[-1]+rng.normal(size=(10000,len(b)))@inverse[-1]
            print('p2.5, p50, p97.5',np.percentile(samples,[2.5,50,97.5]))
            np.savetxt(D/'draws.csv',samples,fmt='%.6f',header='A1_um_s2',comments='')
    with (D/'solutions.csv').open('w',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow('model n x y z vx vy vz A1_um_s2 sigma_A1 chi2 rms'.split())
        for row in summaries:
            w.writerow(row[:2]+[f'{v:.13g}' for v in row[2:]])
    with (D/'residuals.csv').open('w',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow('row gravity_ra gravity_dec radial_ra radial_dec'.split())
        for i,r in enumerate(rec):
            w.writerow([r['row']]+[f'{v:.6f}' for rs in residuals for v in rs[i]])


if __name__ == '__main__':
    main()
