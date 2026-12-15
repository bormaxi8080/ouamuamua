# How to return to the observations

[English contents](index.md) · [Русский](../archives.md)

## Hubble

In the MAST portal select HST programmes 15405 and 15447. Search for A-2017-U1 and OUMUAMUA with WFC3/UVIS and F350LP. Start on 21–22 November 2017. Compare exposure midpoints, dataset identifiers, tracking mode and spacecraft position with Extended Data Table 2 in the astrometry paper. A visit can include several exposures. Each exposure can yield several calibrated products. Record which product enters any stack.

## The night of 29 October

Start with the Col-OSSOS Interstellar README. For Gemini North GMOS inspect the ten FITS files. Identify sidereal fields and the r_G0303 and g_G0301 science frames. For NIRI compare three J stacks with integration times of 840, 840 and 720 seconds. The WHT/ACAM directory contains four filter folders while the published table lists g, r and i. The z folder alone is insufficient evidence of another published point.

A reduction needs a sky model, masks, motion registration, aperture correction, a photometric zero point and uncertainties. Compare the observing times before assigning a calibrated magnitude to a stack.

### Matching archive products to published points

The [56-file inventory](../../data/photometry/manifest.csv) and [reader](../../analysis/archive_headers.py) distinguish NIRI MJD_OBS from WHT MJD-OBS. All three NIRI times match the paper to five decimal places. EXPTIME is 120.001 seconds in each header. Multiplying by the published counts of 7, 7 and 6 recovers 840, 840 and 720 seconds to the nearest second.

| WHT band | Archive headers | Frames in reported magnitudes |
|---|---:|---:|
| g | 6 | 6 |
| r | 25 | 19 |
| i | 10 | 10 |
| z | 12 | 0 |

[Bannister et al. §2.2](https://arxiv.org/pdf/1711.06214#page=4) report that the target was invisible in the z and fourth r stacks. These 18 exposures explain the difference between 53 ACAM frames and 35 contributing to five reported points. No zero flux can be assigned to the other two runs. The archive inventory hashes the first 28,800 bytes of each ACAM file and the full NIRI products.

For even-length runs, adding half the exposure to the mean header time yields epochs 76–77 s early. Instead taking the fourth and fifth header times for six exposures, or the sixth and seventh for ten, and averaging them matches the published epochs within 0.45 s. For seven frames the fourth header time fits. This is a post hoc indexing hypothesis. The timing code is needed to test it. [All offsets](../../data/photometry/acam-timing.csv).

### How sensitive is the J-band measurement?

![Stack 3 exceeds stack 1 at radii 5 to 12 pixels but falls below it at 15](../plots/niri.svg)

We located a common compact feature in the three reduced images and summed the original pixels above a local annulus median. At radii 5, 7, 9, 12 and 15 pixels the third-to-first instrumental ratios are 1.258, 1.268, 1.197, 1.087 and 0.740. Rounded magnitudes in the paper imply 1.202. Choosing only 9 pixels after looking at five results would overstate agreement. The widest aperture gives substantial scatter in 224 control positions. Independent calibration requires the original exposures and GD 246. [Method](../../data/photometry/README.md) · [Measurements](../../data/photometry/niri-apertures.csv).

## JWST and future visitors

For 3I record dataset, date, instrument configuration, aperture and molecular bands for both the August and December products. Derive like-for-like ratios and track common denominators. With the next visitor, secure early multicolour and thermal data, tie spectroscopy to simultaneous imaging and keep measuring the orbit after the object fades. Early upper limits and unsuccessful attempts also constrain activity.

## Sources and further reading

- [README.md](../../README.md)
- [bibliography.md](../../research/bibliography.md)
- [mast.stsci.edu · Portal.html](https://mast.stsci.edu/portal/Mashup/Clients/Mast/Portal.html)
- [stsci.edu · 15405.pdf](https://www.stsci.edu/hst/phase2-public/15405.pdf)
- [stsci.edu · 15447.pdf](https://www.stsci.edu/hst/phase2-public/15447.pdf)
- [eso.org · eso1820a.pdf](https://www.eso.org/public/archives/releases/sciencepapers/eso1820/eso1820a.pdf#page=23)
- [Measuring Gemini North images](gmos.md)
- [canfar.net · Interstellar](https://www.canfar.net/storage/list/ColOSSOS/Interstellar)
- [canfar.net · Gemini_North_GMOS](https://www.canfar.net/storage/list/ColOSSOS/Interstellar/Gemini_North_GMOS)
- [canfar.net · Gemini_North_NIRI](https://www.canfar.net/storage/list/ColOSSOS/Interstellar/Gemini_North_NIRI)
- [canfar.net · WHT_ACAM](https://www.canfar.net/storage/list/ColOSSOS/Interstellar/WHT_ACAM)
- [bannister.csv](../../data/photometry/bannister.csv)
- [arxiv.org · 1711.06214](https://arxiv.org/pdf/1711.06214#page=4)
- [doi.org · 10.17909/1jvn-1z72](https://doi.org/10.17909/1jvn-1z72)
- [doi.org · 10.17909/0ek5-h758](https://doi.org/10.17909/0ek5-h758)
- [Three visitors, different instruments](comparison.md)
- [arxiv.org · 2201.04240](https://arxiv.org/abs/2201.04240)
- [esa.int · comet-interceptor-factsheet](https://www.esa.int/articles/about-us/directorates/science/comet-interceptor/comet-interceptor-factsheet)
- [Reaching a receding target](mission.md)
