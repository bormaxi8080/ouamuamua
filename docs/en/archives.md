# How to return to the observations

[English contents](index.md) · [Русский](../archives.md)

## Hubble

In the MAST portal select HST programmes 15405 and 15447. Search for A-2017-U1 and OUMUAMUA with WFC3/UVIS and F350LP. Start on 21–22 November 2017. Compare exposure midpoints, dataset identifiers, tracking mode and spacecraft position with Extended Data Table 2 in the astrometry paper. A visit can include several exposures. Each exposure can yield several calibrated products. Record which product enters any stack.

## The night of 29 October

Start with the Col-OSSOS Interstellar README. For Gemini North GMOS inspect the ten FITS files. Identify sidereal fields and the r_G0303 and g_G0301 science frames. For NIRI compare three J stacks with integration times of 840, 840 and 720 seconds. The WHT/ACAM directory contains four filter folders while the published table lists g, r and i. The z folder alone is insufficient evidence of another published point.

A reduction needs a sky model, masks, motion registration, aperture correction, a photometric zero point and uncertainties. Compare the observing times before assigning a calibrated magnitude to a stack.

### Matching archive products to published points

The [44-file inventory](../../data/photometry/manifest.csv) and [reader](../../analysis/archive_headers.py) distinguish NIRI MJD_OBS from WHT MJD-OBS. All three NIRI times match the paper to five decimal places. EXPTIME is 120.001 seconds in each header. Multiplying by the published counts of 7, 7 and 6 recovers 840, 840 and 720 seconds to the nearest second.

| WHT band | Archive headers | Published frame count |
|---|---:|---:|
| g | 6 | 6 |
| r | 25 | 19 |
| i | 10 | 10 |

The last six r images start at MJD 58055.9041319, about 37 minutes after the last published point. The first five runs match the counts by band. Membership remains uncertain. Adding half an exposure to the mean of the first six header times gives a value 76.7 seconds earlier than the first ACAM point. Check the stack log and timing convention before assigning frames. SHA-256 covers each entire compressed NIRI file and only the first 28,800 bytes of each ACAM file. No ACAM pixels were analysed.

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
