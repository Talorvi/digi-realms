# ADR 0078 — Seeded world climate fields

## Status

Accepted.

## Context

The first regional weather system was deterministic by region and six-hour sequence, but each window
was selected as an independent weighted hash. It could be queried forward and backward, yet it did
not produce coherent fronts, seasons, shared world systems, or climate variables suitable for later
simulation and analysis.

A recursive Markov chain would create persistence, but calculating weather centuries in the future
would require replaying every preceding transition. A real numerical weather model would be too
expensive and too detailed for the game's stylized world.

## Decision

World weather is a deterministic random-access climate field.

For region `r`, signed six-hour sequence `t`, and seed `s`, the model evaluates a five-dimensional
climate vector:

```text
C(r, t, s) = regional bias
           + seasonal cycle
           + multi-year oscillation
           + shared global fields
           + travelling spatial fields
           + local microclimate fields
```

The vector contains:

- temperature;
- moisture;
- pressure;
- wind intensity;
- atmospheric instability.

### Deterministic noise

The model uses stable string hashing, xorshift-derived signed lattice values, and quintic
`smootherstep` interpolation. Global one-dimensional fields create planet-scale systems. Advected
three-dimensional value-noise octaves combine time and regional coordinates to create travelling
fronts. Region-specific low-amplitude fields add microclimate variation.

No mutable random generator is advanced. Every lattice value is addressed directly by seed, channel,
and coordinates, so any window can be calculated independently.

### Time model

- Weather epoch: `2000-01-01T00:00:00Z`.
- Window duration: six hours.
- Sequences are signed integers.
- Dates before the epoch produce negative sequences.
- The default world seed is versioned in the expedition domain.
- Simulation callers may supply another seed to generate an alternate complete world history.

### Weather classification

Each weather type is represented by a climate archetype. The selected weather minimizes a weighted
squared distance from the current climate vector, adjusted by:

- the region's weather prior;
- a smooth short-term regime field;
- a very small deterministic tie-break term.

This keeps classifications interpretable while allowing the same global front to appear differently
in a wet lowland, a mineral ravine, and an exposed high canopy.

### Simulation surface

The domain exposes random-access lookup by timestamp or sequence and a bounded multi-region range
simulation. Large simulations should be processed in chunks; the snapshot cap protects ordinary
server and test calls from accidental unbounded allocations.

## Consequences

- Past and future weather are exactly reproducible from seed, model version, region, and time.
- Long-range lookup does not require storing or replaying historical fronts.
- Regions share broad pressure systems but retain visibly different climates.
- Seasons and multi-year oscillations can influence later ecology, migration, resource abundance,
  and campaign events.
- Changing the default seed or model version changes unstored future weather and therefore requires
  an explicit ruleset release.
- Historical expedition snapshots remain authoritative even after a model update.
- The model is a stylized procedural climate, not a physically complete numerical weather forecast.
