# Reaching a receding target

[English contents](index.md) · [Русский](../mission.md)

Matching the speed of a departing object leaves the existing separation unchanged. A flyby requires the two paths to intersect at the same time. Rendezvous also requires matching velocities. In this experiment each pair of dates defines two zero-revolution heliocentric Lambert arcs.

| Departure | Encounter | Arc | Earth excess km/s | Flyby km/s | Radius au |
|---|---|---|---:|---:|---:|
| 2027-12-27 | 2054-01-09 | Short | 84.14 | 10.87 | 208.2 |
| 2027-12-27 | 2054-01-09 | Long | 56.84 | 10.94 | 208.2 |
| 2029-06-19 | 2074-06-23 | Short | 30.09 | 7.15 | 322.6 |

## The grid

The third case minimises Earth-relative excess speed within this grid after rejecting solar crossings. C₃ = v∞². Specific kinetic energy at infinity would use half this value. Total mission Δv depends on the parking orbit, staging and manoeuvres. Of 8,938 mathematical solutions, 209 intersect the Sun. Independent forward propagation of 24 test arcs closes to within 2 km. This validates the endpoint calculation under two-body assumptions.

## Beyond direct transfers

A planetary encounter rotates the velocity in the planet frame. A prograde impulse near periapsis gains specific energy vΔv + Δv²/2. Solar heating, shielding and finite burn duration constrain this ideal Oberth gain. A Lyra study using Venus, Earth and a powered Jupiter flyby from a 2028 start gives about 26 years of travel and an encounter near 18 km/s. Its total Δv of about 15.8 km/s is a different quantity from the table's Earth excess.

A nuclear thermal scenario starting in 2031 via Jupiter considers journeys of up to 14 years with specified stage performance. Radiation sails require continuous integration of attitude-dependent thrust as sunlight weakens. A useful comparison also includes payload, braking, observing time and thermal survival. ESA's Comet Interceptor illustrates the alternative of preparing for a suitable future discovery. The Lyra studies remain concepts.

## Sources and further reading

- [mission.html](../../lab/mission.html)
- [transfers.csv](../../data/mission/transfers.csv)
- [endpoints.csv](../../data/mission/endpoints.csv)
- [requests.csv](../../data/mission/requests.csv)
- [mission.py](../../scripts/mission.py)
- [ssd.jpl.nasa.gov · manual.html](https://ssd.jpl.nasa.gov/horizons/manual.html)
- [doi.org · 10.1007/s10569-014-9587-y](https://doi.org/10.1007/s10569-014-9587-y)
- [validate_mission.py](../../analysis/validate_mission.py)
- [C23](../../research/bibliography.md#c23)
- [C20](../../research/bibliography.md#c20)
- [arxiv.org · 2201.04240](https://arxiv.org/abs/2201.04240)
- [arxiv.org · 2008.05435](https://arxiv.org/abs/2008.05435)
- [arxiv.org · 1711.03155](https://arxiv.org/abs/1711.03155)
- [arxiv.org · 2205.04693](https://arxiv.org/abs/2205.04693)
- [esa.int · comet-interceptor-factsheet](https://www.esa.int/articles/about-us/directorates/science/comet-interceptor/comet-interceptor-factsheet)

## Two arcs with a powered Jupiter flyby

The [solver](../../scripts/assist.py) combines 41 departure epochs, six Jupiter dates, four durations and two branches per leg. For a common periapsis at 1.2–100 equatorial radii, the required deflection is the sum of two half-angles asin(1/(1 + rₚv∞²/GM)). The tangential impulse changes the speed at periapsis. We adopt 71,492 km and GM = 126,686,534 km³/s². Of 3,936 pairs, [1,986 pass the geometry filters](../../data/mission/assists.csv). Ranking by the sum of Earth excess and Jupiter impulse is heuristic. The first row requires 11.51 and 7.30 km/s respectively. For the first 100 cases the calculator displays an ideal retained mass fraction exp(−Δv/vₑ), a central straight-line observing time and a uniform blackbody equilibrium temperature at minimum solar distance. Thrust duration, staging and radiation exposure require further work.
