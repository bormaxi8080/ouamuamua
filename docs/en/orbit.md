# Reconstructing the flyby

[English contents](index.md) · [Русский](../orbit.md)

The green track is the projected path of 1I. The dashed blue track follows Earth over the same interval. The Sun is at the origin. The two points in October refer to one epoch. A crossing in this projection can occur at different times or different heights above the ecliptic. Use all three coordinates at a common time to calculate a miss distance.

![Ecliptic projection of the orbits](../../figures/orbit.svg)

## An unbound path

For a two-body orbit eccentricity above one means a hyperbola. A planet can scatter a local comet onto an escape orbit, and instantaneous orbital elements change with the epoch and choice of origin. For 1I the Minor Planet Center found strongly hyperbolic motion on **both** incoming and outgoing branches relative to the Solar System barycentre. This supports interstellar arrival without identifying a parent star.

| JPL solution 16 | Value |
|---|---|
| Epoch | JD 2458080.5 TDB |
| Eccentricity | 1.201134 ± 0.000021 |
| Osculating perihelion | 0.255912 ± 0.000007 au |

An osculating conic is tangent to the instantaneous state. Propagating a perturbed orbit to the actual time of perihelion gives a slightly different minimum. The distance series uses the norm of the heliocentric position and the norm of the vector difference from Earth. Multiply au by 149,597,870.7 to get kilometres. A daily grid rounds an extremum to a nearby sample.

![Distances from Earth and Sun](../../figures/distance.svg)

## Sources and further reading

- [README.md](../../README.md)
- [Three dates for one discovery](discovery.md)
- [README.md](../../data/orbital/README.md)
- [horizons-1I.txt](../../data/orbital/horizons-1I.txt)
- [minorplanetcenter.net · K17V17.html](https://www.minorplanetcenter.net/mpec/K17/K17V17.html)
- [sbdb-1I.json](../../data/orbital/sbdb-1I.json)
- [distances.csv](../../data/orbital/distances.csv)
- [distances.py](../../scripts/distances.py)
- [orbit.py](../../scripts/orbit.py)
