# A fresh fit to the measured positions

[English contents](index.md) · [Русский](../refit.md)

Using the workbook selection we obtain a radial amplitude at 1 au of **4.896 ± 0.149 μm/s²**. Micheli and colleagues report 4.92 ± 0.16. Both estimates use the same underlying measurements. Their agreement checks the reconstruction but cannot supply an independent detection.

![Five fits with formal uncertainties](../plots/fit.svg)

| Fit | Positions | A₁ in μm/s² | χ² | Component RMS |
|---|---:|---:|---:|---:|
| Gravity only | 209 | 0 fixed | 1184.22 | 1.683 |
| Gravity and radial force | 209 | 4.896 ± 0.149 | 104.95 | 0.501 |
| All positions | 216 | 4.900 ± 0.149 | 138.85 | 0.501 |
| Exclude Hubble | 179 | 4.064 ± 0.455 | 92.51 | 0.508 |
| Exclude 703 | 207 | 4.944 ± 0.164 | 103.85 | 0.501 |
| Exclude 568 | 182 | 4.880 ± 0.182 | 60.64 | 0.408 |

Without Hubble the arc is shorter and the formal error roughly triples. Omitting 703 gives 207 by coincidence. There is no evidence this is the paper's mask.

## Method

1. Read the measured right ascension, declination, UTC times, station codes, acceptance flags and component errors for 216 positions. Convert packed sexagesimal values, multiplying right ascension in hours by 15. Published residuals are excluded from the objective.
2. Convert reception times to TDB. Use the station coordinates and Earth's rotation for terrestrial observers. Use spacecraft vectors for code 250. Combine with Earth's heliocentric ephemeris in the ecliptic J2000 frame.
3. Initialise from the archived Horizons state at JD 2458040.5. Integrate the Sun, perturbations from eight planets and the Moon, an optional inverse-square radial term and the variational equations with DOP853. Planetary states are interpolated.
4. Iterate the emission time using the distance divided by the speed of light. Project direction errors onto the local east and north axes, differentiate the light-time correction and solve scaled weighted least squares for six or seven parameters.
5. The formal error follows from the design matrix. The 10,000 local draws use a fixed linearisation. See the nonlinear experiment for fresh integrations.

Gravity is Newtonian, coordinates are heliocentric and the baseline errors are diagonal. Catalogue biases, correlations and the authors’ full propagation model can affect the comparison. Run `python3 analysis/fit.py` after installing the analysis dependencies.

## Predicting Hubble from the ground

[Explore the forecast](https://bormaxi8080.github.io/ouamuamua/#physics/orbit) · [Scores](../../data/fit/forecast.csv) · [Catalogue and row audit](../../data/fit/README.md)

Fitting 179 ground positions leaves 30 Hubble positions for testing. Over 60 HST coordinates, the gravity-only prediction has an RMS error of 2.344″ versus 0.375″ with radial acceleration. Adding the solar first post-Newtonian correction, solar motion during light travel and Shapiro delay leaves both values unchanged to three decimals.

There are 49 station-night groups and 165 unambiguous matches to identified MPC catalogues. Assuming within-night correlation 0.30 and a shared 0.05″ catalogue offset uncertainty gives 2.496″ and 0.348″. The radial model wins all four checks without identifying a mechanism.

Including HST in the final fit gives A₁ = 4.840 ± 0.197 μm/s². The gravity model then has ten 5σ outliers as in sheet ab, but rows 56–58 replace 186–188. Agreement in counts cannot recover the original selection.

## Sources and further reading

- [doi.org · 10.1038/s41586-018-0254-4](https://doi.org/10.1038/s41586-018-0254-4)
- [README.md](../../data/astrometry/README.md)
- [angles.csv](../../data/fit/angles.csv)
- [fit.py](../../analysis/fit.py)
- [solutions.csv](../../data/fit/solutions.csv)
- [residuals.csv](../../data/fit/residuals.csv)
- [From measured angles to an extra force](acceleration.md)
- [minorplanetcenter.net · ObsCodes.html](https://minorplanetcenter.net/iau/lists/ObsCodes.html)
- [sites.csv](../../data/fit/sites.csv)
- [hst.csv](../../data/fit/hst.csv)
- [ssd.jpl.nasa.gov · astro_par.html](https://ssd.jpl.nasa.gov/astro_par.html)
- [requests.csv](../../data/fit/requests.csv)
- [planets.csv](../../data/fit/planets.csv)
- [draws.csv](../../data/fit/draws.csv)
- [extract_residuals.py](../../scripts/extract_residuals.py)
- [How stable is the extra acceleration?](robustness.md)
