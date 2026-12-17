"""Analytic checks for nonuniform grids and intensity pooling, offline with NumPy."""
import unittest
import numpy as np
from radii_integral import average, indices, GRIDS, pol


class RadiusTest(unittest.TestCase):
    def test_nested_radii(self):
        self.assertEqual(list(indices(9,21)),[0,2,4,6,8,10,12,16,20])
        self.assertEqual(list(indices(9,9)),list(range(9)))
        self.assertEqual(list(indices(17,21)),[*range(13),14,16,18,20])
        self.assertEqual(list(indices(21,41)),list(range(0,41,2)))
        with self.assertRaises(AssertionError):
            indices(11,9)

    def test_linear_and_constant(self):
        # A linear function is exact under the trapezoid rule, even on the old grid.
        a = GRIDS[41]
        flux = np.stack([1+2*a,3-4*a])[:,:,None]
        for n in GRIDS:
            np.testing.assert_allclose(average(flux,n,2.),[[1.36],[2.28]])
            np.testing.assert_allclose(average(np.ones_like(flux),n,4.5),1.)

    def test_projected_area(self):
        # Independent integration over each original interval, including the 40 nm end.
        a = GRIDS[9]
        w = a**(-1.5)
        values = np.stack([a**2,np.exp(a)])
        expected = np.trapezoid(w*values,a)/np.trapezoid(w,a)
        np.testing.assert_allclose(average(values,9,3.5),expected)

    def test_intensity_pooling(self):
        # Bright and faint realisations with opposite signs must not cancel.
        sample = np.array([[[6.,2.,0.,0.,1.,1.],[1.,3.,0.,0.,1.,1.]]]*2)
        np.testing.assert_allclose(pol(sample,1.).mean(axis=0),0.)
        np.testing.assert_allclose(pol(sample.mean(axis=1),1.),100/6)


if __name__=='__main__':
    unittest.main()
