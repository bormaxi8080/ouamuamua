# How stable is the extra acceleration?

[English contents](index.md) · [Русский](../robustness.md)

Each experiment refits six state components and a radial amplitude at 1 au. We keep the same 209 flagged positions. The radial vector is A₁ **r** / |**r**|ᵏ⁺¹ for heliocentric position in au. The derivative with respect to position changes with k.

| Force and errors | A₁ in μm/s² | χ² |
|---|---:|---:|
| k = 2 | 4.896 ± 0.149 | 104.95 |
| k = 1 | 3.178 ± 0.097 | 101.03 |
| k = 2 with correlated errors | 4.833 ± 0.198 | 101.77 |

The two independent-error laws differ by about four in chi-square on a short arc. That is insufficient to infer composition. For the third fit we assume a correlation of 0.30 within one station and UTC date for each coordinate separately. UTC dates approximate observing nights. The inverse Cholesky factor acts on both residuals and derivatives. The trial correlation is illustrative. Comparing likelihoods across covariance models requires more than chi-square.

## Station dependence

Repeating the inverse-square fit without each of 28 stations gives a minimum of 4.064 ± 0.455 without Hubble and a maximum of 4.980 ± 0.155 without 309. Removing 568 changes the coefficient little while reducing chi-square to 60.64 on fewer points. This motivates an investigation of the error structure.

## Nonlinear simulation

In fixed tangent planes, replace the nominal normalised residuals by independent unit Gaussian draws. Integrate and solve again for each trial. With seed 20171019 and 256 trials the median is 4.870 and the 2.5 and 97.5 percentiles are 4.588 and 5.178. Only about six draws populate each tail. This is a scale check under idealised errors. Selection, catalogue systematics and relativistic corrections remain outside it. Run `python3 analysis/robustness.py` to reproduce.

## Sources and further reading

- [A fresh fit to the measured positions](refit.md)
- [sensitivity.csv](../../data/fit/sensitivity.csv)
- [nonlinear.csv](../../data/fit/nonlinear.csv)
- [robustness.py](../../analysis/robustness.py)
- [doi.org · 10.1038/s41586-018-0254-4](https://doi.org/10.1038/s41586-018-0254-4)
- [README.md](../../analysis/README.md)
