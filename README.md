# 1I/ʻOumuamua Investigations

[English field guide](docs/en/guide.md) · [Exports](research/README.md) · [Glossary](docs/glossary.md) · [Русская версия](README.ru.md) · [Research library](research/bibliography.md) · [Source catalogue](research/sources.csv) · [Releases](CHANGELOG.md) · [TODO](TODO.md)

**Research lab** · [Reproduce the numerical studies](analysis/README.md) · [Literature monitoring](research/monitoring.md) · [Download v1.9.0](https://github.com/bormaxi8080/ouamuamua/archive/refs/tags/v1.9.0.zip)

[Interactive guide](https://bormaxi8080.github.io/ouamuamua/) · [Executed notebook](notebooks/checks.ipynb) · Download the repository and open `index.html` offline to explore all 617 epochs and search the sources.

**How much can we learn from a point of light?** In 2017, astronomers identified the first confirmed interstellar visitor to the Solar System. Here we follow the observations, what they constrain and where explanations diverge.

![A blue circle marks a point surrounded by star trails](img/eso1737b.jpg)

*VLT and Gemini South tracked the moving object. Background stars left trails. The point inside the blue circle is ʻOumuamua. Its shape is unresolved.* [ESO/K. Meech et al.](https://www.eso.org/public/images/eso1737b/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

## Explore the evidence

| Question | Evidence | What remains uncertain |
|---|---|---|
| How do we know it came from outside the Solar System? | Both incoming and outgoing barycentric orbits were strongly hyperbolic. [MPC 2017-V17](https://www.minorplanetcenter.net/mpec/K17/K17V17.html) | Which stellar system ejected it. |
| Did it look like a cigar? | Large brightness changes and complex rotation constrain possible shapes. [Fraser et al.](https://doi.org/10.1038/s41550-018-0398-z) | Shape, viewing geometry and surface scattering are entangled. |
| Why did the trajectory deviate from a gravity-only prediction? | A small additional acceleration improved the fit to measured positions. [Micheli et al.](https://doi.org/10.1038/s41586-018-0254-4) | The physical cause and composition of the body. [Spitzer limits](https://arxiv.org/abs/1811.08072) |

## When was it discovered?

On 19 October 2017 Robert Weryk identified a moving source in Pan-STARRS1 data. The [initial circular](https://www.minorplanetcenter.net/mpec/K17/K17UI1.html) includes positions from 18 October. The [later orbital solution](https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=1I&full-prec=true) includes Catalina data from 14 October. Searching earlier frames after a discovery extends the observed arc. [JPL account](https://www.jpl.nasa.gov/news/small-asteroid-or-comet-visits-from-beyond-the-solar-system/) · [Detailed chronology in Russian](docs/discovery.md)

**Names for archive searches** · 1I/2017 U1 · ʻOumuamua · Oumuamua · A/2017 U1 · C/2017 U1 (PANSTARRS).

## Reconstruct the passage

![Earth and Sun distance minima a month apart](figures/distance.svg)

[Projected orbit and distances](docs/orbit.md) · [617 computed epochs](data/orbital/distances.csv) · [JPL query parameters](data/orbital/README.md)

## From measurements to constraints

[Photometry, spin and Spitzer limits](docs/physical-properties.md) · [Two orbit models](docs/acceleration.md) · [Source workbook audit](data/astrometry/README.md)

![The residuals shrink with a radial acceleration term](figures/residuals.svg)

In the publisher’s workbook, 209 rows per fit have the acceptance flag set. The paper reports 207 positions. The diagnostic uses the workbook flags and retains the discrepancy. [Omitting each of 28 observatory codes in turn](data/astrometry/stations.csv) preserves the difference between the two sets of fixed residuals.

## Test the explanations

| Chapter | Key question |
|---|---|
| [Recoil, ice and radiation pressure](docs/hypotheses.md) | Can each model explain the dynamics without violating thermal limits or spin constraints? |
| [Origin and stellar encounters](docs/origins.md) | How do tidal breakup, planetary scattering and uncertain stellar velocities affect origin claims? |
| [Technosignatures](docs/technosignatures.md) | What did two radio searches actually exclude? |
| [1I, 2I/Borisov and 3I/ATLAS](docs/comparison.md) | Why did the most abundant gas in the observed coma of 3I change between epochs? |
| [Archival field guide](docs/archives.md) | Which HST programmes, Gemini images and JWST datasets should you start with? |

The detailed chapters are in Russian with English summaries, original papers and open data.

## Verify and contribute

[Data guide](data/README.md) · [Open research questions](research/open-questions.md) · [Contributing](CONTRIBUTING.md) · [Citing and reusing materials](CITATION.md)

Use Python 3.10+ to regenerate the figures, catalogue and website data offline. The checks verify the input hashes, local links, release metadata and numerical results.

```sh
python3 scripts/build.py
python3 scripts/check.py
```

[Media archive](docs/media.md) · [Image credits](img/CREDITS.md) · [Support the project](https://www.buymeacoffee.com/osintech)

## Offline experiments

Download and unzip the repository. Open the HTML files in `lab` directly in a browser. GitHub displays the source. The controls and detailed model cards are in Russian.

- [12 hypotheses](docs/matrix.md) · [Interactive matrix](lab/matrix.html)

- [Three flybys in 3D](lab/flyby.html) · [Coordinates](docs/flyby.md)

- [Rotating shapes and light curves](lab/spin.html) · [Assumptions](docs/spin.md)

- [Independent orbit fit and uncertainty experiment](docs/refit.md)

- [Ten Gemini frames, aperture photometry and radial profiles](docs/gmos.md)

- [Gaia DR2 encounter explorer](lab/galaxy.html) · [Backtracking assumptions](docs/backtrack.md)

- [Direct trajectory calculator](lab/mission.html) · [Project Lyra comparison](docs/mission.md)

[Read all 34 English chapters and hypothesis cards](docs/en/index.md) · [Access audit](research/access.csv)

[CC BY 4.0 · MIT](RIGHTS.md) · [CITATION.cff](CITATION.cff)
