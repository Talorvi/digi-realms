# G61 — Field affinity and material-specific terrain support

## Gate

G61 passes when canonical species capabilities authoritatively grant field immunity or movement
affinity, terrain support obeys deterministic material limits, and replay preserves the complete
calculation evidence.

## Acceptance criteria

- player team snapshots contain sorted canonical affinity and anatomy capabilities;
- matching field immunity prevents all periodic field damage;
- immutable field events identify whether immunity was used and which capability matched;
- movement affinity replaces a hostile field penalty with the authored affinity multiplier;
- unmatched movement continues to use status resistance;
- repair and reinforcement apply material efficiency before the per-effect amount cap;
- reinforcement cannot exceed material maximum durability or armour;
- replay reconstructs new obstacle metadata and narrates material efficiency and capability immunity;
- old replay payloads remain readable with neutral defaults;
- module `0.69.0-field-affinity-material-support` builds and migrates on schema 49;
- local verification, migration smoke, and desktop/mobile Maincloud smoke pass.

## Evidence

- domain tests for capability immunity, movement affinity, repair efficiency, and reinforcement
  limits;
- canonical content lifecycle test for mineral support calculations;
- replay tests for material narration and capability immunity;
- full repository verification and server-private bundle check;
- byte-for-byte migration preservation;
- isolated Maincloud bounded-team PvE/PvP smoke.
