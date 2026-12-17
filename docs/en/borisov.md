# 2I/Borisov and its hidden nucleus

[English contents](index.md) · [Русский](../borisov.md)

![Borisov on 12 October 2019](../../img/heic1918a.jpg)

*Hubble, NASA, ESA, D. Jewitt (UCLA). CC BY 4.0. Dust scatters most of the light around the unresolved centre.*

Gennady Borisov discovered the inbound comet on 30 August 2019. Spectra obtained on 24 and 26 September measured CN. The archived trajectory reaches 2.007 au from the Sun on 8 December. ALMA detected CO and HCN on 15–16 December. The closest approach to Earth came on 28 December at about 1.937 au. The outbound outburst motivated a search for fragments.

## Several ways to constrain size

Assigning all central light to the nucleus overestimates its area at fixed albedo. Removing coma light requires a radial profile and the instrumental point spread function. Converting the remainder into a radius still requires reflectance and a phase model.

Recoil instead relates gas momentum to mass. For a density of 500 kg/m³ one dynamical study found a lower radius bound of 0.2 km. Water sublimation modelling gave a lower bound of 0.37 km with different assumptions. Both can hold simultaneously. Averaging two lower bounds as radius measurements would be misleading.

## Gas and solids

Dividing the simultaneous ALMA rates yields approximately 630 CO molecules per HCN molecule. Recovering subsurface inventory also requires a thermal and transport model. Millimetre grains, polarization and gaseous atomic nickel probe grain structure, scattering and low-temperature metal release respectively. Optical colour alone cannot recover these quantities for 1I.

[VLT polarimetry](https://doi.org/10.1038/s41467-021-22000-x) found unusually high polarization and a spatially homogeneous polarization pattern. Compare phase angles and possible gas-line contamination before using Hale–Bopp as a reference. The [large-grain model](https://doi.org/10.1038/s41550-021-01336-w) favours compact grains larger than roughly 1 mm in radius. The [author correction](https://doi.org/10.1038/s41550-021-01367-3) adds an affiliation. It leaves that result intact. A joint dust model should reproduce both measurements with wavelength-dependent grain weighting.

## Comparing at 28.2°

[Choose number or area](https://bormaxi8080.github.io/ouamuamua/#compare/dust) · [VLT observations](https://www.nature.com/articles/s41467-021-22000-x#Tab1) · [3 December geometry, Table S1](https://arxiv.org/pdf/2104.13545v1#page=12)

![Polarisation in three bands and the area contributed by different grain radii](../plots/borisov-dust.svg)

*Top, measured Pᵣ in percent versus phase angle. The white line marks 28.2°. Bottom, relative area per unit radius in two models. The horizontal axis is log base ten of radius in μm. A value of 3 corresponds to 1 mm.*

ALMA observed dust on 2 and 3 December 2019. Interpolation of later VLT data to the 3 December geometry gives 3.12% in V, 3.63% in R and 3.96% in I. The I endpoints span 4.34° and one comes from poor seeing. Matching angles leaves uncertainty from changes in the coma.

In the [Divine distribution](https://arxiv.org/pdf/2104.13545v1#page=7) with a 1 mm mode, area per unit radius peaks at 2.332 mm. Different radii can dominate number and area. Testing the same mixture against polarisation requires scattering calculations for specific porosity and composition. [Equations and data](../../data/comparison/README.md).

## Can one model explain both signals?

For smooth spheres with a size mode of 1 mm and refractive index 1.6 + 0.1i, fit a single scale at 197 K to [ALMA fluxes](../../data/audit/alma.csv) at 350, 236 and 139 GHz. The [prediction](../../data/audit/emission.csv) at the withheld frequency of 106 GHz is 8.43 μJy. The measurement of 8 ± 6 μJy is consistent with it, but too noisy to claim a detection.

[Polarisation](../../data/audit/reflection.csv) gives a sharper test. At a phase angle of 18.06°, external reflection from a smooth surface gives +3.12% in V. The VLT measured −1.05 ± 0.15%. The model misses even the sign. Large particles remain possible. Surface structure and a mixture of sizes deserve testing against both signals.

### Does a mixture solve the problem?

![VLT measures negative polarisation in V and R at 18.06 degrees while the selected mixture predicts positive values](../plots/mixtures.svg)

*Teal bars show the 20 March 2020 observations with 1σ errors. Orange bars show predictions. The ranking used observations above 20° and three ALMA frequencies, excluding the points shown.*

Across [60 mixtures](../../data/reduction/mixtures.csv) we vary the radius of the fine grains, their fraction of the projected area and the void fraction. Both populations share one material index. Intensities add before we compute polarisation. Area fractions differ from mass fractions.

Thirteen mixtures give negative V polarisation at 18.06°. The lowest score occurs with 5% fine compact grains of median radius 0.2 μm. At 106 GHz the predicted 10.18 μJy agrees within the uncertainty. In V and R the predictions are +1.05% and +2.00% against [−1.05% and −0.82%](../../data/comparison/polarimetry.csv). Even this fit is poor. The [effective medium](../../data/reduction/README.md) represents voids through a changed refractive index. It omits aggregate shape and scattering between constituents.

## Light exchanged between neighbouring grains

The [aggregate experiment](https://bormaxi8080.github.io/ouamuamua/#compare/retrieval) compares isolated spheres with four touching spheres arranged in a chain or a tetrahedron. The [silicate index](../../data/retrieval/indices.csv) varies with wavelength. We allow each sphere to scatter light from its neighbours, then disable this exchange while retaining phase differences.

![At a fine area fraction of five per cent a chain of 0.28 μm spheres gives negative V but positive R polarisation](../plots/dust-clusters.svg)

*Four circles mark a chain, a triangle and circle a tetrahedron. The horizontal axis gives the radius of a single sphere. The horizontal dotted line marks VLT. Each shape uses 1,024 orientations.*

Of [150 mixtures](../../data/retrieval/aggregate.csv), 60 include multiple scattering. With 256 orientations ten give negative polarisation in both bands at 18.06°. [Quadrupling the sample](../../data/retrieval/orientations.csv) leaves eight. On the original grid the best coupled case is a tetrahedron with 0.28 μm spheres and a 5% area fraction. It predicts 8.22 μJy at 106 GHz. Both optical predictions remain positive in the figure. Even this case has a sum of squared normalised residuals of 1,759 over ten fitted points. Other materials and size distributions should face the same withheld tests.

## How many orientations are enough?

Negative optical polarisation is a stringent test of Borisov dust models. [Compare chains and tetrahedra](https://bormaxi8080.github.io/ouamuamua/#compare/calibration) made of silicate with either zero or 25% graphite by volume. Each mixture includes four monomer radii between 0.08 and 0.20 μm. A steeper size law favours smaller particles.

![Each band ranks 36 mixtures by polarisation at 512 orientations. All of these predictions lie above the negative VLT measurement](../plots/dust-orders.svg)

*Each triplet shows multipole order and orientation count from left to right. Each filter has its own ranking. The white dashed line marks the VLT observation.*

Raising the order from 5 to 8 changes polarisation by a median absolute 0.008 percentage points. Increasing the number of orientations from 128 to 512 changes it by 0.105 points, reaching 0.814 in one case. All [72 denser-grid values](../../data/calibration/precision.csv) are positive. VLT measured −1.05 ± 0.15% in V and −0.82 ± 0.13% in R. These mixtures miss the sign. The new grid excludes the previous 0.28 μm radius. That case and near-zero predictions especially need further convergence checks.

## Is the sign stable near zero?

For chains of four silicate spheres up to 0.20 μm, the V prediction moves from +0.060% to −0.168% to +0.037% as the [orientation count](../../data/repeat/polar.csv) increases from 512 to 1,024 and 2,048. A small change flips the sign twice.

![Larger monomers lower the predicted chain polarisation. The extended tetrahedron model has opposite signs in V and R](../plots/polar-grid.svg)

*The horizontal axis counts orientations. C denotes a chain and T a tetrahedron. Numbers give the upper radius in μm. Area share 50%, slope 2.5, order 10.*

[Extend the grid to 0.28 μm](https://bormaxi8080.github.io/ouamuamua/#compare/repeat). The tetrahedron predicts −1.188% in V, within the measured −1.05 ± 0.15%. In R it gives +2.574% against −0.82 ± 0.13%. None of the 42 cases at order 10 and 2,048 orientations agrees with both bands within one reported uncertainty. This statement applies to the [tested mixtures](../../data/repeat/README.md) at a single phase angle of 18.06°.

### Why does the size spacing matter?

The gap between 0.20 and 0.28 μm is twice that between 0.16 and 0.20 μm. Our discrete mixture weights each radius by the size law and area. To approximate a continuous distribution, [include the interval width](../../data/systematics/ensemble.csv). Combine intensities before calculating polarisation.

![Interval weighting moves the silicate chain towards VLT in R and away in V. Adding graphite gives positive polarisation for both shapes](../plots/dust-weights.svg)

*Points show means and bars span four sets of 1,024 orientations. C means chain and T tetrahedron. Percentages give the graphite volume fraction. Multipliers 1 and Δa distinguish the two weighting rules. The dashed line shows VLT. Aggregate area share 50%, slope 2.5, order 8.*

For a silicate chain the mean R polarisation shifts from −0.009% to −0.919%. The latter is close to the VLT measurement of −0.82 ± 0.13%. Yet in V the mean shifts from −4.718% to −5.612%, far from −1.05 ± 0.15%. [Change composition and weights](https://bormaxi8080.github.io/ouamuamua/#compare/systematics/sampling). None of the four repeats for any of the [72 variants](../../data/systematics/bands.csv) reaches both intervals together. Shared orientations allow paired comparisons. The test probes numerical averaging at one phase angle.

### How much do the VLT passbands matter?

On 20 March 2020 [Bagnulo and colleagues](https://www.nature.com/articles/s41467-021-22000-x#Tab1) measured polarisation at a phase angle of 18.06° in two broad bands. Sunlight and [FORS2 filter transmission](https://www.eso.org/sci/facilities/paranal/instruments/fors/inst/Filters/curves.html) weight each wavelength differently. We add the two polarised intensities separately before forming their relative difference.

[Compare two shapes](https://bormaxi8080.github.io/ouamuamua/#compare/validation/filters) made of four touching silicate spheres. They supply half the area. The size exponent is 2.5. We use nine radii from 0.08 to 0.28 μm, order 10 and 256 orientations.

| Model | V, 550 nm | V band | R, 650 nm | R band |
|---|---:|---:|---:|---:|
| Chain | −4.00% | −4.68% | −0.81% | −1.23% |
| Tetrahedron | −1.08% | −1.88% | +0.20% | +0.65% |

At a single wavelength the chain appears to match the measured R value (−0.82 ± 0.13%) and the tetrahedron matches V (−1.05 ± 0.15%). Both coincidences disappear after integration. Agreement at one wavelength is weak evidence for a particular shape.

![Passband polarisation in V and R versus size exponent for chains and tetrahedra of silicate spheres.](../plots/vlt-bands.svg)

The [calculation](../../data/validation/polarisation.csv) uses three nodes per band. Finer size, orientation and wavelength sampling can change the result. Laboratory filter curves omit some losses between the atmosphere and the detector.

### Which photons set the result?

The [observations on 20 March 2020](https://www.nature.com/articles/s41467-021-22000-x#Tab1) give us a way to test the required spectral resolution. Each wavelength contributes light polarised perpendicular and parallel to the scattering plane. A detector counts photons. We sum the two channels separately with their spectral weights, then divide the difference by the sum.

[Compare the FORS2 response terms](https://bormaxi8080.github.io/ouamuamua/#compare/validation/fors2) for any of the 36 dust mixtures. The [ESO log](../../data/bands/exposures.csv) has eight exposures in each filter. Airmass fell from 1.568 to 1.474 as the comet rose. We use the [mean Paranal extinction curve](https://arxiv.org/pdf/1011.6156#page=15) at the recorded airmasses, two idealised aluminium reflections and [laboratory quantum efficiency for Thor](https://www.eso.org/sci/php/optdet/instruments/fors2/qeu.html), the primary chip.

| Photon weights | Mean V wavelength, nm | Mean R wavelength, nm |
|---|---:|---:|
| Solar spectrum and filter | 556.60 | 651.68 |
| Adding only the atmosphere | 557.37 | 653.30 |
| Only the mirrors | 556.38 | 650.96 |
| Only the detector | 558.84 | 653.96 |
| All three factors | 559.30 | 654.82 |

![Difference in cumulative photon fractions between the combined response and filter alone. The largest short-wavelength deficit is about three percentage points in both bands.](../plots/dust-response.svg)

At each wavelength we compare the fraction of photons arriving shortward of it. In V, for instance, the share below 553 nm falls by 2.89 percentage points. Both curves return to zero on the right because each band is normalised to its own photon count. This graph cannot give the absolute light loss.

### What limits the precision?

The [129-wavelength calculation](https://bormaxi8080.github.io/ouamuamua/#compare/validation/wavelengths) has a spacing of 4.22 nm. We change one grid at a time and record the largest absolute change in polarisation across 36 mixtures. The numbers below are percentage points for the combined response.

| Grid change | V | R |
|---|---:|---:|
| 9 → 17 wavelengths | 0.22481 | 0.10630 |
| 33 → 65 wavelengths | 0.00516 | 0.00144 |
| 65 → 129 wavelengths | 0.00147 | 0.00035 |
| 5 → 9 radii | 1.01949 | 0.72270 |

![Maximum change in polarisation over four wavelength refinements. Each step on the vertical scale represents a factor of ten.](../plots/dust-resolution.svg)

The reported observational errors are 0.15 and 0.13 percentage points. The last spectral refinement changes each result by less than one hundredth of its observational error. Size sampling remains a large source of uncertainty. Switching from the filter alone to the combined response moves V by up to 0.118 points and R by 0.104. Varying only the airmass over the eight exposures in either band gives a [range](../../data/bands/exposure_effects.csv) of at most 0.0014 points.

[Rotate the grains](https://bormaxi8080.github.io/ouamuamua/#compare/validation/orientations) in a chain of four silicate spheres. Set the size exponent q to 2.5 and let chains account for 20% of the geometric area. The first run gives −1.045% in V, almost exactly the measured value. The second run with the same physical parameters gives −0.009%. A single favourable run can be misleading.

![Polarisation of silicate chains for four independent sets of 256 orientations. The fifth row pools intensities across all 1024 orientations.](../plots/dust-rotations.svg)

Pooling 1024 orientations gives −0.6344% in V and +1.1894% in R. Even the sign disagrees in R. The standard deviations across runs are 0.526 and 0.375 percentage points respectively. This spread comes from sampling rotations in the model. It gives no evidence for changes in the comet.

### Can the aggregate fraction reconcile both bands?

[Allow any area fraction](https://bormaxi8080.github.io/ouamuamua/#compare/validation/admixture) from 0 to 100%. For this example V permits 21.91–24.16%, while R needs 51.76–57.49%. These intervals do not overlap. Each intensity is linear in area fraction, so the bounds can be solved exactly given the intensities.

![Predicted polarisation against the area fraction of chains. The V curve reaches its observed value at a lower fraction than the R curve.](../plots/dust-fractions.svg)

We tested two shapes, two compositions and three size exponents. [None of the twelve combinations](../../data/bands/allowed.csv) admitted a common fraction for V and R in the pooled calculation. The same held in each individual run. This finding is conditional on the selected aggregates, a Fresnel model for large grains and a shared composition for the two components. [Methods and limitations](../../data/bands/README.md).

## What changes with radius spacing?

Return to four silicate spheres in a chain, q = 2.5 and 20% of the area. The previous grid stepped by 20 nm from 80 to 200 nm, then jumped to 240 and 280 nm. If polarisation changes rapidly with size, missing two radii can shift the prediction for the whole mixture.

[Compare five grids](https://bormaxi8080.github.io/ouamuamua/#compare/validation/radii) using the same 2,048 rotations, 65 wavelengths and response including air, mirrors and detector. To isolate the switch from 129 wavelengths to 65, we first kept the original nine radii and four rotation runs. Across 36 mixtures the [largest changes](../../data/radii/stability.csv) were 0.00147 percentage points in V and 0.00035 in R.

![Differences in V and R polarisation for five size grids of silicate chains relative to the 21-radius grid. The final row is zero by definition.](../plots/radii-steps.svg)

The nine-radius grid gives +1.1883% in R. Adding just 220 and 260 nm moves it to +1.3117%. A 10 nm spacing gives +1.3359%. The first shift nearly equals the quoted uncertainty in R. Across all 36 mixtures, the largest change from nine to 21 radii in R is 0.296 percentage points.

### When two estimates agree

[Eight runs](https://bormaxi8080.github.io/ouamuamua/#compare/validation/scrambles) use 256 rotations each. Each has a separately scrambled Sobol sequence, reused across wavelengths and radii. We pool perpendicular and parallel intensities separately so that brighter particles carry more weight.

![Eight runs at 21 radii followed by the first four, the new four and all eight pooled. R remains positive throughout.](../plots/radii-runs.svg)

The first four runs give −0.6878% in V. The new four give −0.6914%, only 0.0036 percentage points away. Individual runs range from −1.1092% to −0.0782%. Chain symmetry gives us a way to check the pooled prediction.

### The direction of the chain is sufficient

Rotating four spheres about the line through their centres changes nothing. We can [integrate over axis directions](https://bormaxi8080.github.io/ouamuamua/#compare/validation/axis) on a grid in the cosine of the angle to the incoming light and in azimuth. Each direction has a weight. We can then refine the angular and size grids separately.

| Calculation at 20% area | V, % | R, % |
|---|---:|---:|
| 21 radii, 2,048 rotations | −0.6896 | +1.3359 |
| 21 radii, 40 × 40 directions | −0.4524 | +1.5047 |
| 41 radii, 24 × 24 directions | −0.4529 | +1.5103 |
| 41 radii, 40 × 40 directions | −0.4532 | +1.5103 |
| [VLT, 20 March 2020](https://www.nature.com/articles/s41467-021-22000-x#Tab1) | −1.05 ± 0.15 | −0.82 ± 0.13 |

On the same 21-radius grid, changing how we average orientations shifts V by 0.237 percentage points, more than the measurement error. At 50% area even the sign in R changes, from −0.3150% to +0.0209%. Both predictions miss the observed range.

![Maximum shifts across 18 chain mixtures on a logarithmic scale. The left pair refines the radius grid and the right pair refines axis directions. Going from 24 to 40 nodes per coordinate shifts both bands by less than 0.001 percentage points.](../plots/radii-axis.svg)

At 40 × 40 directions, halving the radius step from 10 to 5 nm changes V by at most 0.0129 percentage points and R by 0.0115. Both shifts are below one tenth of the corresponding measurement errors in all 18 chain mixtures. A general rotation about a single axis changes a tetrahedron. This check therefore applies only to chains.

### How do the allowed fractions change?

[Test the entire range of area fractions](https://bormaxi8080.github.io/ouamuamua/#compare/validation/fractions). Each label gives the number of radii and the number of rotations or axis directions. The first row reproduces the old 129-wavelength grid. The others use 65 wavelengths. Each band defines an interval of allowed projected areas.

![Allowed fractions for silicate chains. Five averaging methods give disjoint intervals. The lower bound for R moves from 51.76% to 70.62%.](../plots/radii-bounds.svg)

For chains with q = 2.5 and 41 radii we find **23.43–25.88% in V and 70.62–79.45% in R**. The bounds move substantially and remain disjoint. None of the twelve combinations of shape, composition and size exponent admits a common fraction in the [pooled calculations](../../data/radii/bounds.csv) or [individual runs](../../data/radii/singles.csv).

This constrains the selected family of models at one phase angle. Other morphologies, distinct materials for fine and coarse components and the relative response of the two polarimeter beams require separate tests. [Methods, tables and code](../../data/radii/README.md).

## What do the original FORS2 frames show?

Could unequal transmission in the polarimeter explain the discrepancy between dust models and observations? The [night of 19–20 March 2020](../../data/fors/README.md) includes eight comet exposures per band and two standard stars. Each exposure produces two files, one per detector.

[Inspect both images](https://bormaxi8080.github.io/ouamuamua/#compare/validation/strips). The Wollaston prism separates light into two beams with orthogonal polarisation. Both images of the comet land on the first detector, Thor. Field stars move across the images as the telescope tracks the comet. The mean vertical separation is 91.79 pixels in V and 90.68 in R.

![Two crops from the first V exposure on Thor. Eight-pixel circles enclose the central coma. Field stars are visible above and to the right.](../plots/fors-pair.svg)

ESO programme 104.20TY.004. Two sets of 20 zero-second exposures provide the electronic bias estimate. The sky signal is retained. Both beams use the same nonlinear scale with brighter cells indicating a larger signal.

### How different are the responses?

Turn the half-wave plate by 45°. Polarisation now increases the signal in the beam where it previously reduced it. A constant imbalance remains unchanged. The geometric mean of flux ratios at these two angles estimates the relative response g. We use two angle pairs and [two ESO standards](https://bormaxi8080.github.io/ouamuamua/#compare/validation/throughput).

| Standard, eight-pixel radius | g in V | g in R |
|---|---:|---:|
| WD 1620-391 | 1.00578 ± 0.00095 | 1.00401 ± 0.00096 |
| Vela1 95 | 1.01047 ± 0.00085 | 1.00772 ± 0.00068 |

![Excess response of the upper beam in per cent. WD varies little with radius. Vela shows a sharp decline in V as the aperture expands.](../plots/fors-standards.svg)

In the first frame of the complete Vela V cycle a bright patch lies 13.69 pixels from the lower beam centre. The maximum count between 9 and 16 pixels is 5,149 ADU, compared with 410 in the other beam. Its origin is unknown. Vela polarisation drops from 8.07% at eight pixels to 6.76% at sixteen. Two earlier incomplete saturated sequences were excluded.

We adopt g from the low-polarisation WD standard and estimate an angle correction from Vela using the [ESO table](https://www.eso.org/sci/facilities/paranal/instruments/fors/inst/pola.html). Both stars were observed later than the comet and give different ratios. Detector response and the light captured by the aperture also contribute to g.

### Can we reproduce the published observation?

[Vary the aperture radius](https://bormaxi8080.github.io/ouamuamua/#compare/validation/aperture) from 4 to 36 pixels, roughly 1 to 9 arcseconds. The reference sky region is on the left, where the scatter is smaller. Four retarder angles yield one pair of Stokes parameters. Eight yield two cycles. In the scattering frame, their mean gives Pᵣ and their half-difference gives the null NQ. The latter reveals disagreements between cycles.

![Comet polarisation and null in V and R with the left sky window. The horizontal line marks the published value. The R null departs substantially from zero around eight pixels.](../plots/fors-growth.svg)

| Band | [Published](https://www.nature.com/articles/s41467-021-22000-x#Tab1) Pᵣ | Eight-pixel replay Pᵣ | NQ |
|---|---:|---:|---:|
| V | −1.05 ± 0.15% | −0.752 ± 0.070% | +0.117% |
| R | −0.82 ± 0.13% | −0.507 ± 0.051% | +0.316% |

The replay errors cover read noise, photon statistics and the sky estimate within the selected region. In R the null reaches six times this formal error. Removing the gain correction at this radius changes the result by less than 0.00002 percentage points. Beam swapping already cancels nearly all the constant imbalance.

### How much does the sky region matter?

[Compare 54 boxes](https://bormaxi8080.github.io/ouamuamua/#compare/validation/skyboxes) of 17 × 17 pixels near each beam. In each band we select the eleven boxes with the lowest worst-case scatter across the images. The selection uses no comet polarisation measurements.

![Polarisation for eleven low-scatter sky positions ranked from lower to higher scatter in each band. In R the result spans −0.512% to −0.198%.](../plots/fors-sky.svg)

At eight pixels the estimates range from −0.796 to −0.529% in V and from −0.512 to −0.198% in R. Even switching between two larger rectangles on opposite sides shifts R by 0.260 percentage points. Faint stars, coma light and pixel sensitivity all matter in this field.

**This replay has yet to reproduce the published values.** The authors selected a growth-curve plateau. Eight pixels is a common reference radius for this comparison. The original masks and precise plateau selection remain unknown. We retain the published values for the model tests above. [Code, inputs and controls](../../data/fors/README.md).

## Can one mixture explain both bands?

[Angular grid](https://bormaxi8080.github.io/ouamuamua/#compare/validation/lebedev) · [Rotation runs](https://bormaxi8080.github.io/ouamuamua/#compare/validation/tetra-runs) · [Radius spacing](https://bormaxi8080.github.io/ouamuamua/#compare/validation/tetra-sizes) · [Area fractions](https://bormaxi8080.github.io/ouamuamua/#compare/validation/tetra-area)

At a phase angle of 18.06° on 20 March 2020, [Bagnulo and colleagues](https://www.nature.com/articles/s41467-021-22000-x/tables/1) measured −1.05 ± 0.15% in V and −0.82 ± 0.13% in R. Can a mixture of large grains and four touching spheres arranged as a regular tetrahedron reach both intervals? The [calculation and tables](../../data/tetra/README.md) use the published measurements while the independent image reduction remains sensitive to sky subtraction.

### Two angles for the beam and one for the spin

Keep the tetrahedron fixed and illuminate it from every direction. For each ray, rotate the scattering plane around it. Together these variables span all particle orientations. [Lebedev quadrature](https://docs.scipy.org/doc/scipy/reference/generated/scipy.integrate.lebedev_rule.html) supplies the ray directions and weights. At degree 41 the symmetry of four identical spheres reduces 590 directions to 36 representatives. Each has 24 spins spaced by 15°.

![Maximum polarisation shifts across 18 mixtures on a logarithmic scale. The first four pairs vary the angular degree and the last two vary the number of spins.](../plots/tetra-angles.svg)

With the full instrument response, raising the degree from 29 to 41 changes V by at most 0.000085 percentage points and R by 0.0000046. Increasing the spin count from 12 to 24 produces even smaller shifts. These tests concern band averages. At a single wavelength the discrepancy can be larger.

### Eight rotation runs

Take pure silicate, size exponent q = 2.5 and an aggregate area fraction of 20%. Keep 21 radii and 65 wavelengths. For eight Sobol runs with 256 rotations each, pool intensities before computing polarisation.

![Eight runs for the same material, pooled intensities Σ and independent quadrature L. Circles show V and squares show R.](../plots/tetra-runs.svg)

| Averaging method | V, % | R, % |
|---|---:|---:|
| Eight runs pooled | +0.8190 | +2.0370 |
| Quadrature | +0.5956 | +1.7259 |
| Observed | −1.05 ± 0.15 | −0.82 ± 0.13 |

Across two compositions, three exponents and three trial fractions, the maximum shifts reach 0.467 percentage points in V and 0.669 in R. One V value changes sign. Even 2,048 orientations can leave substantial differences for the same particle model.

### Why halve the step again?

Small sphere radii range from 80 to 280 nm. The integral accounts for each interval width and the area weight a^(2−q). Use one tenth of each observational uncertainty as a numerical benchmark, or 0.015 percentage points in V and 0.013 in R.

![Maximum changes in both bands decline as the step falls from 20 to 10, 5 and 2.5 nm. The labels give radius counts before and after each refinement.](../plots/tetra-steps.svg)

Refining from 10 to 5 nm exceeds the benchmark in V for pure silicate at q = 4.5 and a 50% fraction. Halving the step to 2.5 nm brings all 18 cases within both thresholds. With the full response, maximum shifts are 0.00488 percentage points in V and 0.00168 in R.

### A continuous interval for the area fraction

Three trial fractions could miss a narrow solution. Polarisation is proportional to the difference of two intensities divided by their positive sum. Multiplying the observational limits by this sum gives linear inequalities in the area fraction. They cover the entire range from 0 to 100%.

![For pure silicate at q = 2.5 the pooled runs have no R solution. With quadrature an R interval appears, far from V on all four grids.](../plots/tetra-bounds.svg)

| Full response, q = 2.5 | V area, % | R area, % |
|---|---:|---:|
| Pooled, 21 radii | 42.55–47.35 | none |
| Quadrature, 21 radii | 37.01–40.98 | 79.24–88.14 |
| Quadrature, 41 radii | 36.90–40.86 | 79.29–88.19 |
| Quadrature, 81 radii | 36.87–40.83 | 79.30–88.20 |

**No common fraction fits both bands.** On the finest grid the nearest boundaries for pure silicate are about 38.47 percentage points apart. At q = 3.5 only V admits a solution, and at q = 4.5 neither band does. Adding 25% graphite by volume also gives no overlap. The conclusion holds for both response models across all 96 [interval checks](../../data/tetra/bounds.csv). It applies to the selected geometries, compositions and size laws. Other dust structures and observational systematics warrant separate tests.

## Sources and further reading

- [science.nasa.gov · 2i-borisov](https://science.nasa.gov/solar-system/comets/2i-borisov/)
- [Three visitors, different instruments](comparison.md)
- [flyby.html](../../lab/flyby.html)
- [C29](../../research/bibliography.md#c29)
- [esahubble.org · heic1918a](https://esahubble.org/images/heic1918a/)
- [creativecommons.org · 4.0](https://creativecommons.org/licenses/by/4.0/)
- [C59](../../research/bibliography.md#c59)
- [events.csv](../../data/flyby/events.csv)
- [doi.org · 10.1038/s41550-020-1087-2](https://doi.org/10.1038/s41550-020-1087-2)
- [Three passages through the Solar System](flyby.md)
- [C32](../../research/bibliography.md#c32)
- [C30](../../research/bibliography.md#c30)
- [C49](../../research/bibliography.md#c49)
- [C43](../../research/bibliography.md#c43)
- [C33](../../research/bibliography.md#c33)
- [C51](../../research/bibliography.md#c51)
