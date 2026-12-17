# What changed after checking the sources?

[English contents](index.md) · [Русский](../evidence.md)

The 15–17 December 2026 review (UTC) separates changes in a physical inference from changes to bibliographic information. The numbers below link to the calculations and observations that can test them.

## Which values can we compare?

| Observation | First estimate | Second estimate | Interpretation |
|---|---|---|---|
| [Spitzer](https://arxiv.org/pdf/1811.08072v1#page=8) · CO | [< 9 × 10²¹ s⁻¹](https://bormaxi8080.github.io/ouamuamua/#claim/co-original) | [< 9 × 10²³ s⁻¹](https://bormaxi8080.github.io/ouamuamua/#claim/co-revised) | One flux limit, two conversions |
| [Orbit](acceleration.md) | [207 in the paper](https://bormaxi8080.github.io/ouamuamua/#claim/orbit-paper) | [209 in the file](https://bormaxi8080.github.io/ouamuamua/#claim/orbit-sheet) | Changing two rows alone cannot explain 25 vs 30 outliers |
| [Allen Telescope Array](technosignatures.md) · 1 GHz | 30 mW | [10 W](https://bormaxi8080.github.io/ouamuamua/#claim/ata-power) | The power scale changed. The null result stands. |
| [Methane D/H](atlas.md) | [3.33% in v3](https://bormaxi8080.github.io/ouamuamua/#claim/methane-v3) | [3.18% in print](https://bormaxi8080.github.io/ouamuamua/#claim/methane-journal) | Version 3 was posted after journal publication |
| [Water D/H](atlas.md) · JWST | [0.95% in v1](https://bormaxi8080.github.io/ouamuamua/#claim/water-v1) | [0.98% in print](https://bormaxi8080.github.io/ouamuamua/#claim/water-journal) | Shared observation on 23 December 2025 |

[Evidence cards and calculations](https://bormaxi8080.github.io/ouamuamua/#claims) · [Review log](https://github.com/bormaxi8080/ouamuamua/blob/main/research/review.md)

## When a correction changes the conclusion

**1I and carbon monoxide.** Spitzer constrained the flux. The efficiency of fluorescence enters the conversion into a gas production rate. A [later analysis](https://arxiv.org/pdf/2107.06834#page=9) raised the CO benchmark by about a factor of 100. That matters for a low-mass body. For a 100 m sphere in our example the required production remains about 15 times higher than the revised limit. [Assumptions](physical-properties.md) · [180 scenarios](../../data/physics/recoil.csv).

**2I and dust.** The [correction](https://doi.org/10.1038/s41550-021-01367-3) to the [paper on large grains](https://doi.org/10.1038/s41550-021-01336-w) added an author affiliation. The dust result stands. Compare [polarimetry](borisov.md) to see what other observations constrain.

**3I and isotopes.** The methane D/H estimates differ between two versions of one study. Water has both a lower bound and a measurement. [Compare versions and molecules](atlas.md) before drawing conclusions about the source of the ice.

## What can we reconstruct?

| Data | Test | Outstanding evidence |
|---|---|---|
| [Orbit of 1I](acceleration.md) | Across 15,931 ground pairs, deleting two fixed residuals never yields 25 exceedances. | Final weights and selection. [48 checks](../../data/fit/pair-checks.csv) |
| [WHT](archives.md) | The authors explain why 18 exposures do not contribute to the five magnitudes. A pattern in the reported times remains to be tested. | Original timing routine. [Seven runs](../../data/photometry/acam-timing.csv) |
| [Gemini](archives.md) | The sign of a J-band change depends on the aperture radius. | Calibrate the original exposures. [Five radii](../../data/photometry/niri-apertures.csv) |

## Reading a catalogue entry

Find the DOI, check units and dates in the publisher's version, and compare the denominator of each ratio and the model assumptions with the preprint. The [Crossref snapshot](../../research/crossref-status.csv) includes linked corrections. The [OpenAlex snapshot](../../research/doi-status.csv) records index flags. [Review methods](../../research/README.md). Neither service validates the scientific interpretation.
