# ADR 0028 — First convergent Ultimate and route-history inheritance

## Status

Accepted.

## Decision

Bastiora is the first implemented Ultimate species and is reached through three launch routes:

- Rampartusk → Bastiora;
- Veilwing → Bastiora;
- Skyribbon → Bastiora.

All three routes share one Bastiora species identity, one common combat profile, and one common
Ultimate requirement doctrine: mature Champion development, extensive practice, Perimeter
Coordination, settlement-route fieldwork, route-defining technique use, bond, and persistent health.

Route history is preserved through optional `routeTechniqueInheritance` data on the target combatant
profile. Evolution initializes Bastiora with its two common techniques and exactly one route-linked
technique:

- Guardian Bulwark from Rampartusk;
- Silent Perimeter from Veilwing;
- Tailwind Corridor from Skyribbon.

The operator is content-driven and reusable. The combat engine does not branch on Bastiora or on a
specific source species.

## Consequences

- several Champion forms can converge on one permanent species without erasing their history;
- Bastiora remains one Journal species while individual loadouts expose the route package;
- immutable evolution decisions preserve the source Champion and its metric snapshot;
- future convergent forms may reuse route-linked techniques without species-specific classes;
- visual, passive, memory, and Habitat route inheritance remain future extensions of the same
  content-level pattern;
- no retrospective package is assigned to historical data during schema migration.
