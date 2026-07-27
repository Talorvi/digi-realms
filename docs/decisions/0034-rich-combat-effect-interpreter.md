# ADR 0034 — Rich combat effect interpreter beside V1

## Status

Accepted

## Context

The existing combat resolver is deterministic and already owns persisted practice-battle history. The
next shared-technique slice needs chance-based statuses, periodic effects, generic modifiers,
conditional effects, cleanse, healing, and contact reactions. Adding those semantics directly to V1
would risk changing historical random-roll consumption and replay output.

## Decision

Create a separate pure V2 rich-effect interpreter and versioned server-only status catalog. V2 uses
stable effect paths, explicit random-roll events, deterministic status ordering, and configured limits
for effect depth, reaction depth, triggered effects, statuses, and modifiers.

V1 remains the source of truth for existing practice battles until V2 persistence, migration, replay,
and UI gates pass. Approved V2 techniques keep their stable catalog keys but remain unavailable to the
live resolver until explicitly released.

## Consequences

- historical V1 results and replays remain reproducible;
- V2 can be tested and migrated independently;
- application adapters must translate canonical content into domain definitions explicitly;
- duplicate resolver paths exist temporarily;
- team and area targeting remain deferred to the next phase.
