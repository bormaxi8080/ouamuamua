# Encounters with 29 Gaia DR2 stars

[English contents](index.md) · [Русский](../backtrack.md)

The sample consists of 28 close candidates plus home-4 from Table 2 of Bailer-Jones and colleagues. Preserve Gaia IDs as strings. The radial velocity for home-4, 7.5 ± 2.9 km/s, comes from the paper. This is a targeted comparison within an existing list.

![Encounter quantiles and a second Galactic potential](../plots/encounters.svg)

| Star | Lookback, Myr | Separation in pc, 5–95% | km/s | Alternate field, pc |
|---|---:|---:|---:|---:|
| HIP 3757 | 0.986 | 0.586 (0.518–0.655) | 24.66 | 0.596 |
| HD 292249 | 3.757 | 1.656 (1.428–1.896) | 10.76 | 1.637 |
| home-3 | 6.401 | 1.817 (1.243–2.567) | 14.04 | 4.590 |
| home-4 | 1.138 | 0.848 (0.694–1.159) | 17.93 | 0.868 |

For home-3 the change of field exceeds the interval within one model. We do not recover the published median near 1.01 pc. Even a close fast crossing would fall short of identifying the birth system.

## Reconstructing the experiment

The inbound state is taken from Horizons for 1 January 1600. Subtract 2GM☉/r from speed squared at fixed direction. The resulting approximate Galactic velocity relative to the Sun is (−11.56, −22.39, −7.85) km/s. At J2015.5 stellar distance in pc is 1000/(π + 0.029) for parallax π in mas. The initial displacement of 1I from the Sun is negligible here.

We place the Sun at (−8200, 0, 20) pc with velocity (11, 242, 7) km/s. The first potential is ½v² ln(R² + b²) + ½ν²z². The alternative is ½v² ln(R² + z²/q² + b²), using v = 230 km/s, b = 100 pc, ν = 74 km/s/kpc and q = 0.85. Both smooth fields omit individual clouds and stellar encounters.

A leapfrog integration runs backwards for 16 Myr in 10,000-year steps. Closest approaches are refined along each segment. Halving the step changed nominal minima by less than 0.000005 pc. Each star has 256 draws with correlated parallax and proper motion and independent radial velocity. Sky directions and 1I motion are fixed. The output includes the proportion hitting the time boundary. The quantiles are conditional distances, without an ancestry probability.

## Sources and further reading

- [galaxy.html](../../lab/galaxy.html)
- [gaia-dr2.csv](../../data/galaxy/gaia-dr2.csv)
- [gaia-query.txt](../../data/galaxy/gaia-query.txt)
- [encounters.csv](../../data/galaxy/encounters.csv)
- [tracks.csv](../../data/galaxy/tracks.csv)
- [encounters.py](../../analysis/encounters.py)
- [arxiv.org · 1809.09009](https://arxiv.org/pdf/1809.09009#page=5)
- [cosmos.esa.int · dr2](https://www.cosmos.esa.int/web/gaia/dr2)
- [inbound.csv](../../data/galaxy/inbound.csv)
- [requests.csv](../../data/galaxy/requests.csv)
- [requirements.txt](../../analysis/requirements.txt)

## Cross-matching Gaia DR3

The [ESA query](../../data/galaxy/gaia-dr3-query.txt) returned [31 neighbours](../../data/galaxy/gaia-dr3.csv) for 29 DR2 identifiers. Two identifiers have two possible matches each. Of the unique matches, [26 have the velocity and astrometry needed for integration](../../data/galaxy/dr3-test.csv). Use J2016.0 and the published DR3 parallaxes without the DR2 offset. The two fields now give 1.046 and 3.726 pc for home-3. For home-4 the main-field median is 2.167 pc using the DR3 radial velocity. Check the recorded RUWE values for suspect single-star fits. This is still a selected sample.
