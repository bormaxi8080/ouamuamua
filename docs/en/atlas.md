# 3I/ATLAS and a changing coma

[English contents](index.md) · [Русский](../atlas.md)

![Hubble image of 3I on 21 July 2025](../../img/heic2509a.jpg)

*NASA, ESA, D. Jewitt (UCLA), processing by J. DePasquale (STScI). CC BY 4.0. Background streaks reflect the tracking mode.*

ATLAS in Rio Hurtado, Chile, reported the object on 1 July 2025. Earlier TESS observations extend the arc. Faint-object searches must register the whole field and verify motion between exposures. A single point at the predicted location can be a chance alignment.

## A sequence of observations

July SOAR and Hubble images constrain the dust contribution. NIRSpec measured volatiles on 6 August. The archived vectors place perihelion near 1.356 au on 29 October and the Earth minimum near 1.798 au on 19 December. Another spectral epoch followed on 22–23 December.

CO₂/H₂O was 7.6 ± 0.3 in August. On 23 December the tabulated value was 1.03 ± 0.08. See the [discrepancy between the table and text](comparison.md). Illumination, thermal delay, icy grains and aperture size all affect the inferred composition. Spatial profiles of CN and nickel, ice spectra and hydrogen imagery can help distinguish these effects.

## Which molecule carries the deuterium?

The [ALMA study](https://doi.org/10.1038/s41550-026-02850-5) reports a lower bound on water D/H. Including methanol gives a lower bound of 0.46%. Using the two water lines gives 0.66%. The 99th percentile applies to the water production limit. The [JWST preprint v1](https://arxiv.org/pdf/2603.06911v1#page=13) gives (0.95 ± 0.06)% from a 1.90% molecular ratio. The [journal version](https://doi.org/10.1038/s41586-026-10771-6) gives D/H = (0.98 ± 0.06)% in water. The HDO/H₂O molecular ratio of 1.95% is roughly twice that atomic ratio because H₂O has two hydrogen sites. A lower bound cannot be averaged with a measurement.

In methane the [v3 preprint](https://arxiv.org/abs/2603.20445v3) gives (3.33 ± 0.31)%, while the [journal version](https://doi.org/10.1038/s41550-026-03002-5) gives (3.18 ± 0.30)%. The 0.15 percentage point difference belongs to two versions of one study. Using the journal value, methane D/H is about 3.24 times water D/H. This describes molecule-dependent enrichment. It does not identify a unique birthplace.

### Tracking methane through review

[Four versions](../../data/audit/methane.csv) use the 23 December 2025 series in a 1.5″ diameter aperture. The first preprint reported 3.31%, the next two 3.33%. [Supplementary Table 2](https://static-content.springer.com/esm/art%3A10.1038%2Fs41550-026-03002-5/MediaObjects/41550_2026_3002_MOESM1_ESM.pdf#page=5) gives 2.36 units of CH₃D for 18.56 of CH₄. With four hydrogen sites, the adopted approximation gives 100 × 2.36 / (4 × 18.56) = 3.179%. Raising the baseline order from two to three and four gives 3.23% and 3.26%.

The [authors’ reply](https://static-content.springer.com/esm/art%3A10.1038%2Fs41550-026-03002-5/MediaObjects/41550_2026_3002_MOESM2_ESM.pdf#page=11) explains how uncertainties in molecular models entered the spectral noise weights. It does not quantify their contribution to the shift. We checked the supplement, [archived data](https://doi.org/10.5281/zenodo.23246274) and review file. The journal main text still needs checking.

### Does the spectral window matter?

![D/H proxy against baseline degree for native grids above and 98 common channels below](../plots/methane-window.svg)

*Solid lines use the archived PSG uncertainties. Dashed lines use instrument noise alone after removing blends. The horizontal axis gives the polynomial degree.*

We fit a baseline and a scale factor to each [archived line shape](https://doi.org/10.5281/zenodo.23246274), anchoring the D/H scale to the journal table. With a quadratic baseline, restricting CH₃D from 110 to 98 channels changes the estimate from 3.168% to 3.373%. On the native grids, removing the downweighted blends entirely changes it by less than 0.001 percentage point.

The [18 fits](../../data/reduction/weights.csv) leave substantial residuals. They test the effect of the window with fixed spectral templates. [Preprint v3, pp. 13–14](https://arxiv.org/pdf/2603.20445v3#page=13) already accounts for model uncertainties. The dashed lines therefore cannot explain why D/H changed during review.

### Which methane channel matters most?

Subtracting methanol, formaldehyde and OH from the [archived flux](https://doi.org/10.5281/zenodo.23246274) recovers the residual within 0.0008 μJy in 98 channels. We refit the 92 retained samples, leaving out one at a time.

![The highest χ² share is at 3.260421 μm. The largest change in methane D/H comes from 3.314951 μm](../plots/channel-shifts.svg)

*Top, percentage of total χ². Bottom, change in D/H in percentage points. Gaps follow the mask. Both panels use the original weights.*

One channel contributes 19.3% of χ². Omitting a different sample near the mask edge lowers the fitted D/H from 4.61 to 2.89%. Adding a 5% methane template term to the errors still gives a change of 0.80 percentage points. [Switch rankings](https://bormaxi8080.github.io/ouamuamua/#compare/calibration) or inspect the [contaminant tests](../../data/calibration/blends.csv). Influence by itself does not justify removing a point. The [journal result](https://doi.org/10.1038/s41550-026-03002-5) remains 3.18 ± 0.30%.

### Does one exposure create the slope?

![The flux falls across the mask edge in the median of 20 spectra. The lower panel magnifies four neighbouring channels](../plots/mask-edge.svg)

*Minimum, median and maximum before contaminant subtraction. The dashed line separates five masked samples on the left. Channel zero includes the archive shift of +0.399 nm.*

In [all 20 exposures](../../data/repeat/methane.csv) the left neighbour is brighter than the 3.31495139 μm sample and the right neighbour fainter. The median is 484.30 μJy against 490.50 μJy in the combined archive. This repeated slope does not identify its carrier or justify discarding the channel. The [public archive](https://doi.org/10.5281/zenodo.23246274) still lacks a separate input set for the 3.33% result.

### What if contaminant lines are slightly displaced?

The spectrum used for methane contains contributions from methanol, formaldehyde and OH. [Shift their templates](https://bormaxi8080.github.io/ouamuamua/#compare/systematics/shifts) together or separately. Half a sample corresponds to 0.3325 nm. All trial fits use the same 91 channels to avoid extrapolation. A positive displacement moves template peaks to longer wavelengths.

![Joint contaminant shifts raise D/H at the original weights and lower it with a five percent methane model term. Both interpolation methods show the reversal](../plots/blend-offsets.svg)

*The upper panel uses linear interpolation. The lower uses shape-preserving cubic interpolation. Colours indicate the error term relative to the methane template. The horizontal axis is displacement in samples.*

At the original weights the [joint linear shift](../../data/systematics/shifts.csv) spans 4.49–4.75% D/H. Moving only methanol produces almost the same effect. With a 5% model term the slope reverses. This sensitivity test leaves the difference between published versions unresolved.

### Can other lines fix the wavelength offset?

The [Roth archive](https://doi.org/10.5281/zenodo.23246274) supplies 226 additional channels at 3.47–3.62 μm. First fit a shared offset, then [let each contaminant move](https://bormaxi8080.github.io/ouamuamua/#compare/validation/lines). At 34 K with a width of 1.32 nm and a cubic baseline we obtain +0.436, +0.363 and +0.294 nm for methanol, formaldehyde and OH. Their formal errors are 0.025, 0.165 and 0.476 nm respectively.

![Methanol and shared offsets at three temperatures. A broader assumed profile reduces the inferred offset.](../plots/line-registration.svg)

Methanol gives the tightest constraint. The OH uncertainty exceeds its offset. [Transferring only the difference](../../data/validation/isotope.csv) from the archived +0.399 nm to the 3.3 μm templates changes D/H by less than 0.021 percentage points on 89 common channels. Adding a 5% methane template error changes it by about 0.65 points. The large residuals and separate spectral regions limit this sensitivity test. Checking the [journal result](https://doi.org/10.1038/s41550-026-03002-5) still requires the authors’ exact masks and weights.

### How stable is the carbon isotope ratio?

![Fifteen carbon isotope fits for CO₂ and CO with statistical errors](../plots/carbon.svg)

*Numbers at left give polynomial order. The middle group (−P) excludes 4.380–4.445 μm. Each bar spans ±1σ for one baseline choice.*

Taking the extreme ends of the bars from [Extended Data Tables 1 and 2](https://arxiv.org/pdf/2603.06911v1#page=24) gives 141–191 for CO₂ and 123–172 for CO. Changing the baseline can move the estimate by more than one fit's statistical error. The fits share spectra and cannot be averaged as independent observations. The envelopes have no common confidence level.

## Water in the MIRI aperture

[Explore the coma](https://bormaxi8080.github.io/ouamuamua/#compare/profiles) · [Choose a carrier and version](https://bormaxi8080.github.io/ouamuamua/#compare/chemistry)

In August [NIRSpec](https://arxiv.org/pdf/2508.18209v3#page=5) yielded water production of (1.07 ± 0.08) × 10²⁶ s⁻¹ in a central 1.25″ diameter disk and (2.23 ± 0.08) × 10²⁶ s⁻¹ from the radial profile. Their factor of 2.08 illustrates sensitivity to extraction. Optical depth and sublimating grains can affect the result.

| [MIRI](https://doi.org/10.3847/2041-8213/ae5700) spectra | Water Q, 10²⁷ s⁻¹ | Carbon dioxide Q, 10²⁷ s⁻¹ | CO₂/H₂O |
|---|---:|---:|---:|
| 15–16 December 2025 | 3.78 ± 0.03 | 8.70 ± 0.09 | 2.30 ± 0.03 |
| 27 December 2025 | 1.05 ± 0.02 | 5.42 ± 0.06 | 5.16 ± 0.13 |

Both rates fell. The ratio rose because water declined faster. The gases used an annulus of radii 1–1.5″. The first two spectra were taken about 13 hours apart. The intervening NIRSpec point needs matched apertures, optical depths and excitation models.

At a JWST distance of 1.799 au on 16 December the annulus covered about 1300–1960 km. At mean epoch December 16.5 [SOHO/SWAN](https://arxiv.org/pdf/2601.15443v2#page=8) inferred (1.13 ± 0.48) × 10²⁸ s⁻¹ from hydrogen, a factor of 2.99 higher. The field spans millions of kilometres. Dissociation delays and temporal averaging preclude assigning this difference to distant grains. The overall trend led the [MIRI authors](https://arxiv.org/pdf/2601.22034v2#page=10) to find no evidence of substantial missing water.

![Azimuthal brightness of water, carbon dioxide and dust around 3I](../plots/miri.svg)

*From [Fig. 7](https://arxiv.org/pdf/2601.22034v2#page=14). Position angles increase east of north. At radii 0.8–1.5″, water and dust continuum peak in the sector centred on −52.5°, CO₂ at −82.5°. Water is from 16 December, the other profiles from 27 December. Individual peak normalisation preserves shape and removes absolute flux.*

### How does the signal change outside the centre?

![Mean brightness of the outer ring relative to the central disc in water lines and continuum](../plots/miri-rings.svg)

*Each date compares a 1–1.5″ ring with a disc of radius 0.5″. Bands 1C and 1B sample different lines.*

Across [ten lines](../../data/audit/miri.csv) the two water ratios are 0.470 and 0.478. The neighbouring continuum gives 0.321 and 0.197. Water falls off more slowly on both dates. Quantifying the role of icy grains would require optical depth and instrument blurring.

[Ten scenarios](../../data/audit/water.csv) vary the water release length from zero to 50,000 km. Even instantaneous release yields a mean hydrogen photon delay of about 20 and 25 days in the two fixed geometries. The published SWAN inversion already accounts for delays. Shifting its production rates again would double count the effect. For 27 December the SWAN response is a prediction only.

### Can opacity mimic an extended source?

![MIRI ring to centre brightness at five release lengths and three optical depths for each date](../plots/miri-transfer.svg)

*White lines mark the measurements. The horizontal positions represent five discrete release lengths in km. The curves include instrument blurring and differ in effective optical depth τ at 0.25″.*

Saturation suppresses the central brightness relative to the outer ring. On 16 December the [transfer calculation](../../data/reduction/transfer.csv) gives 0.518 for direct release at τ = 3 and 0.522 for transparent gas with a release scale of 2,000 km. Both exceed the measured 0.470. Lines with different optical depths and an independent temperature map could help distinguish the scenarios.

### Tracking hydrogen with SOHO

[Explore the dates](https://bormaxi8080.github.io/ouamuamua/#compare/reduction) · [Map residuals](../../data/reduction/fields.csv) · [Methods](../../data/reduction/README.md)

![SWAN fields centred near 3I on 13 November, 3 December and 17 December 2025](../plots/swan-fields.svg)

*Each field follows the comet. Ecliptic longitude increases to the right, latitude upwards. Each cell spans 1° × 1°. Yellow shows excess and blue a deficit in map units after background removal. Slashes mark missing data. The white circle marks a 5 million km aperture at the mid-exposure position seen from SOHO. Source — [SOHO/SWAN, LATMOS](https://swan.projet.latmos.ipsl.fr/data/L2/FSKMAPS/).*

We used 48 maps to estimate the background and locate the 16 observing epochs in [Tan et al.](https://arxiv.org/pdf/2601.15443v2#page=3). Averaging the aperture weights at three positions accounts for motion during the scan. On all 16 dates the sum exceeds all six control sums offset in latitude. Overlap and residual stars limit their use as independent controls.

![Published SWAN water production and two reconstructions normalised in November and tested in December](../plots/swan-recovery.svg)

*Day zero is 1 November. The vertical line is 1 December. The solid line connects published values. The other lines assume power-law or constant past production when computing hydrogen residence in the aperture.*

Each history uses one overall multiplier set from seven November dates. The [median absolute relative error](../../data/reduction/recovery.csv) on nine December dates falls from 112.9% for constant production to 58.2% for a power law. The exponents come from the same study. The excess is easier to establish than the absolute water production rate. Independent calibration would require separate sensor data and the solar Lyα profile.

## Reading one patch of the coma

Use the [water map](https://bormaxi8080.github.io/ouamuamua/#compare/retrieval) to inspect the fitted temperature, number of molecules per projected area and ortho-to-para ratio (OPR) in any of 1,004 NIRSpec spaxels. The two forms differ in proton spin. Their rotational lines allow us to fit their relative abundance in 474 channels using [NASA PSG models](../../data/retrieval/models.csv).

![Temperature and water column peak near the centre while the spin ratio varies less strongly](../plots/spin-water.svg)

*22 December 2025. Rotational temperature, column density and OPR from left to right. Each cell spans 0.1″. Dashed circles mark 1″. Each panel has its own scale.*

The 305 spaxels inside 1″ give a mean OPR of 2.699 and spatial scatter of 0.115. [Roth et al.](https://iopscience.iop.org/article/10.3847/2041-8213/ae7443/pdf#page=5) report 2.7 ± 0.2. Adjacent cells are correlated. Agreement of the means cannot establish an ice formation temperature. Rotational temperature describes the level populations of molecules in the coma.

Fitting [six zone spectra](../../data/retrieval/zones.csv) gives 30.8 K near the centre and 13.0 K at 1.6–1.8″. In steady radial flow at 310 m/s, the outer annulus contains about 0.475% of surviving molecules. Averaging columns over [211 spaxels](../../data/retrieval/spaxels.csv) gives 1.481 × 10²⁷ s⁻¹, 5.7% below the reported 1.57 × 10²⁷ s⁻¹. Fitting the mean spectrum gives 1.494 × 10²⁷ s⁻¹. Omitting a 0.294 nm alignment shift lowers it to 1.171 × 10²⁷ s⁻¹. Calibration versions also differ.

### Measuring blur with a star

![Annulus to core ratio at ten wavelengths with two models blurred by HD 163466](../plots/star-blur.svg)

*Six windows on 27 December and four on 16 December. Spacing is schematic. The first curve shows measurements, the others assume release at the nucleus.*

With the [measured stellar response](../../data/retrieval/psf.csv), optically thin water gives an annular brightness of 0.232–0.234 times the central value. At 6.642 μm the observed ratio is 0.463. An effective depth of 2.02 at 0.25″ reproduces this for nuclear release. A 500 km release scale needs only 0.88. At 6.391 μm the annulus is brighter than the core. The [model](../../data/retrieval/blur.csv) misses this feature. Background and line blending deserve further tests.

### A weak line or a baseline error?

![Estimated line-centre optical depths on a logarithmic scale. The strongest absorption occurs in the 6.117 μm window](../plots/water-depth.svg)

*Each bar gives log₁₀ of the central optical depth of the strongest transition in that window. Two units represent a factor of 100. The first group is from 27 December and the second from 16 December.*

Assuming thermal populations, the [published temperatures](https://doi.org/10.3847/2041-8213/ae5700) and steady expansion, the [line list calculation](../../data/calibration/depth.csv) gives τ ≈ 0.46 at 6.117 μm and 0.0000155 at 6.391 μm for 0.25″ and a Doppler width of 0.30 km/s. Comparing a cold absorbing layer to an effective optical depth fitted to the full window requires solar pumping and radiative transfer in moving gas.

At 6.391 μm, [223 of 236 annular cells](../../data/calibration/background.csv) have full coverage. Keeping those same cells and replacing a linear baseline with a quadratic one reduces the central integral from 40.34 to 7.30 MJy/sr × nm. The annulus to core ratio rises from 1.086 to 1.730. Its sensitivity limits what it can tell us about the water source.

### Could neighbouring water lines explain the excess?

![At 6.391 μm the measured ring-to-core ratio exceeds predictions even with a 2,000 km water release scale](../plots/fluor-rings.svg)

*Each point represents a separate ±4 nm window at 2 nm spectral resolution. Brightness in the 1–1.5″ annulus is divided by that inside 0.5″.*

We modelled fluorescence outside local thermal equilibrium with [NASA PSG](https://psg.gsfc.nasa.gov/helpatm.php). In the [6.391 μm window](../../data/repeat/windows.csv) only 0.0037% of the calculated water signal leaks in from outside. Using two production rates to assign an effective optical depth at 0.25″, the measured stellar blur gives ratios of 0.245, 0.369 and 0.552 for release scales of 0, 500 and 2,000 km. The observed ratio is 1.086. A beam average cannot fix the spatial opacity. Other molecules and the instrumental spectral profile still need testing.

### How much does the expansion speed matter?

Gas along a single ray moves at different projected speeds. A photon emitted on the far side may pass through the near side at a frequency that the gas barely absorbs. For each radius, [integrate opacity over position and velocity](../../data/systematics/transfer.csv), assume a constant source function and blur the result with the measured stellar image.

![The 6.117 μm ratio approaches the observed value at 500 km. At 6.391 μm even the 2,000 km model falls far short](../plots/expanding-water.svg)

*Horizontal axis, scale of water release in kilometres. Zero means release at the nucleus. The vertical axes differ. Compare the measured ratio to the 2.11 proxy and the 2.13 velocity model.*

[Compare water release scales](https://bormaxi8080.github.io/ouamuamua/#compare/systematics/transport) with the line width b set to 0.30 km/s. At 6.117 μm a 500 km scale gives 0.372 against 0.362 measured. At 6.391 μm even 2,000 km gives only 0.544 against 1.086. The new calculation treats a single transition in local thermal equilibrium. A real blend may include fluorescent lines with different excitation.

![Integrated absorption strengths for five species on a logarithmic scale. Ammonia is especially sensitive to the assumed temperature](../plots/nearby-lines.svg)

*Each group shows 10, 50 and 100 K. The bars represent absorption per molecule at 2 nm spectral width. The abundances in the coma are unknown here.*

The [HITRAN screen](../../data/systematics/neighbors.csv) counts 610 transitions for ten isotopologues in the ±4 nm window. Methane has a candidate near 6.38781 μm. The calculated ammonia strength increases sharply between 10 and 50 K. [Change the temperature and instrumental profile](https://bormaxi8080.github.io/ouamuamua/#compare/systematics/neighbors). None of these coincidences establishes a detection.

### Does every exposure show excess light at 6.391 μm?

[Separate the four MIRI pointings](https://bormaxi8080.github.io/ouamuamua/#compare/validation/exposures) from 27 December and subtract the mean spectrum of two blank fields. Compare mean surface brightness in a 1–1.5″ annulus and a 0.5″ central aperture. Keep the sign after continuum subtraction.

| Position | Annulus sampled | Annulus / centre at 6.391 μm | At 6.185 μm |
|---|---:|---:|---:|
| 1 | 86% | 1.69 | 0.45 |
| 2 | 58% | 0.32 | 0.52 |
| 3 | 95% | 0.83 | 0.33 |
| 4 | 58% | −0.28 | 0.47 |

Only the first position has a brighter annulus. Shifting its centre by one pixel gives ratios from 0.52 to 2.96. The fourth annular residual stays negative for [all four background choices](../../data/validation/exposures.csv) at the nominal centre. Subtraction and partial coverage limit the interpretation of the excess in the merged cube.

![Central and annular integrals at 6.391 μm in four exposures. Predictions from two other windows vary less than the data.](../plots/miri-positions.svg)

To predict this window separately, fit the amplitude, effective width and offset at 6.117 and 6.185 μm. The [PSG](https://psg.gsfc.nasa.gov/) fluorescence model includes solar pumping of water. At 10 K [inferred widths](../../data/validation/effective.csv) span 1.33–1.90 nm. Isolated calibration lines would help separate the instrumental response from the properties of the blends.

### Keeping the same part of the sky

The comet moves relative to the stars. [Register the four fields](https://bormaxi8080.github.io/ouamuamua/#compare/validation/footprint) on the continuum centroid at 6.21–6.31 μm. First require valid pixels in all six windows within each exposure. Then intersect the four fields. North is up and east is left. Teal marks the intersection and gold the additional area available to an individual pointing. The percentages above the maps give annulus coverage.

![The four footprints and annulus minus core brightness. On the intersection the first difference changes from positive to negative. The other three remain negative.](../plots/miri-shared.svg)

A faint central signal makes a ratio unstable. Subtract the mean core brightness from the mean annular brightness instead. A spatially uniform sky cancels. These [6.391 μm integrals](../../data/miri/overlap.csv) use the mean sky and are in MJy nm/sr.

| Position | Individual difference | Shared difference | Shared core | Shared annulus |
|---|---:|---:|---:|---:|
| 1 | +5.09 | −32.06 | 18.24 | −13.82 |
| 2 | −50.77 | −27.08 | 56.55 | 29.47 |
| 3 | −7.69 | −18.29 | 22.99 | 4.71 |
| 4 | −93.04 | −81.90 | 63.68 | −18.22 |

The only positive excess disappears. The shared annulus is fainter in all four pointings, even with FITS header registration or a [mask derived from 6.391 μm alone](../../data/miri/stability.csv). Continuum registration retains only 65.6% of the core and 50.0% of the annulus. We cannot exclude a bright feature in the missing sectors.

### A width from an independent observation

[Three spectra of SMP LMC 058](https://bormaxi8080.github.io/ouamuamua/#compare/validation/response) come from JWST programme 1049. We selected five lines in the same MIRI band using [Jones et al., table 1](https://arxiv.org/pdf/2301.13233#page=6). The closest hydrogen line, H I 13–7, gives a [median width](../../data/miri/widths.csv) of 1.854 nm. This includes some intrinsic broadening in the nebula.

![Three nebular line profiles above and a test at 10 K below. The annular predictions are positive while the first and fourth observed residuals are negative.](../plots/miri-predict.svg)

Fix that width and use two other water windows to [predict the signal](../../data/miri/forecast.csv) in the shared annulus. At 10 K the predictions range from 5.93 to 8.77 MJy nm/sr. Measured residuals span −18.22 to +29.47. The external width cannot explain the scatter across pointings.

### Could collisions change the water profile?

A water molecule excited by sunlight may lose energy to another molecule in a collision. Higher densities near the nucleus can therefore suppress central emission. [Vary the quenching rate](https://bormaxi8080.github.io/ouamuamua/#compare/validation/excitation) for one upper state and include absorption along each ray.

![The predicted annulus to core ratio increases with water release scale from zero to 2000 km. The curves show a full aperture and two shared masks.](../plots/miri-quench.svg)

For the highest rate tested and the continuum registration, the predicted ratio rises from 0.224 to 0.541 as the release scale increases from zero to 2000 km. Quenching itself changes the ratio by less than 0.0009. [Numerical refinement](../../data/miri/excitation.csv) changes it by up to 0.00161. We cannot resolve an effect this small here. A full calculation would need more molecular levels and electron collisions.

### From hydrogen light to water production

![Published production rates and two SWAN calibrations using simulated hydrogen trajectories](../plots/swan-scale.svg)

*Days since 1 November 2025. The vertical line marks a scan gap of nearly 16 hours on 15 December. Lines between observations guide the eye.*

The [trajectory calculation](../../data/retrieval/hydrogen.csv) uses no November scale fit. It follows both hydrogen atoms released by the water and OH dissociations. Doppler shifts let atoms moving at different speeds sample different parts of the solar Lyα line, the Swings effect. Scattering also pushes atoms away from the Sun, changing their residence time.

For a power-law production history, the median absolute relative difference from [Tan et al.](https://arxiv.org/pdf/2601.15443v2#page=4) is 30.9% before division by 1.28 in their equation 1 and 46.0% afterwards. Agreement alone cannot select a calibration. We used [separate sensor files](../../data/retrieval/sensors.csv) for timing, merged maps for brightness and a 1 nm GOES band as a solar proxy. Independent absolute calibration remains open.

### When did SWAN see the comet?

**Correction to 2.10.0.** We previously measured roll from solar north. For these 2025 observations the alternative reference differs by about 7° around the spacecraft axis. Of 6,400 bright rays, 79 fall within one degree of a [set of 26 ultraviolet stars](../../data/repeat/standards.csv). Keeping the recorded ROLL angle and using ecliptic north gives 2,485 matches. A single star may be counted repeatedly.

![Ecliptic north yields many more stellar matches. Solar inputs from GOES-18, LYRA and rescaled LYRA give three different water production curves](../plots/stellar-clock.svg)

*Each date contributes 200 rays per sensor. The lower panel assumes κ = 1. Lines connect individual maps, with days measured from 1 November 2025.*

In the [revised geometry](../../data/repeat/alignment.csv), 566 footprints overlap the five-million-kilometre aperture and 224 ray centres fall inside. SU+Z contributes in November and both sensors in December. On the map dated 15 December, the [area-weighted crossing](../../data/repeat/schedule.csv) occurred around 23:59 UTC on **14 December**. Alternative sensor weights can move some times by about five minutes.

[Change solar input and κ](https://bormaxi8080.github.io/ouamuamua/#compare/repeat). With GOES-18 the median absolute fractional discrepancy from [Tan et al.](https://arxiv.org/pdf/2601.15443v2#page=4) is 21.41% at κ = 1 and 36.81% after dividing by 1.28. Changing the geometry with GOES-18 held fixed shifts production by a median absolute 0.43%. [PROBA2/LYRA](https://proba2.sidc.be/data/LYRA/level3) has a different bandpass and substantial degradation. Its [production estimates](../../data/repeat/rates.csv) differ from GOES-18 by 50.87% in the same statistic. Tying the scales reduces this to 4.87%. Neither comparison establishes the absolute SWAN sensitivity.

### Does the correction work in another season?

We repeated the test on [30 spring and summer maps](../../data/systematics/seasons.csv) from 2015 and 2025. Using ecliptic north raised the 2015 match count from 90 to 2,082 among 5,200 rays. In 2025 the count rose from 71 to 2,598 among 6,800 rays.

![Central response relative to the peak varies among 25 elements of each SWAN sensor and between years](../plots/swan-decade.svg)

*The horizontal axis indexes detector elements. Each value is the median fraction of the background-subtracted stellar peak inside 0.5°. Pointing and sampling affect this statistic.*

For Vega and Sirius the [raw SU+Z signal](../../data/systematics/standards.csv) in 2025 is about 89% of its 2015 level. On SU−Z the figures are 62% and 53%. Folding their CALSPEC spectra through an approximate ground response gives different conversions as the assumed spectral slope changes. [Pryor et al.](https://doi.org/10.3847/PSJ/ad7502) distinguish a 2020 cross-calibration from an inferred initial sensitivity. Our data cannot separate ageing and gain or determine the initial sensitivity independently.

[Compare detector elements](https://bormaxi8080.github.io/ouamuamua/#compare/systematics/seasons)

### What do Sirius and Vega predict for other stars?

Using [45 pairs of maps](../../data/validation/starlight.csv) in 2015, 2020 and 2025, set the scale with Sirius and Vega. Spectra for five more stars come from [CALSPEC](https://www.stsci.edu/hst/instrumentation/reference-data-for-calibration-and-tools/astronomical-catalogs/calspec.html). [Compare each sensor with the prediction](https://bormaxi8080.github.io/ouamuamua/#compare/validation/standards).

![Both sensors measure more light from 10 Lac than predicted in all three epochs. The size and direction of the discrepancy vary among stars.](../plots/swan-colour.svg)

For 10 Lac the +Z signal stays about 80% above prediction. In 2020 the nominal broadband gain is 2.91 rayleighs per count per second, compared with 3.8 from the [PHEBUS comparison](https://iopscience.iop.org/article/10.3847/PSJ/ad7502/pdf#page=2). A stellar continuum and a narrow hydrogen line weight the response differently. The PHEBUS comparison gives 3.2 when referred to the start of operations. This yields [κ](https://arxiv.org/pdf/2601.15443v2#page=4) = 4.1 / 3.2 ≈ 1.28. Confirming the scale independently requires a calibration at Lyα itself.

### What else enters the beam?

Within 2° of 10 Lac, the [TD-1 catalogue](https://heasarc.gsfc.nasa.gov/W3Browse/all/td1.html) lists 20 neighbours. The 18 measured at 156.5 nm together supply 121% of the target flux in that band. HD 214168 and HD 214993 at 0.878° and 1.250° dominate. The three neighbours of η UMa have a combined flux consistent with zero at this wavelength.

![The fields of 10 Lac and η UMa on 5 May 2020. Dots show 275 and 347 rays. Squares identify three bright neighbours per field.](../plots/swan-rays.svg)

[Switch year and sensor](https://bormaxi8080.github.io/ouamuamua/#compare/validation/uvfield). The cross marks the target. The solid aperture has radius 2°. Dashed circles mark the 2.5–4° sky annulus. Squares mark the three brightest positive neighbours within 4°. Marker size is independent of brightness. Contamination depends on where the rays fall and how the two passbands differ.

### Does matching total flux suffice?

From 45 map pairs we recovered [58,300 rays](../../data/swan/README.md) in four fields including Sirius and Vega. Sum the stellar profiles with TD-1 weights, fit an amplitude and a tilted sky to alternating packets, predict the rest and swap the two groups. All pixels of a packet stay together.

![For 10 Lac on SU+Z the flux ratio approaches one while prediction errors exceed those from a single star.](../plots/swan-held.svg)

*Rows give year and sensor. Squares compare inferred flux with the standard-star prediction. Circles compare held-out RMS with and without neighbours. Look for a flux ratio near one and an error ratio below one.*

[Select σ = 0.75°](https://bormaxi8080.github.io/ouamuamua/#compare/validation/swanfit), pixel correction and the 156.5 nm band. In 2020 the flux ratio for 10 Lac on +Z changes from 1.710 to 1.059. Yet errors rise on all nine +Z maps and fall on all six −Z maps. Overall, 17 of 23 −Z maps improve and none of the 22 +Z maps do. For η UMa the median error ratio stays within 0.001 of unity in all six groups.

### How has SWAN sensitivity changed?

The coefficient G converts counts per second to rayleighs. A less sensitive detector records fewer counts at fixed brightness, so G increases. [Compare epochs](https://bormaxi8080.github.io/ouamuamua/#compare/validation/swanhistory) by dividing the 2015 value of G by that for each epoch.

| Year | G for SU+Z | Response +Z | G for SU−Z | Response −Z |
|---|---:|---:|---:|---:|
| 2015 | 2.866 | 100% | 10.198 | 100% |
| 2020 | 2.912 | 98.4% | 13.435 | 75.9% |
| 2025 | 3.183 | 90.0% | 17.695 | 57.6% |

![Two-degree apertures on Sirius and Vega give 90% of the 2015 response on +Z and 58% on −Z in 2025.](../plots/swan-history.svg)

The table uses 2° apertures. Varying method and profile width gives 83.0–90.0% and 55.3–57.6% in 2025. High-voltage readouts were stable. The stars trace the combined broadband response of the optics and detector at three epochs. The intervening history remains unknown.

### Can we repeat the PHEBUS calibration?

[Pryor et al.](https://doi.org/10.3847/PSJ/ad7502) cite a private communication for the 2020 coefficient of 3.8. Our [ESA inventory](../../data/swan/phebus.csv) for that year contains 366 temperature, 366 current and 16 scanner-position records. Replication requires spectra, backgrounds and matched sightlines.

[Compare 13 scales](https://bormaxi8080.github.io/ouamuamua/#compare/validation/lyalpha) for three solar flux series. Eleven scenarios assume that 3.8 refers to +Z and that stellar changes carry over to Lyα. They account for each sensor's share of the aperture and the relative correction already applied to the map.

![Water production on 16 dates from Tan et al., with a uniform 3.2/4.1 factor and with the conditional 2° aperture transfer.](../plots/swan-lyalpha.svg)

Using EXIS solar flux, the median absolute percentage difference from [Tan et al.](https://arxiv.org/pdf/2601.15443v2#page=4) is 21.41% on the original scale, 36.88% for 3.2/4.1 and 26.22% for the aperture transfer. Both the hydrogen model and sky subtraction affect these estimates. Closer agreement alone cannot validate a calibration.

### Archived comparison from 2.10

![The older pointing reconstruction incorrectly assigned a single sensor to each month. The archived time offsets and rates reproduce version 2.10](../plots/scan-clock.svg)

*Superseded geometry. Upper panel, offsets from map midpoint in hours. Lower panel, rates at two values of κ. The [old calculation](../../data/calibration/scan.csv) remains available. The [original LATMOS maps](https://swan.projet.latmos.ipsl.fr/SWAN_l2.html) are unchanged.*

## Motion

Anisotropic emission carries net momentum away. Astrometry can also follow a shifting centre of light. Fits with different sublimation laws illustrate why evidence for a force can be stronger than evidence for a particular mechanism. The inverse-power tests for 1I probe a similar ambiguity.

## Sources and further reading

- [science.nasa.gov · 3i-atlas-facts-and-faqs](https://science.nasa.gov/solar-system/comets/3i-atlas/3i-atlas-facts-and-faqs/)
- [Three visitors, different instruments](comparison.md)
- [flyby.html](../../lab/flyby.html)
- [C60](../../research/bibliography.md#c60)
- [esahubble.org · heic2509a](https://esahubble.org/images/heic2509a/)
- [creativecommons.org · 4.0](https://creativecommons.org/licenses/by/4.0/)
- [C63](../../research/bibliography.md#c63)
- [C68](../../research/bibliography.md#c68)
- [C71](../../research/bibliography.md#c71)
- [doi.org · 10.17909/1jvn-1z72](https://doi.org/10.17909/1jvn-1z72)
- [events.csv](../../data/flyby/events.csv)
- [doi.org · 10.17909/0ek5-h758](https://doi.org/10.17909/0ek5-h758)
- [C98](../../research/bibliography.md#c98)
- [C102](../../research/bibliography.md#c102)
- [C92](../../research/bibliography.md#c92)
- [C100](../../research/bibliography.md#c100)
- [How stable is the extra acceleration?](robustness.md)
