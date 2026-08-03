# Phase 36 — Battle Hub and replay history

## Goal

Turn the battle screen from a collection of isolated forms into a replay-first Battle Hub where the
player can find previous results, reopen the correct director, and understand why a result happened.

## Delivered scope

1. Practice, rich-combat, and team results are projected into one newest-first replay history.
2. Caller ownership resolves team victories correctly for either alpha or beta.
3. History can be filtered by replay format and searched by participant or encounter.
4. Every history card links to the matching immutable replay route.
5. The latest team result now exposes its directed replay beside the authoritative event log.
6. The 1v1 result panel adds evidence-based post-battle analysis.
7. Analysis compares damage, accuracy, final survival, barrier value, status control, and forced
   waits.
8. The largest measured factors become a plain-language “why you won or lost” explanation and one
   actionable loadout adjustment.

## Explanation contract

Post-battle analysis is deterministic and replay-derived. It does not call a generative model and it
does not invent hidden causes. Every displayed reason includes a numeric evidence string from the
immutable timeline.

## Explicit non-goals

- Server pagination or long-term archival beyond the current caller-scoped projections.
- Sharing replay links with players who cannot access the underlying private projection.
- Ranked ladders, matchmaking, or social replay feeds.
- Rewriting historical outcomes after balance changes.

## Verification path

- merged-history ordering and caller-side outcome unit tests;
- post-battle analysis unit tests for victory and defeat;
- web typecheck and unit tests;
- manual search, filter, route, empty-state, desktop, and mobile checks.
