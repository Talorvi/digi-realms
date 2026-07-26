# Shared technique catalogs

This directory stores approved reusable technique designs that can be learned once by a player and
used by multiple compatible creature species.

## Stable-key namespaces

- `technique.shared.<school>.<name>` — reusable player-library technique;
- `technique.<species>.<name>` — species-signature technique;
- `technique.encounter.<encounter>.<name>` — encounter-only technique.

The first approved catalog is [`shared-foundation-1.md`](shared-foundation-1.md).

## Authority and activation

The catalog is authoritative for shared technique identity, design statistics, targeting, and
compatibility intent. It is not loaded by the production combat runtime yet.

Before a catalog entry becomes playable it must receive:

1. a typed effect-DSL definition in a versioned combat ruleset;
2. explicit species compatibility profiles;
3. account unlock and partner-knowledge persistence support;
4. deterministic single-target and multi-target tests;
5. public Technique Journal copy that hides unreleased details.

Production numerical resolution remains authoritative in the active combat ruleset. Stable technique
keys must remain unchanged when a design entry is activated.
