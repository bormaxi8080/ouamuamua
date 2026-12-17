"""Reproducible sensitivity tests. Shapes are compared without re-fitting production rates."""
import cmath
import csv
import math
from statistics import mean
from measurements import DATA, read


def save(name, headers, rows):
    with (DATA/'audit'/name).open('w',encoding='utf8',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(headers.split())
        for row in rows:
            w.writerow([f'{v:.7g}' if isinstance(v,float) else v for v in row])


def envelope(rows):
    # The range across baselines includes the reported statistical margins.
    return (min(int(r['ratio'])-int(r['stat_sigma']) for r in rows),
            max(int(r['ratio'])+int(r['stat_sigma']) for r in rows))


def polarization(angle, index):
    i=math.radians(angle)/2
    c=math.cos(i)
    z=cmath.sqrt(index**2-math.sin(i)**2)
    rs=abs((c-z)/(c+z))**2
    rp=abs((index**2*c-z)/(index**2*c+z))**2
    return 100*(rs-rp)/(rs+rp)


def dust_spectrum(mode,index,steps=600):
    # Midpoints on a logarithmic grid. Projected area per log radius is a³ dn/da.
    weights=[]
    for j in range(steps):
        a=10**(4*(j+.5)/steps)
        w=math.exp(3.5*(mode-1)*math.log1p(-1/a))/math.sqrt(a)
        weights.append((a,w))
    def thermal(freq):
        wavelength=299792.458/freq  # micrometres
        reflection=abs((index-1)/(index+1))**2
        opacity=16*math.pi*index.imag/(3*wavelength)
        q=(1-reflection)*sum(w*(-math.expm1(-opacity*a)) for a,w in weights)/sum(w for a,w in weights)
        return q*freq**3/math.expm1(6.62607015e-34*freq*1e9/(1.380649e-23*197))
    rows=read('audit/alma.csv')
    obs=[(float(r['flux_uJy']),float(r['rms_uJy']),thermal(int(r['frequency_GHz']))) for r in rows]
    fit=[p for p,r in zip(obs,rows) if r['fit']=='1']
    scale=sum(y*m/s**2 for y,s,m in fit)/sum((m/s)**2 for _,s,m in fit)
    for r,(y,s,m) in zip(rows,obs):
        yield [mode,index.imag,r['frequency_GHz'],r['fit'],y,s,m*scale,(m*scale-y)/s]


def projected(r,limit):
    if r<=limit:
        return 1.
    x=(limit/r)**2
    return x/(1+math.sqrt(1-x))


def annuli(rh,delta,length,steps=5000):
    # Linear steady flow. Delayed H2O release at the gas speed with an exponential length.
    k=149597870.7*delta*math.pi/648000
    tau=82000*rh**2
    decay=.85*tau
    phot=[]
    for a,b in [(0,.5),(.5,1),(1,1.5)]:
        flux=0.
        for j in range(steps):
            u=math.log(40*decay)*(j+.5)/steps
            r=math.exp(u)-1
            p=math.exp(-r/decay)
            if length:
                p=decay/(decay-length)*(p-math.exp(-r/length))
            flux+=(1+r)*p*(projected(r,k*b)-projected(r,k*a))
        phot.append(flux/(b*b-a*a))
    return [y/phot[0] for y in phot]


def swan(rh,length,dt=.1):
    # Impulse response to a single release. Constant rh, residence inside a projected cylinder.
    tw,oh,h=[v*rh*rh/86400 for v in (82000,225000,1500000)]
    count=round(300/dt)
    def residence(v):
        return [math.exp(-(i+.5)*dt/h)*projected((i+.5)*dt*86400*v,5e6) for i in range(count)]
    # Integrate the exponential against a linear interpolant in each time step.
    # Preserves delays shorter than dt (e.g. a 500 km source).
    def delay(values,tau):
        if not tau:
            return values
        d=math.exp(-dt/tau)
        c=-math.expm1(-dt/tau)*tau/dt
        prev=0.
        result=[]
        for i,x in enumerate(values):
            y=values[i-1] if i else 0.
            prev=d*prev+(1-c)*x+(c-d)*y
            result.append(prev)
        return result
    prompt=delay(residence(20.),tw)
    later=delay(delay(residence(8.),oh),tw)
    response=delay([a+b for a,b in zip(prompt,later)],length/(.85*86400))
    norm=sum(response)
    return [(i*dt+dt/2,x/norm) for i,x in enumerate(response)]


def water():
    observations=read('audit/miri.csv')
    for visit,rh,delta in [('6',2.202,1.799),('15',2.541,1.826)]:
        rows=[r for r in observations if r['visit']==visit]
        def ratio(field):
            def avg(lo):
                return mean(float(r[field]) for r in rows if float(r['r0'])==lo)
            return avg(1)/avg(0)
        for length in [0,500,2000,10000,50000]:
            shells=annuli(rh,delta,length)
            kernel=swan(rh,length)
            yield [visit,length,ratio('line_MJy_sr_nm'),ratio('continuum_MJy_sr'),shells[1],shells[2],
                   sum(t*w for t,w in kernel),sum(w for t,w in kernel if t<3),sum(w for t,w in kernel if t<10)]


def main():
    save('water.csv','visit length_km line_ratio continuum_ratio model_mid model_outer mean_days within3 within10',water())
    save('emission.csv','mode_um k GHz fit measured_uJy rms_uJy predicted_uJy residual_rms',
         (row for k in [.03,.1,.3] for m in [100,1000] for row in dust_spectrum(m,complex(1.6,k))))
    save('reflection.csv','date band angle k measured_pct stat_pct predicted_pct',
         ([r['date'],r['band'],r['phase_deg'],k,r['Pr_pct'],r['error_pct'],polarization(float(r['phase_deg']),complex(1.6,k))]
          for k in [.03,.1,.3] for r in read('comparison/polarimetry.csv')))


if __name__=='__main__':
    main()
