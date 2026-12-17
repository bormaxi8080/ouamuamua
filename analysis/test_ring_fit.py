"""Optional spectral solver tests with the same NumPy and Astropy environment as ring_fit."""
import unittest
import numpy as np

from ring_fit import annulus, measure_pair, solve


class SharedSamples(unittest.TestCase):
    def setUp(self):
        x=np.linspace(-1,1,100)
        self.design=np.column_stack([np.exp(-100*x*x),x**0,x,x**2,x**3])
        self.spectrum=self.design@np.array([.32,3.,-.1,.05,.02])

    def test_line_injection(self):
        sigma=np.linspace(.5,2,len(self.spectrum))
        fit=solve(self.design,self.spectrum,sigma,3)
        self.assertAlmostEqual(fit[0],.32,places=11)
        self.assertEqual(fit[2],100)
        self.assertIsNone(solve(self.design*0,self.spectrum,sigma,3))

    def test_intersection_and_edge(self):
        # Only one in-bounds spaxel. The two masks differ, their union removes 20%.
        a=self.spectrum.copy()
        a[:10]=np.nan
        b=self.spectrum.copy()
        b[10:20]=np.nan
        a[15]=1e6
        sigma=np.ones((100,1,1))
        def pair():
            return [(None,y[:,None,None],sigma,(-16,0),None) for y in (a,b)]
        templates={gas:(slice(None),self.design) for gas in ['CO2','H2O']}
        result=measure_pair(pair(),templates)
        self.assertEqual(len(annulus(0,0)),212)
        self.assertEqual(set(result),{(2,16,0),(3,16,0)})
        for start in (0,3,6,9):
            self.assertAlmostEqual(result[3,16,0][start],.32,places=10)
            self.assertEqual(result[3,16,0][start+2],80)
        b[20]=np.nan
        self.assertEqual(measure_pair(pair(),templates),{})


if __name__=='__main__':
    unittest.main()
