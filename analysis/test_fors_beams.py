"""Analytic, synthetic-source and subpixel checks for FORS2. No data download."""
import unittest
import numpy as np
from fors_beams import aperture, background, centroid, integrate, X0, Y0
from fors_stokes import efficiency, polar, subtract


class TestBeams(unittest.TestCase):
    def test_rim_weights(self):
        for x,y,r in [(61.51,50.5,4),(60.,50.,8),(59.7,51.6,36)]:
            _,w = aperture(x,y,r)
            self.assertAlmostEqual(w.sum()/(np.pi*r*r),1.,delta=.0005)
            a = (np.arange(32)+.5)/32-.5
            for j,i in zip(*np.where((w>0)&(w<1))):
                dx = i+round(x)-r-1-x+a
                dy = j+round(y)-r-1-y+a
                self.assertEqual(w[j,i],np.mean(dx[:,None]**2+dy**2<r*r))

    def test_identical_stokes_under_gain(self):
        for g in (.7,1.,1.006,1.5):
            sample = [(g*(1+d),.01,1-d,.01) for d in (.031,-.015,-.031,.015)]
            self.assertAlmostEqual(efficiency(sample)[2],g)
            for method,gain in [('diff',g),('ratio',1.)]:
                z = polar(sample*2,gain,method,45)
                np.testing.assert_allclose(z[:6],[3.1,-1.5,-1.5,-3.1,0,0],atol=1e-12)
                np.testing.assert_allclose(z[6:],np.array(polar(sample,gain,method,45)[6:])/np.sqrt(2))

    def test_reject_oversubtraction(self):
        with self.assertRaises(ValueError):
            subtract(dict(gross=200,area=10,variance=1),dict(level=21,sigma=1,kept=40))

    def test_null_detects_reversal(self):
        pairs = [(1+d,1.,1-d,1.) for d in (.015,0.,-.015,0.)]
        q,u,_,_,nq,nu,*_ = polar(pairs+pairs[2:]+pairs[:2])
        np.testing.assert_allclose([q,u,nq,nu],[0.,0.,1.5,0.],atol=1e-12)

    def test_synthetic_pair(self):
        yy,xx = np.mgrid[:212,:446]
        pairs = []
        for d in (.008,-.003,-.008,.003):
            image = np.full(xx.shape,500.)
            for y0,amp in [(166,1.006*(1+d)),(75,1-d)]:
                image += 7000*amp*np.exp(-((xx-222.2)**2+(yy-y0+Y0-.3)**2)/(2*1.9**2))
            image[48:51,90:93] = 60000
            pair = []
            for guess in [166,75]:
                x,y,_ = centroid(image,guess)
                np.testing.assert_allclose([x+X0,y+Y0],[1022.2,guess+.3],atol=.001)
                sky = background(image,x,y,'left')[0]
                self.assertEqual(sky,500.)
                gross,area,variance = integrate(image,x,y,8,1.25,2.7)
                pair.extend([gross-sky*area,variance])
            pairs.append(pair)
        np.testing.assert_allclose(polar(pairs,efficiency(pairs)[2])[:2],[.8,-.3],atol=1e-6)


if __name__=='__main__':
    unittest.main()
