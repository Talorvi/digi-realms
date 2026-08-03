# G41 — Battle Hub and replay history

STATUS: VERIFIED LOCALLY

## Required player path

1. The player opens Battle Hub.
2. The hub shows available practice, rich, and team replays in one chronology.
3. The player filters or searches the history.
4. Selecting a card opens the correct immutable replay director.
5. Completing a 1v1 replay reveals an evidence-backed result explanation.
6. The explanation states the decisive measured areas and recommends one next adjustment.

## Pass criteria

- chronology is newest first across all replay formats;
- beta-owned team battles resolve from the caller's perspective;
- cards preserve stable battle IDs and route parameters;
- empty search results remain readable;
- explanations use replay metrics rather than outcome-only boilerplate;
- victory, defeat, and draw remain distinct;
- web typecheck and unit tests pass.

## Data boundary

G41 reads existing caller-scoped projections. It does not add a schema migration, server-side replay
index, or public replay access.
