# Phase 25 — Typed recurring offline Care Mistakes

## Goal

Turn the first per-form Care Mistake counter into a server-authoritative care-history system that remains
active offline, distinguishes causes, supports bounded recurrence, integrates Prepare for sleep, and feeds
later evolution decisions without making environment state a care-mistake source.

## Delivered scope

1. Versioned care-call repeat policy and mistake-kind content.
2. Dynamic stage/species Condition Heart profiles.
3. Typed V-Pet counters, streaks, stable-care timing, and recovery tracking.
4. Immutable `partner_care_mistake_event` ledger.
5. Offline scheduled expiry and recurrence for Hunger and Exhaustion.
6. Daily Prepare-for-sleep call integrated with the Phase-24 routine.
7. Action-key constrained Exhaustion resolution.
8. Public caller-scoped projections and Habitat history UI.
9. Evolution metrics for typed mistakes and recovered care patterns.
10. Schema-44-to-46 no-data-loss migration smoke.

## Explicit non-goals

- Push, email, or native notifications.
- Environment-generated Care Mistakes.
- Recovering Condition Hearts within the same form.
- Erasing historical mistakes after a successful response.
- Waste, illness, injury, or battle failure being reclassified as Care Mistakes.

## Verification path

- domain and content tests;
- full workspace typecheck, lint, formatting, architecture checks, and builds;
- desktop/mobile cross-stack regression;
- offline browser-close expiry and recurrence test;
- Prepare-for-sleep early-rest test;
- schema 44 to 46 migration smoke with preserved partner and V-Pet state.
