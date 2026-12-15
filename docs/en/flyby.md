# Three passages through the Solar System

[English contents](index.md) · [Русский](../flyby.md)

Use the object selector to change the active encounter. The Sun-centred camera displays an ecliptic projection. Drag to rotate and use the scale control to compare a near-Earth pass with a more distant encounter. Follow the visitor or switch to a sky view from Earth. The discovery, Earth and Sun buttons are useful starting points.

## A shared clock for different years

Each visitor has its own 361-day sequence. Nine trajectories per encounter give the object and eight planets. Five-day planetary states are interpolated with position and velocity endpoints. Aligned curves compare offsets from each perihelion date. Planets belong to the active year only. Marker sizes are enlarged for clarity.

## Between daily samples

Take a cubic Hermite interpolant in each coordinate. For geocentric distance first subtract both Earth's position and velocity. Search for the minimum length of the vector within one day on either side of the lowest sample. The event table is rounded to the nearest minute in TDB. Precision of the printed time differs from orbit accuracy. These are geometric minima without photon travel delay. The viewer is an educational reconstruction and should not be used to point a telescope.

## Sources and further reading

- [flyby.html](../../lab/flyby.html)
- [requests.csv](../../data/flyby/requests.csv)
- [vectors.csv](../../data/flyby/vectors.csv)
- [ssd.jpl.nasa.gov · manual.html](https://ssd.jpl.nasa.gov/horizons/manual.html)
- [Three visitors, different instruments](comparison.md)
- [Reconstructing the flyby](orbit.md)
- [flyby.js](../../lab/flyby.js)
- [flyby.py](../../scripts/flyby.py)
- [events.csv](../../data/flyby/events.csv)
- [events.py](../../scripts/events.py)

The separate topocentric readout assumes a spherical Earth of radius 6378.137 km and UT1 approximately 69.184 seconds behind TDB. Longitude is positive east. Four iterations update light time using linearly interpolated daily positions. We add first-order aberration from orbital and rotational velocity transverse to the line of sight. The initial sample lacks a previous day. Precession, nutation, polar motion, atmospheric refraction and gravitational deflection are omitted.
