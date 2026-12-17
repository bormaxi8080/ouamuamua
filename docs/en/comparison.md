# Three visitors, different instruments

[English contents](index.md) · [Русский](../comparison.md)

The images were made at different scales, exposures and phase angles. The extent of a coma cannot be used to read a nucleus diameter. The unresolved 1I image and the extended appearances of Borisov and ATLAS impose different limits on dust.

| Visitor | Discovery | Diagnostic |
|---|---|---|
| 1I | 19 October 2017 | Spitzer upper limit of 0.3 μJy at 4.5 μm, 3σ |
| 2I | 30 August 2019 | CO and HCN lines observed by ALMA |
| 3I | 1 July 2025 | Changing gas production measured by NIRSpec |

## A common clock

[Align the flybys](https://bormaxi8080.github.io/ouamuamua/#compare/orbits) · [Filter the observations](https://bormaxi8080.github.io/ouamuamua/#compare/chemistry) · [Open questions](https://bormaxi8080.github.io/ouamuamua/#compare/questions)

![Heliocentric distance and speed around the three perihelia](../plots/flybys.svg)

*Days from each visitor's perihelion. Solid teal shows 1I, dashed orange 2I, dotted blue 3I. [JPL vectors and interpolation](../../data/comparison/README.md).*

| Visitor | Perihelion TDB | Distance, au | Speed, km/s | Earth minimum, au |
|---|---|---:|---:|---:|
| 1I | 2017-09-09 | 0.25605 | 87.29 | 0.16175 |
| 2I | 2019-12-08 | 2.00652 | 43.89 | 1.93690 |
| 3I | 2025-10-29 | 1.35645 | 68.33 | 1.79772 |

1I came closest to the Sun and was fastest there. Discovery came on the outbound leg. Comparing its lack of a visible coma to activity at the other perihelia would mix different observing windows. On day +73, for example, [Spitzer](evidence.md) constrained CO and CO₂ at 1I. The same series lacks a water measurement.

## Gas measurements

For Borisov on 15–16 December 2019 the CO rate was (4.4 ± 0.7) × 10²⁶ molecules/s and HCN (7.0 ± 1.1) × 10²³. Combining CO with separate water measurements yields a broad 35–105% range. These are modelled production rates within the coma.

For ATLAS on 6 August at 3.32 au the journal result for CO₂/H₂O is 7.6 ± 0.3. A first preprint gave 8.0 ± 1.0. On 23 December, at 2.40–2.41 au, [Roth et al. Table 1](https://iopscience.iop.org/article/10.3847/2041-8213/ae7443/pdf#page=5) reports CO₂/H₂O = 1.03 ± 0.08 for an annulus of radii 1.6–1.8″. Dividing the rates gives 15.9/15.5 ≈ 1.026. The water spectrum taken a day earlier used a different band.

[Section 4.1](https://iopscience.iop.org/article/10.3847/2041-8213/ae7443/pdf#page=4) gives CO₂/CO = (42.4 ± 0.9)% and H₂O/CO = (44.4 ± 0.7)%, implying about 0.955. The table instead gives (41.6 ± 0.3)% and (40.6 ± 3.1)%. The reason is unresolved. We preserve both and use the direct tabulated ratio because it agrees with the rates. Propagating the prose values requires their covariance. Illumination, active area and sublimation from grains vary along an orbit.

## What can we check with the JWST spectra?

[Compare the spectra](https://bormaxi8080.github.io/ouamuamua/#compare/audit) · [Data and methods](../../data/audit/README.md)

![Two extractions of the CO spectrum and flux differences in millijanskys](../plots/co-audit.svg)

*Top, the deposited spectrum and the median of five NIRSpec cubes from 23 December 2025. Bottom, median minus deposited flux. Both reductions use the same observations and a 0.75″ radius.*

The correlation across 376 channels is 0.99992, yet the median flux ratio is 0.945. The peaks agree more closely than the absolute scales. The paper used a different, partially sampled annulus for CO₂/H₂O. Reproducing the rates would require fitting molecular columns in each spatial element with the original calibration and radiative transfer model. The archive now uses a newer pipeline. We found no joint covariance for the two fractions in the available material.

Check the evidence for [August](https://bormaxi8080.github.io/ouamuamua/#claim/aug-ratio), [December](https://bormaxi8080.github.io/ouamuamua/#claim/dec-ratio), [water from MIRI](https://bormaxi8080.github.io/ouamuamua/#claim/miri-water1) and [hydrogen from SWAN](https://bormaxi8080.github.io/ouamuamua/#claim/swan-15).

## Returning to the calibration used in the paper

[Shift the aperture](https://bormaxi8080.github.io/ouamuamua/#compare/reduction) · [Data and fitting procedure](../../data/reduction/README.md) · [Roth et al., methods](https://iopscience.iop.org/article/10.3847/2041-8213/ae7443/pdf#page=2)

We processed 20 raw NRS2 exposures with JWST pipeline 1.20.2 and jwst_1464.pmap. Each of the five resulting spectral cubes shares its wavelength grid with its counterpart from archive pipeline 3.0.0. Estimated sky centres agree within 0.003″ at 0.1″ per pixel.

![The five annuli contain 193, 169, 154, 201 and 154 shared spaxels out of 212](../plots/nrs2-coverage.svg)

*North is up and east is left. Open squares lack enough shared channels in both bands. Coverage in the 1.6–1.8″ annulus ranges from 73 to 95%. The location of gaps matters for an asymmetric coma.*

We fit a template amplitude and baseline simultaneously per spaxel. With a quadratic baseline, the mean CO₂ amplitude is 0.90–1.43% higher in the replay. The weaker water feature changes by −7.18 to +1.84%. The ratio of those means changes by −0.40 to +8.70% across visits. In the first visit, [shifting the annulus by one pixel](../../data/reduction/ring.csv) moves the comparison between −5.99 and +10.43%.

These are amplitude diagnostics. Published production rates also depend on molecular excitation, opacity and temperature. The 23 December water retrieval uses another band observed on 22 December. These tests cannot select between the two published CO₂/H₂O values.

### When did science exposures start?

All five times in [Table 2](https://iopscience.iop.org/article/10.3847/2041-8213/ae7443/pdf#page=8) match the hours and minutes of the visit start VSTSTART. Visit 7 began at 08:07 UTC and the first science frame at 09:32. The [delays](../../data/reduction/clocks.csv) range from 40 to 85 minutes. Use science exposure times for rotational phase comparisons.

## Two ways of averaging a ratio

In the ratio of total outputs, a visit with twice as much water has twice the weight. Averaging individual ratios gives each visit equal weight. For the [five spectra on 23 December](https://bormaxi8080.github.io/ouamuamua/#compare/retrieval), those procedures yield CO₂/H₂O of 0.830 and 0.904 at a water temperature of 13 K taken from the previous day. Try [different temperatures, baselines and CO₂ opacity](../../data/retrieval/quotient.csv). Partial annular coverage and missing joint errors prevent us from explaining the [published 1.03 versus 0.955](https://bormaxi8080.github.io/ouamuamua/#claim/dec-ratio) by this mechanism.

## Fitting methane temperature

![Nine D/H fits in per cent using 92 channels, with conditional intervals and the journal value](../plots/joint-dh.svg)

*CH₄ and CH₃D share a temperature. Bars span the central 68% of 600 trials. The grey band marks the [journal estimate](https://doi.org/10.1038/s41550-026-03002-5) of 3.18 ± 0.30%. The polynomial degree is n.*

We count each channel once and add 0, 2 or 5% of the CH₄ template in quadrature to the error to downweight bright lines. With a quadratic baseline, the fitted temperature rises from 40.3 to 47.5 K and D/H falls from 4.61 to 3.92%. The [covariances](../../data/retrieval/covariance.csv) show that even the sign of the temperature correlation depends on the weights. Reduced χ² is at least 13 in [all nine fits](../../data/retrieval/joint.csv). The residuals are too large to replace the journal estimate.

## How neighbouring cells affect uncertainty

The [eight raw exposures](../../data/calibration/ramps.csv) from 22 December combine two detectors and four telescope positions. We repeat the reduction under 1.20.2 and register it to the 3.0.0 archive at the brightness peaks. The wavelength grids agree. Both cubes have sufficient data for [1,001 pairs of spectra](../../data/calibration/paired.csv).

![Similar radial temperature profiles above and standard errors of their paired differences for three block sizes below](../plots/paired-blocks.svg)

*Top, mean temperature in six annuli. Bottom, standard error of the paired difference. Points mark annulus midpoints. Each cell spans 0.1″. Lines connect separate estimates.*

Within 1″ the mean temperature of 305 cells increases from 19.630 to 19.764 K. In the same model water production falls from 0.986 to 0.966 × 10²⁷ s⁻¹. Median residual correlation is about 0.45 between horizontal neighbours and 0.36 between adjacent spectral channels. Processing and shared model errors can both contribute.

[Change the block size](https://bormaxi8080.github.io/ouamuamua/#compare/calibration). Within 1″ the standard error of the temperature difference rises from 0.018 K for single cells to 0.042 K for 6 × 6 blocks. The corresponding error on the ortho to para ratio barely changes. This measures scatter across the field. An error common to all cells would escape this test.

On the following day we can group two molecular measurements into five pairs. At 13 K the central 68% of [3,125 paired resamples](../../data/calibration/visits.csv) give CO₂/H₂O between 0.747 and 0.935. The paired standard error of the ratio of means is 0.111. Resolving the discrepancy in the [paper](https://doi.org/10.3847/2041-8213/ae7443) still requires the authors’ joint fitting procedure.

## Do four independent pointings agree?

[Four individual JWST cubes](../../data/repeat/water.csv) from 22 December 2025 give a mean temperature of 20.48 K within 1″ when centred on a profile fitted at 2.48–2.52 μm. The standard deviation across pointings is 0.215 K. The typical scatter from 512 refits with independent errors is only 0.064 K. A common calibration error could affect all pointings.

![Temperature and ortho-to-para ratio for four pointings. Changing the centring band usually matters less than changing the pointing](../plots/dither-water.svg)

*The horizontal axis numbers the pointings. Lines connect estimates from the two centring bands and from rounding to a whole pixel.*

[Change the registration method](https://bormaxi8080.github.io/ouamuamua/#compare/repeat). Among 305 common cells, fractional shifts reduce the pairwise temperature RMS from 2.55 to 1.77 K. Interpolation also smooths noise. For the ortho-to-para ratio and production rate, [scatter across map means](../../data/repeat/scatter.csv) exceeds the standard error of the difference between reductions of the same observations. These statistics answer different questions. The 1.03 versus 0.955 discrepancy on the following day remains unresolved.

## How much does correlated noise matter?

A detector pixel can contribute to several cells of a spectral cube. This also shares noise between cells. We reprocessed the raw frames from 22 December 2025 and built three cubes for [each of four pointings](../../data/systematics/kernels.csv). Adjacent continuum channels have correlations of 0.36–0.37 for Drizzle, 0.49–0.51 for EMSM and 0.67–0.70 for MSM.

![Allowing both spatial and spectral correlations increases the scatter most for MSM. Panels show water production Q and the ortho-to-para ratio OPR](../plots/cube-errors.svg)

*From left to right, the four noise models assume independent samples, spatial correlations, spectral correlations and both. The vertical axis gives scatter relative to independent noise. We repeat each fit 128 times per pointing and take the median of four ratios.*

Allowing both correlations increases the estimated scatter in water production Q by factors of 2.36 for Drizzle, 3.28 for EMSM and 5.24 for MSM. For the ortho-to-para ratio the factors are 2.46, 3.50 and 5.58 respectively. The fit weights remain fixed throughout.

[Change the gridding method](https://bormaxi8080.github.io/ouamuamua/#compare/systematics). Within a radius of 1″ the median water production across the four pointings changes from 0.965 for Drizzle to 0.787 for MSM in units of 10²⁷ molecules per second. All three methods use the same exposures. Continuum correlations can contain residual signal. Even the lowest reduced χ² with diagonal weights exceeds 80. The [noise experiment](../../data/systematics/uncertainty.csv) covers only part of the uncertainty.

## Does the noise estimate transfer to a different band?

A feature at 2.51397 μm appears at all four JWST pointings on 22 December 2025. Treating a repeatable signal as noise inflates the estimate. Subtracting spectra on a common grid reduces that contribution. We estimate correlations at 2.480–2.515 μm and [test the predictions](https://bormaxi8080.github.io/ouamuamua/#compare/validation) at 2.525–2.560 μm.

![Scatter divided by prediction for six pairs. The independent model exceeds two before scaling. All three curves approach one after scaling.](../plots/noise-transfer.svg)

The [six differences](../../data/validation/differences.csv) give median scatter in predicted units of 2.126 for independent errors, 1.114 for correlations factored by axis and 0.819 for joint spatial and spectral correlations. Scaling each pair by its first-band result yields 0.950, 0.977 and 1.005. Even the simple model approaches unity. The pairs share exposures, so small differences cannot rank the models reliably.

### Does the water production rate change?

[Generalised least squares](https://bormaxi8080.github.io/ouamuamua/#compare/validation/gls) accounts for the correlations when fitting 474 water channels. We use the original covariance estimates without the rescaling above. Temperature, the ortho-to-para ratio and production rate are fitted again at each pointing.

![The production rate changes little at each of four pointings. Joint correlations reduce the fit statistic substantially, yet it stays above one.](../plots/water-gls.svg)

The median production rate shifts from 0.948 to 0.945 × 10²⁷ molecules per second, while median reduced χ² falls from 31.06 to 3.98. [Substantial residuals remain](../../data/validation/gls.csv). This test for 22 December cannot resolve the [two C03 values](../../data/audit/README.md) for 23 December. We retain 1.03 and 0.955 separately.

### Does the noise prediction travel to a different visit?

Observation 006 pointed away from the comet. [Transfer the error model from 005](https://bormaxi8080.github.io/ouamuamua/#compare/validation/crossvisit) to that sky field. The median scatter relative to prediction is 0.886 in the test band and 1.403 at the water wavelengths. One would mean agreement in scale. The six differences share four pointings.

On the following day JWST observed the comet five times with G395H. Use the first observation, 007, as the reference. Flag peaks and dips that repeat at three or more of its four pointings. Exclude [those channels](../../data/transfer/masks.csv) and one neighbour on either side. The mask is fixed before scoring the four remaining observations.

![Median scatter in six pairs for 90 and 58 channels. Removing repeated features moves 074 towards one and 072 away from one.](../plots/visit-scatter.svg)

| Visit | 90 channels | 58 channels |
|---|---:|---:|
| 071 | 0.725 | 0.699 |
| 072 | 2.466 | 2.943 |
| 073 | 0.759 | 0.727 |
| 074 | 2.320 | 0.730 |

In 074 the mask removes two influential channels near 3.348 μm. In 072 the most influential channel of pair 2–4 at 3.330512 μm survives. Dropping it alone reduces that pair’s χ² by 93.5%. [Testing each channel](../../data/transfer/README.md) locates the discrepancy. Separating a detector artefact from coma emission still requires the original frames.

### How much water information does the mask remove?

[Return to observation 005](https://bormaxi8080.github.io/ouamuamua/#compare/validation/masking). Excluding recurrent features only when training the noise model barely changes median Q. Hold the original joint model fixed and omit features from the water fit itself. We lose 113 of 474 channels, including strong lines. Median Q increases from 0.945 to 1.096 × 10²⁷ molecules per second.

![Water production using all 474 channels and the remaining 361. Three estimates rise and the second falls slightly.](../plots/visit-water.svg)

Each pointing responds differently. A drop in median reduced χ² from 3.98 to 2.60 cannot establish improved accuracy. The mask and the fit here use the same observation.

### Could rounding explain 1.03 and 0.955?

[Table 1](https://iopscience.iop.org/article/10.3847/2041-8213/ae7443/pdf#page=5) gives CO₂ and water production rates with a ratio of 15.9 / 15.5 ≈ 1.026. Their percentages relative to CO give 41.6 / 40.6 ≈ 1.025. The [percentages in §4.1](https://iopscience.iop.org/article/10.3847/2041-8213/ae7443/pdf#page=4) give 42.4 / 44.4 ≈ 0.955.

![Rounding intervals for two calculations from the table and one from the article text. The interval for §4.1 is separate.](../plots/visit-ratios.svg)

[Compare the endpoints](https://bormaxi8080.github.io/ouamuamua/#compare/validation/precision23) obtained by allowing half a last digit per printed input. Even the high end for the text is below both low ends for the table. Rounding cannot explain the gap. However, 95.5% is within the reported 103 ± 8%. We retain both pending clarification.

## Ethane in the methane band

For a quadratic baseline, methane D/H in 3I/ATLAS is 3.33 ± 0.31% in [preprint v3, Table 2](https://arxiv.org/pdf/2603.20445v3#page=22) and 3.18 ± 0.30% in [the journal supplement, Table 2](https://static-content.springer.com/esm/art%3A10.1038%2Fs41550-026-03002-5/MediaObjects/41550_2026_3002_MOESM1_ESM.pdf#page=5). Which steps can we verify in [Roth's archive](https://doi.org/10.5281/zenodo.23246274)?

[Compare the notebook formula](https://bormaxi8080.github.io/ouamuamua/#compare/validation/ethane) (A) with the PSG input (B). Channel 105 at 3.325591 μm gives 239.021 and 213.445 μJy. The 25.576 μJy difference matches the ethane contribution. Subtracting the supplied C₂H₆ template reproduces all 110 CH₃D input fluxes.

![Channels 103–107. Subtracting ethane reduces the flux most at channel 105.](../plots/methane-ethane.svg)

Adding the square of 0.128079 times the ethane template to the variance predicts the uncertainties to within 10⁻⁸ μJy. We fitted the coefficient on 38 even unmasked channels and tested it on 38 odd ones. The CH₃D input already includes the 0.399 nm wavelength shift. Applying it twice would misalign the spectrum.

## An independent check near 3.30 μm

Measure 13 hydrogen lines in two spectra of SMP LMC 58. Use transitions 10 → 5 and 8 → 5 to [predict the offset](https://bormaxi8080.github.io/ouamuamua/#compare/validation/dispersion) at 9 → 5. All three transitions share a lower level. Subtracting the prediction removes a common gas velocity to first order.

![The slope in programme 1125 exceeds that in 1492 for each of four profile fits.](../plots/methane-slope.svg)

From top to bottom the fits use a linear baseline, a wider window, a quadratic baseline and error weights. In the first case the slopes are 9.57 and 2.35 km/s per μm. The held-out line differs from the prediction by +0.51 and +0.10 km/s. Error weights raise the latter to +0.99 km/s. Field position and intrinsic line profiles limit transfer to the comet.

## Twelve channels at the edge

The [reply to reviewers](https://static-content.springer.com/esm/art%3A10.1038%2Fs41550-026-03002-5/MediaObjects/41550_2026_3002_MOESM2_ESM.pdf#page=11) discusses masking 3.320–3.328 μm. The archived CH₃D input retains regular weights there. [Test D/H sensitivity](https://bormaxi8080.github.io/ouamuamua/#compare/validation/methane17) by varying channel selection at fixed line shapes.

| Degree | Archive weights | Drop suppressed channels | Also drop edge |
|---|---:|---:|---:|
| 2 | 3.1679% | 3.1671% | 3.3743% |
| 3 | 3.2232% | 3.2225% | 3.3147% |
| 4 | 3.2452% | 3.2444% | 3.3102% |

![Reducing CH₃D coverage from 76 to 64 channels raises D/H most for degree two.](../plots/methane-edge.svg)

At degree two the extra mask changes D/H by 0.2072 percentage points. Both trial slopes anchored at 3.29 μm give shifts below 0.0009 points on identical channels. [All 216 fits](../../data/methane/README.md) use rounded production rates. Reduced χ² for CH₄ is about 187 with archive weights and a quadratic baseline. Without the exact v3 inputs the reason for the published difference remains open.

## A Solar System comparison

Dark comets provide a Solar System comparison. Deeper observations revealed a faint tail on 1998 SH₂ after earlier imaging failed to detect one. No equivalent tail was measured for 1I. Sensitivity and observing conditions belong alongside every non-detection.

## Sources and further reading

- [README.md](../../README.md)
- [How to return to the observations](archives.md)
- [Where did the visitor come from?](origins.md)
- [heic1918a.jpg](../../img/heic1918a.jpg)
- [heic2509a.jpg](../../img/heic2509a.jpg)
- [esahubble.org · heic1918a](https://esahubble.org/images/heic1918a/)
- [esahubble.org · heic2509a](https://esahubble.org/images/heic2509a/)
- [creativecommons.org · 4.0](https://creativecommons.org/licenses/by/4.0/)
- [eso.org · eso1737b](https://www.eso.org/public/images/eso1737b/)
- [Three dates for one discovery](discovery.md)
- [science.nasa.gov · 2i-borisov](https://science.nasa.gov/solar-system/comets/2i-borisov/)
- [science.nasa.gov · 3i-atlas](https://science.nasa.gov/solar-system/comets/3i-atlas/)
- [doi.org · 10.1038/s41550-020-1087-2](https://doi.org/10.1038/s41550-020-1087-2)
- [doi.org · 10.3847/2041-8213/ae0647](https://doi.org/10.3847/2041-8213/ae0647)
- [doi.org · 10.17909/1jvn-1z72](https://doi.org/10.17909/1jvn-1z72)
- [doi.org · 10.3847/2041-8213/ae7443](https://doi.org/10.3847/2041-8213/ae7443)
- [doi.org · 10.17909/0ek5-h758](https://doi.org/10.17909/0ek5-h758)
- [arxiv.org · 2508.18209v1](https://arxiv.org/abs/2508.18209v1)
- [arxiv.org · 2412.07603](https://arxiv.org/abs/2412.07603)
- [doi.org · 10.1038/s41550-026-02913-7](https://doi.org/10.1038/s41550-026-02913-7)
- [2I/Borisov and its hidden nucleus](borisov.md)
- [3I/ATLAS and a changing coma](atlas.md)
- [CNEOS 2014-01-08 and the meaning of candidate](meteors.md)
