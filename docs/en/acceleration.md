# From measured angles to an extra force

[English contents](index.md) · [Русский](../acceleration.md)

An astrometric measurement constrains a direction at a specific observer time. Fit a trajectory, compute the predicted direction and subtract it from the measurement. Divide each component by its adopted standard deviation to compare observations of different precision. An increasing pattern of residuals along the arc can expose missing dynamics. The late Hubble observations carry particular leverage.

![Normalised residuals for two models](../../figures/residuals.svg)

## One row and the whole arc

Catalina station 703 on 14 October gives about −22.22 and +6.17 arcseconds in row 217 of worksheet ab. Dividing each by 2 arcseconds places the point at (−11.11, +3.09). Compare the same row in cd after adding radial acceleration.

| Workbook selection | Gravity | Additional radial term |
|---|---:|---:|
| Accepted positions | 209 | 209 |
| Positions exceeding 3σ in either component | 30 | 0 |
| Normalised RMS over 418 components | 1.751 | 0.501 |

The paper reports 177 ground and 30 space positions, 207 in total, with 25 outliers in the gravity solution. SBDB solution 16 also uses 207. The acceptance flags alone do not reproduce that mask. Removing a station to obtain the right count would not recover the authors’ selection.

## Testing every pair

Nineteen of 179 ground observations and 11 of 30 Hubble observations exceed 3σ. Deleting any two ground positions leaves 28–30 such events with the published residuals held fixed. Even the matching epochs, angles and uncertainties in rows 103 and 104 at J95 are inside the threshold.

Across all 15,931 pairs our linearised orbit fits give 35 pairs with 25 exceedances. Full numerical integration confirms these cases, yet only 6–8 positions exceed 5σ, versus ten in the paper. The inverse-square acceleration spans 4.835–4.979 μm/s² at 1 au across the linearised trials. This is sensitivity to selection, not a confidence interval. [Pair counts](../../data/fit/pair-counts.csv) · [48 numerical checks](../../data/fit/pair-checks.csv) · [Method](../../data/astrometry/README.md).

## Does one observatory explain the difference?

Holding both published models fixed, remove each of the 28 codes in turn. The first RMS ranges from 1.531 to 1.828. The second ranges from 0.427 to 0.528. Removing Hubble leaves 179 points and RMS values of 1.534 and 0.528. Removing 568 leaves 182 and values of 1.531 and 0.427. The contrast survives all deletions. Conservative uncertainties can contribute to a low RMS. This statistic differs from reduced chi-square.

A refit changes the parameters as well as the data. The next chapters perform that experiment. Acceleration constrains force per unit mass. An off-centre gas jet also produces torque, so a credible explanation must address spin.

## Sources and further reading

- [README.md](../../README.md)
- [Light, colour and the ambiguity of shape](physical-properties.md)
- [README.md](../../data/astrometry/README.md)
- [doi.org · 10.1038/s41586-018-0254-4](https://doi.org/10.1038/s41586-018-0254-4)
- [eso.org · eso1820a.pdf](https://www.eso.org/public/archives/releases/sciencepapers/eso1820/eso1820a.pdf)
- [sbdb-1I.json](../../data/orbital/sbdb-1I.json)
- [stations.csv](../../data/astrometry/stations.csv)
- [stations.py](../../scripts/stations.py)
- [Reconstructing the flyby](orbit.md)
- [O09](../../research/bibliography.md#o09)
- [A fresh fit to the measured positions](refit.md)
