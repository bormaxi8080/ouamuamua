# Following ʻOumuamua from discovery to interpretation

[Home](../../README.md) · [Glossary](../glossary.md) · [Source catalogue](../../research/bibliography.md) · [Data dictionary](../../data/README.md)

## Which discovery date should I use?

Robert Weryk recognized the moving source on 19 October 2017. He could then look for earlier exposures along its predicted track. The [first circular](https://www.minorplanetcenter.net/mpec/K17/K17UI1.html) lists two Pan-STARRS1 positions on 18 October. A Catalina position dated 14 October extends the fitted arc further back. Histories of the discovery and tables of accepted observations therefore have different starting points.

| Time | What changed |
|---|---|
| 9 September | The reconstructed trajectory passed perihelion. [Searches in solar observatory data](https://arxiv.org/abs/1910.10303) yielded no detection. |
| 25 October, 03:53 UT | MPC announced C/2017 U1 and requested further astrometry. |
| 25 October, 22:22 UT | A deep VLT stack showed a point source. The [asteroidal designation](https://www.minorplanetcenter.net/mpec/K17/K17UI3.html) described this appearance. |
| 6 November | The [interstellar designation](https://www.minorplanetcenter.net/mpec/K17/K17V17.html) followed evidence for strongly hyperbolic incoming and outgoing barycentric orbits. |
| 21–22 November | Hubble provided astrometry while Spitzer constrained thermal emission. |
| 2 January 2018 | The last epoch in the [JPL solution used here](../../data/orbital/sbdb-1I.json). |

## Finding the closest approach

![Projected orbits](../../figures/orbit.svg)

Lines can cross in a projection even when the bodies are far apart. Subtract all three Cartesian coordinates at the same epoch before taking the vector length. The [six-hour samples](../../data/orbital/distances.csv) give 24.2 million km at the nearest Earth sample on 14 October, 32.91 million km at midnight TDB on 19 October and 34.75 million km twelve hours later. The orbit already incorporates a non-gravitational term. Replaying the ephemeris cannot measure that term independently.

## A measurement in one filter

![Light curves in separate bands](../../figures/photometry.svg)

Compare the first and last Gemini r_G0303 entries in [Bannister et al.](https://doi.org/10.3847/2041-8213/aaa07c). Over 92.46 minutes the magnitude fell from 22.74 ± 0.03 to 22.08 ± 0.02. The flux ratio is 10 raised to 0.4 times the magnitude difference, or 1.84 ± 0.06 assuming independent errors. Shared calibration can correlate the errors. Comparing a near-infrared J point to an optical g point would mix colour and rotation.

A uniform ellipsoid viewed along its equator at small phase angle can show a brightness amplitude near 2.5 log₁₀(a/b). A real surface may scatter preferentially, tumble or vary in reflectance. The [early elongated interpretation](https://doi.org/10.1038/nature25020), [complex rotation](https://doi.org/10.1038/s41550-018-0398-z) and a [flattened solution with torque](https://doi.org/10.1093/mnras/stz2380) illustrate this degeneracy. Surface reflectance gives limited information on buried ice.

After 30.2 hours at 4.5 μm, [Spitzer](https://arxiv.org/abs/1811.08072) reported a 3σ flux-density limit of 0.3 μJy. The three thermal assumptions give upper bounds on equivalent diameter of 98, 140 and 440 m respectively, with corresponding geometric albedo lower bounds of 0.20, 0.10 and 0.01. They do not define a size interval. Gas constraints apply to particular molecules and dates.

## Reading the residual plots

![Two fits at fixed scales](../../figures/residuals.svg)

Each point represents one observation. Divide the signed right ascension residual, already adjusted by cos δ, and the declination residual by their respective uncertainties. For Catalina row 217, the coordinates change from about (−11.11, 3.09) to (0.96, 0.46) when the radial term is included. [Micheli et al.](https://doi.org/10.1038/s41586-018-0254-4) obtained (4.92 ± 0.16) × 10⁻⁶ m/s² at 1 au for inverse-square scaling. A shallower law can also describe the observations.

The published text states 177 ground positions plus 30 from Hubble. The [workbook](../../data/astrometry/README.md) instead flags 209 of 216 positions, also including 30 from Hubble. Among flagged rows, 30 exceed 3σ on at least one coordinate in the gravity-only fit and none do with the radial term. The article reports 25 in the former case. No ad hoc exclusions are made here. Omitting any one of the 28 station codes preserves the difference between the [fixed residual sets](../../data/astrometry/stations.csv). Refitting is a separate experiment.

## Physical interpretations

Jet recoil scales with mass flow, effective exhaust speed and the fraction of momentum in the preferred direction. A displaced source also creates torque. A source following the subsolar point can reverse the torque over a rotation. For [radiolytic hydrogen](../../research/bibliography.md#h01), first evaluate the production yield, then storage in ice and release on warming. Pure hydrogen ice faces a different question of survival in transit. A [nitrogen shard](../../research/bibliography.md#h08) must satisfy both photometry and the available mass budget of source systems. [Photon pressure](../../research/bibliography.md#h11) requires very little mass per projected area. Porous aggregates and thin sheets produce different predictions for scattering and lateral forces.

[Green Bank](https://arxiv.org/abs/1801.02814) examined narrowband signals over 1.1–11.6 GHz. [MWA](https://arxiv.org/abs/1802.09276) searched 72–102 MHz on 28 November. Neither search found credible evidence of a transmitter. Frequency coverage, drift, timing and sensitivity limit what can be excluded.

## Where did it come from?

A past stellar encounter has to be both close and slow enough for a plausible ejection. [Gaia DR2 reconstructions](https://doi.org/10.3847/1538-3881/aae3eb) give about 0.60 pc and 24.7 km/s for HIP 3757, versus 1.6 pc and 10.7 km/s for HD 292249. An error of 1 km/s accumulates to roughly 1 pc per million years in a straight-line approximation. Catalogue incompleteness and uncertain radial velocities matter. [Population age estimates](https://doi.org/10.1051/0004-6361/202556405) have broad overlapping intervals and cannot date an individual ejection.

## Comparing three visitors

[ALMA](https://doi.org/10.1038/s41550-020-1087-2) detected CO and HCN at 2I in December 2019. For 3I the [August JWST data](https://doi.org/10.17909/1jvn-1z72) give CO₂/H₂O of 7.6 ± 0.3 in the published analysis. For [December](https://doi.org/10.17909/0ek5-h758), [Table 1](https://iopscience.iop.org/article/10.3847/2041-8213/ae7443/pdf#page=5) reports CO₂/H₂O = 1.03 ± 0.08. The [comparison chapter](comparison.md) examines the different values in the text. Apertures, excitation and time relative to perihelion all affect an inferred production ratio.

For archive work start with HST programmes [15405](https://www.stsci.edu/hst/phase2-public/15405.pdf) and [15447](https://www.stsci.edu/hst/phase2-public/15447.pdf), or the [Col-OSSOS files](https://www.canfar.net/storage/list/ColOSSOS/Interstellar). Record the product identifier, exposure midpoint, tracking mode, calibration version, passband and uncertainty. A stack, a visit and a fitted position can each refer to different numbers of exposures.

[All English chapters and model cards](index.md)
