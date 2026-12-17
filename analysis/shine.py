"""Two held-out dates in O13, Table 2. One geometry for shadows, light and torque."""
import csv
from pathlib import Path

import numpy as np
from astropy.time import Time
from scipy.interpolate import CubicHermiteSpline

DATA = Path(__file__).resolve().parents[1]/'data'
OUT = DATA/'physics'


def unit(v):
    return v / np.linalg.norm(v,axis=-1,keepdims=True)


def surface():
    """Closed, deliberately asymmetric mesh in metres. Origin at uniform-density COM."""
    vertices = []
    for i in range(1,5):
        for j in range(10):
            a,b = i*np.pi/5, j*np.pi/5
            p = np.array([70*np.sin(a)*np.cos(b),38*np.sin(a)*np.sin(b),26*np.cos(a)])
            if j==2 and i in (2,3):
                p *= .36
            vertices.append(p)
    vertices += [[0,0,26],[0,0,-26]]
    faces = []
    for j in range(10):
        m = (j+1)%10
        faces.extend([[40,j,m],[41,30+m,30+j]])
        for i in range(0,30,10):
            a,b = i+j,i+m
            faces.extend([[a,a+10,b],[b,a+10,b+10]])
    mesh = np.array(vertices)[faces]
    vol = np.linalg.det(mesh)/6
    assert np.all(vol>0)
    return mesh - np.average(mesh.sum(axis=1)/4,axis=0,weights=vol)


def clear(origins, ray, mesh):
    """Visibility from each centroid towards infinity using two-sided triangle hits."""
    a,b,c = mesh.transpose(1,0,2)
    h = np.cross(ray,c-a)
    det = np.sum((b-a)*h,axis=1)
    keep = abs(det)>1e-10
    inv = np.divide(1.,det,out=np.zeros_like(det),where=keep)
    s = origins[:,None,:]-a
    u = np.einsum('ijk,jk->ij',s,h)*inv
    q = np.cross(s,b-a)
    v = (q@ray)*inv
    t = np.einsum('ijk,jk->ij',q,c-a)*inv
    return ~np.any(keep & (u>=-1e-10) & (v>=-1e-10) & (u+v<=1+1e-10) & (t>1e-7),axis=1)


def geometry(t):
    def ephemeris(body):
        text = (DATA/'orbital'/('horizons-'+body+'.txt')).read_text()
        lines = text.split('$$SOE')[1].split('$$EOE')[0].strip().splitlines()
        grid = np.array([[float(r[0]),*map(float,r[2:8])] for r in csv.reader(lines)])
        return CubicHermiteSpline(grid[:,0]-2400000.5,grid[:,1:4],grid[:,4:],extrapolate=False)
    target = ephemeris('1I')
    observer = ephemeris('earth')(t)
    emit = t
    for _ in range(4):
        p = target(emit)
        delta = observer-p
        dist = np.linalg.norm(delta,axis=1)
        emit = t-dist*499.004783836/86400
    return emit,unit(-p),unit(delta),np.linalg.norm(p,axis=1),dist


def sample(mesh,sun,view,r,angles):
    a,b,c = mesh.transpose(1,0,2)
    centers = mesh.mean(axis=1)
    face = np.cross(b-a,c-a)/2
    area = np.linalg.norm(face,axis=1)
    normal = unit(face)
    def rotate(v):
        x,y,z = v
        return np.array([x*np.cos(angles)+y*np.sin(angles),
                         y*np.cos(angles)-x*np.sin(angles),np.full_like(angles,z)]).T
    result = []
    for s,o in zip(rotate(sun),rotate(view)):
        mu0,mu = np.maximum(normal@s,0),np.maximum(normal@o,0)
        incoming,outgoing = clear(centers,s,mesh),clear(centers,o,mesh)
        lit = mu0*area*incoming
        common = lit*mu*outgoing
        lambert = common.sum()
        ls = (common/np.maximum(mu0+mu,1e-12)).sum()
        # Absorbed solar momentum alone, regardless of visibility from Earth.
        torque = np.cross(lit@centers,-s)*.9*1361/(299792458*r*r)
        result.append([lambert,ls,torque[2],sum((mu0>0)&~incoming),sum((mu>0)&~outgoing)])
    return np.array(result)


def select(models,y,error,train):
    """Choose the phase and period without ever indexing the test magnitudes."""
    diff = y[train,None]-models[train]
    offsets = np.average(diff,axis=0,weights=error[train]**-2)
    loss = np.sum(((diff-offsets)/error[train,None])**2,axis=0)
    i = np.argmin(loss)
    return i,models[:,i]+offsets[i],loss[i]


def experiment(instrument, rows, mesh):
    mag,err = np.array([[float(r['mag']),float(r['sigma'])] for r in rows]).T
    train = np.array([r['split']=='train' for r in rows])
    times = Time([float(r['mjd_utc']) for r in rows],format='mjd',scale='utc')
    emit,sun,obs,r,d = geometry(times.tdb.mjd)
    alpha = np.arccos(np.sum(sun*obs,axis=1))
    hours = 24*(emit-emit[0])
    grid = np.array([(p,theta) for p in range(6,11) for theta in range(0,360,15)])
    curves = np.array([sample(mesh,s,o,x,2*np.pi*(t/grid[:,0]+grid[:,1]/360))
                       for s,o,x,t in zip(sun,obs,r,hours)])
    smooth = (np.sin(alpha)+(np.pi-alpha)*np.cos(alpha))/np.pi
    series,summary = [],[]
    for law,area in [('sphere',smooth[:,None]),('Lambert',curves[:,:,0]),('LS',curves[:,:,1])]:
        models = 5*np.log10(r*d)[:,None]-2.5*np.log10(area)
        i,pred,chi = select(models,mag,err,train)
        modified = mag.copy()
        modified[~train] += 10
        assert np.array_equal(select(models,modified,err,train)[1],pred)
        diff = (pred-mag)[~train]
        rmse = np.sqrt(np.mean(diff**2))
        trial = ['',''] if law=='sphere' else grid[i].tolist()
        summary.append([instrument,rows[0]['band'],law,*trial,train.sum(),(~train).sum(),
                        chi,rmse,np.mean(abs(diff)),np.sqrt(np.mean((diff/err[~train])**2))])
        for j,row in enumerate(rows):
            physical = [0.,0,0] if law=='sphere' else curves[j,i,2:]
            series.append([instrument,row['band'],law,row['mjd_utc'],row['split'],r[j],d[j],
                           np.rad2deg(alpha[j]),mag[j],err[j],pred[j],pred[j]-mag[j],*physical])
    return summary,series


def write(name,fields,values):
    with (OUT/name).open('w',newline='') as f:
        w = csv.writer(f,lineterminator='\n')
        w.writerow(fields.split())
        for row in values:
            w.writerow([f'{v:.9g}' if isinstance(v,float) else v for v in row])


def main():
    with (OUT/'belton.csv').open() as f:
        rows = list(csv.DictReader(f))
    mesh = surface()
    assert clear(np.array([[0.,0.,150.],[0.,0.,0.]]),np.array([0.,0.,1.]),mesh).tolist()==[True,False]
    summary,series = [],[]
    for instrument in ['HST','CFHT']:
        a,b = experiment(instrument,[r for r in rows if r['instrument']==instrument],mesh)
        summary.extend(a)
        series.extend(b)
    write('surface.csv','ax ay az bx by bz cx cy cz',mesh.reshape(-1,9))
    write('skill.csv','instrument band law period_h angle_deg train test train_chi2 rmse_mag mae_mag rms_sigma',summary)
    write('predictions.csv','instrument band law mjd_utc split au delta_au phase_deg mag sigma prediction residual torque_z_Nm shadowed hidden',series)


if __name__=='__main__':
    main()
