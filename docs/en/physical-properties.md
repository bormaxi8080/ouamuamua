# Light, colour and the ambiguity of shape

[English contents](index.md) · [Русский](../physical-properties.md)

![Artist’s impression of the elongated model](../../img/eso1737a.jpg)

*Artist’s impression by [ESO/M. Kornmesser](https://www.eso.org/public/images/eso1737a/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The grooves and colours are illustrative. Compare the unresolved [telescope image](../../img/eso1737b.jpg).*

## From magnitudes to flux

A telescope measures the integrated light of this unresolved source through a particular filter. Calibration against stars turns that signal into a magnitude. The magnitude scale runs backwards. A difference m₁ − m₂ gives F₂/F₁ = 10^((m₁ − m₂)/2.5). At Gemini the two r observations separated by 92 minutes differ in flux by a factor of 1.84 ± 0.06. This short sequence does not determine a unique period.

![Gemini and WHT photometry](../../figures/photometry.svg)

The panels start at different times. Keep passbands separate. A filter letter can represent different responses on different telescopes, and near-infrared J cannot simply be joined to the optical series. During a sequence of exposures the changing projected area can mimic a colour difference.

## Why both a cigar and a disc?

A uniform, elongated body seen from its equator can produce a large amplitude as it turns. A disc seen nearly edge-on can also become very faint. Surface scattering, albedo variations, phase angle, the orientation of the spin and non-principal-axis rotation change the mapping from amplitude to axis ratio. The mesh experiment lets you vary one of these assumptions at a time.

## Infrared limits

Spitzer did not detect the object at 4.5 μm. Its 3σ limit of 0.3 μJy translates to different equivalent diameters under different thermal models. Reflected visible light constrains albedo times area. Together the observations narrow the possibilities without resolving the body. Limits on CO and CO₂ constrain those species at that epoch, leaving other gases and earlier activity open.

### The revised CO limit

[Trilling et al.](https://arxiv.org/pdf/1811.08072#page=8) inferred roughly 9 × 10²² molecules/s for CO₂. Their original CO estimate was 9 × 10²¹. The [later conversion by Seligman et al.](https://arxiv.org/pdf/2107.06834#page=9) gives **about 9 × 10²³ molecules/s for CO**. A less efficient emitter requires more molecules for the same signal. The measured flux limit is unchanged.

At 2 au the inverse-square model gives 1.23 μm/s². A 100 m sphere of density 500 kg/m³ and a perfectly directed 500 m/s jet would require 1.39 × 10²⁵ CO molecules/s, or 15.4 times the revised benchmark. At 20 m the ratio is 0.123, though optical brightness also constrains size. A time-dependent coma model would need to update the flux conversion with speed. These 180 tests keep the benchmark fixed. The [interactive calculation](https://bormaxi8080.github.io/ouamuamua/#physics/gas) also tests steady aperture scaling. [Method](../../data/physics/README.md) · [All 180 trials](../../data/physics/recoil.csv).

## Sources and further reading

- [README.md](../../README.md)
- [bannister.csv](../../data/photometry/bannister.csv)
- [bibliography.md](../../research/bibliography.md)
- [eso.org · eso1737a](https://www.eso.org/public/images/eso1737a/)
- [creativecommons.org · 4.0](https://creativecommons.org/licenses/by/4.0/)
- [arxiv.org · 1711.06214](https://arxiv.org/pdf/1711.06214#page=5)
- [doi.org · 10.3847/2041-8213/aaa07c](https://doi.org/10.3847/2041-8213/aaa07c)
- [canfar.net · Interstellar](https://www.canfar.net/storage/list/ColOSSOS/Interstellar)
- [measurements.py](../../scripts/measurements.py)
- [doi.org · 10.1038/nature25020](https://doi.org/10.1038/nature25020)
- [doi.org · 10.1038/s41550-018-0398-z](https://doi.org/10.1038/s41550-018-0398-z)
- [doi.org · 10.1093/mnras/stz2380](https://doi.org/10.1093/mnras/stz2380)
- [doi.org · 10.3847/PSJ/acf617](https://doi.org/10.3847/PSJ/acf617)
- [doi.org · 10.1038/s41550-017-0361-4](https://doi.org/10.1038/s41550-017-0361-4)
- [doi.org · 10.3847/1538-3881/aae88f](https://doi.org/10.3847/1538-3881/aae88f)
- [arxiv.org · 1811.08072](https://arxiv.org/pdf/1811.08072#page=8)
- [From measured angles to an extra force](acceleration.md)
- [O01](../../research/bibliography.md#o01)
