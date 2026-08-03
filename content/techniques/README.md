# Shared technique catalogs

This directory stores approved reusable technique designs that can be learned once by a player and
used by multiple compatible creature species.

## Stable-key namespaces

- `technique.shared.<school>.<name>` — reusable player-library technique;
- `technique.<species>.<name>` — species-signature technique;
- `technique.encounter.<encounter>.<name>` — encounter-only technique.

The first approved catalog is [`shared-foundation-1.md`](shared-foundation-1.md).

Approved species compatibility matrices:

- [`pulseglass-capabilities-1.json`](pulseglass-capabilities-1.json) — active Pulseglass combat roster;
- [`underbloom-capabilities-1.json`](underbloom-capabilities-1.json) — all 26 battle-ready Underbloom Covenant forms, prepared for a future runtime slice.

## Authority and activation

The catalog is authoritative for shared technique identity, design statistics, targeting, and
compatibility intent. Activated entries are compiled into versioned production combat slices.

Compatibility is global. It is based on anatomy, affinity, and explicit forbidden traits. Evolution
stage and egg family never act as ordinary technique gates. A route may grant a Legacy technique,
but the resulting technique still uses the same reusable capability rules.

Before a catalog entry becomes playable it must receive:

1. a typed effect-DSL definition in a versioned combat ruleset;
2. explicit species compatibility profiles;
3. account unlock and partner-knowledge persistence support;
4. deterministic single-target and multi-target tests;
5. public Technique Journal copy that hides unreleased details.

Production numerical resolution remains authoritative in the active combat ruleset. Stable technique
keys must remain unchanged when a design entry is activated.

Authored accuracy uses the visible bands 80%, 85%, 90%, 95%, and 100%. Secondary status chance is a
separate roll in rich and team combat.
