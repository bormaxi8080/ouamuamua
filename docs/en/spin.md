# Rotating shapes and their light curves

[English contents](index.md) · [Русский](../spin.md)

Select Gemini r_G0303. Compare the normalised brightness at zero and 92 minutes with the observed factor 1.84 ± 0.06. Change the initial phase at fixed shape, then try another geometry. Multiple combinations can pass through the same two measurements.

| Mesh | Reference semi-axes | Assumptions |
|---|---|---|
| Prolate | 0.22 × 0.22 × 1 | Uniform albedo |
| Disc | 1 × 1 × 0.16 | Rounded rim |
| Irregular fragment | 0.67 × 0.51 × 0.93 | Harmonic relief |
| Aggregate | Six spheres of radius 0.28 | Occlusion sampled at facet centres |
| Thin sheet | 1 × 1 × 0.008 | Illustrative thickness |

## Orientation and light

The baseline approximates a torque-free symmetric top. For nutation angle β and precession period P the angles are φ = 2πt/P and ψ = φ (I⊥/I∥ − 1) cos β. Applied to asymmetric meshes this is an illustrative orientation history. The Lambertian contribution from an illuminated, visible facet is proportional to its area times the positive cosines of incidence and emission.

Each filter has its own time and brightness origin. For point i the relative flux is 10^((m₀ − mᵢ)/2.5). The bars treat the reference point as fixed. A joint fit should propagate its uncertainty to all the other points. No single trial curve establishes a shape.

## Sources and further reading

- [spin.html](../../lab/spin.html)
- [Light, colour and the ambiguity of shape](physical-properties.md)
- [spin.js](../../lab/spin.js)
- [bannister.csv](../../data/photometry/bannister.csv)
- [O13](../../research/bibliography.md#o13)
- [O15](../../research/bibliography.md#o15)

Euler mode integrates I₁ dω₁/dt = (I₂ − I₃)ω₂ω₃ + τ₁ and cyclic permutations with a unit quaternion and fourth-order Runge–Kutta steps of 15 seconds. Reference ellipsoid moments omit the common mass factor. The aggregate uses axes 0.65, 0.60, 0.70. Period sets initial rate magnitude. The torque slider acts on the first body axis in units of 10⁻⁴ inertia units per hour squared. A glint mixes in a phenomenological lobe of 17 times the positive reflection cosine to power 32.
