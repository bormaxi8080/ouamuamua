"""Small analytic checks. No archive downloads, T-matrices or site build needed."""
import unittest
import numpy as np
from dust_integral import interval, pol, project, CENTRE, LIMIT


class DustTest(unittest.TestCase):
    def test_interpolation(self):
        # The transposed operator must also work for rapidly varying intensities.
        x = np.array([340.,342.,511.,600.,879.,880.])
        w = np.array([.1,.1,.3,.2,.1,.2])
        for count in (9,17,33,65,129):
            knots = np.linspace(340,880,count)
            values = 1.5+np.sin(knots/3)
            coeff = project(x,w,count)
            self.assertTrue(np.all(coeff>=0))
            self.assertAlmostEqual(coeff@values,w@np.interp(x,knots,values),13)

    def test_positive_intersection(self):
        # P(f) = 3 - 11 f. The overlap is much narrower than the old fraction grid.
        pair = np.array([[.92,1.08,0,0,1.03,.97]]*2)
        v,r,common = np.array(interval(pair)).reshape(3,2)
        np.testing.assert_allclose(v,[3.9/11,4.2/11])
        np.testing.assert_allclose(r,[3.69/11,3.95/11])
        np.testing.assert_allclose(common,[3.9/11,3.95/11])
        np.testing.assert_allclose(pol(pair,.36),[-.96,-.96])

    def test_constant_and_disjoint(self):
        self.assertEqual(interval(np.ones((2,6))),['']*6)
        pair = np.array([[.99,1.01,0,0,.99,1.01],[.992,1.008,0,0,.992,1.008]])
        self.assertEqual(interval(pair),[0.,1.]*3)
        pair[0,4:] = [1.1,.9]
        pair[1,:2] = [1.1,.9]
        result = interval(pair)
        self.assertLess(result[3],result[0])
        self.assertEqual(result[-2:],['',''])

    def test_monotonic_limits(self):
        # Random positive intensities, independently evaluated on a fine grid.
        random = np.random.default_rng(2026)
        f = np.linspace(0,1,2001)
        for _ in range(200):
            pairs = random.uniform(.94,1.06,(2,6))
            s,p = [f[:,None]*pairs[:,k]+(1-f[:,None])*pairs[:,k+4] for k in (0,1)]
            compatible = abs(100*(s-p)/(s+p)-CENTRE)<=LIMIT
            ends = interval(pairs)
            for i,expected in enumerate([*compatible.T,compatible.all(axis=1)]):
                lo,hi = ends[2*i:2*i+2]
                covered = (lo<=f)&(f<=hi) if lo!='' else np.zeros(len(f),bool)
                np.testing.assert_array_equal(covered,expected)


if __name__=='__main__':
    unittest.main()
