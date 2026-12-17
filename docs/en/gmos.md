# Measuring Gemini North images

[English contents](index.md) · [Русский](../gmos.md)

The ten calibrated GMOS files from GN-2017B-DD-8 were taken on 29 October 2017. Detector calibration was carried out by the archive contributors. We independently locate the target, measure relative fluxes and compare profiles. The original files require about 250 MiB. The repository includes checksums and derived arrays.

![Two median stacks and stellar comparison profiles](../plots/gmos.svg)

| Exposure | Start UT | Filter | Counts | Sky scatter |
|---|---|---|---:|---:|
| 0044 | 06:06:17 | r | 41441 | 1671 |
| 0045 | 06:12:58 | r | 47830 | 1791 |
| 0046 | 06:21:18 | g | 22950 | 1174 |
| 0047 | 06:27:33 | g | 22802 | 1307 |
| 0070 | 07:32:59 | g | 39862 | 1523 |
| 0071 | 07:38:45 | r | 80257 | 1865 |

## From sky to pixels

Propagate Gaia DR3 positions, project through the image coordinates and match trails by cross-correlation. Use the dominant offset cluster and the topocentric ephemeris to predict the target. Search within nine pixels. Sum inside six pixels after subtracting the median sky at radii 11–18. Estimate scatter with shifted apertures. The last and first r measurements give 1.94 ± 0.09 using sky noise alone. The published calibrated value is 1.84 ± 0.06. Atmospheric throughput, source noise and aperture corrections still matter.

## Testing for extended light

Median-combine normalised target cutouts by band. Stars from four sidereally tracked fields supply comparison profiles. A difference could reflect seeing, centring or a coma. We tested sensitivity with 116 neighbouring 41 × 41 patches per target frame. Half set the threshold, the remainder measure recovery. Inject a stellar template plus a 1/ρ profile convolved with it, using a 0.5-pixel inner floor and a 12-pixel outer cutoff. Apply the same sky subtraction to the templates. The fractions refer to net signal within six pixels.

Threshold the residual flux in the 6–10 pixel annulus above the 95th percentile of point-source controls. Across 348 validation patches, 0, 5, 10, 20, 40 and 80% injected contributions give respectively 21, 36, 63, 165, 244 and 348 detections. At 20% more than half are missed. Background structure is real, but centring and the stellar profile are fixed. Added source shot noise and atmospheric changes are omitted. This experiment cannot set a physical upper limit.

## Clock audit

Reading MJD-OBS as UTC puts it 64.852–65.615 seconds after UTSTART. UTEND minus UTSTART gives 244.533 and 100.667 seconds for 0045 and 0046 despite EXPTIME = 300. The other eight durations agree. Both discrepant frames have unusually large peak offsets. Establishing the cause requires observing logs. We retain UTSTART and nominal exposures for the comparison.

## From the raw target chip

All ten raw headers preserve the same UTSTART, UTEND and EXPTIME as the reduced files. We corrected overscan, subtracted the recorded master bias, applied gains and divided by the recorded flat on the four central CCD channels. The six target aperture sums agree with CANFAR within 0.5%. They share centres and calibration files. [Measurements](../../data/observations/gmos.csv).

![Recovery by detector angle and added flux. Each cell is a percentage of 348 validation positions.](../plots/tails.svg)

We tested a narrow tail convolved with the stellar profile. The threshold accounts for the maximum over eight angles. The zero column repeats the same 15 false positives among 348 validation positions. A tail with 40% of the point aperture flux was recovered in about 46% of trials. The target stayed below threshold in all six frames. This does not rule out other dust morphologies. [Interactive map](https://bormaxi8080.github.io/ouamuamua/#observations/gmos) · [Trials](../../data/observations/tails.csv).

## Sources and further reading

- [canfar.net · Gemini_North_GMOS](https://www.canfar.net/storage/list/ColOSSOS/Interstellar/Gemini_North_GMOS)
- [canfar.net · README.txt](https://www.canfar.net/storage/vault/file/ColOSSOS/Interstellar/README.txt)
- [doi.org · 10.3847/2041-8213/aaa07c](https://doi.org/10.3847/2041-8213/aaa07c)
- [gmos.py](../../analysis/gmos.py)
- [inputs.csv](../../data/gmos/inputs.csv)
- [Light, colour and the ambiguity of shape](physical-properties.md)
- [track.csv](../../data/gmos/track.csv)
- [requests.csv](../../data/gmos/requests.csv)
- [gaia.csv](../../data/gmos/gaia.csv)
- [gaia-query.txt](../../data/gmos/gaia-query.txt)
- [cosmos.esa.int · dr3](https://www.cosmos.esa.int/web/gaia/dr3)
- [apertures.csv](../../data/gmos/apertures.csv)
- [stack-r.csv](../../data/gmos/stack-r.csv)
- [stack-g.csv](../../data/gmos/stack-g.csv)
- [profiles.csv](../../data/gmos/profiles.csv)
- [psf.csv](../../data/gmos/psf.csv)
- [headers.csv](../../data/gmos/headers.csv)
- [injection.csv](../../data/gmos/injection.csv)
- [injection.py](../../analysis/injection.py)
