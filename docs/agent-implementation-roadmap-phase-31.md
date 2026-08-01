# Phase 31 — Technique presentation catalog and persistent combat affordances

## Goal

Replace name-only battle-effect inference with an explicit client presentation catalog and keep
important defensive and status information visible on the creatures throughout an immutable replay.

## Delivered scope

1. An explicit presentation profile for all 34 client-public shared techniques.
2. Presentation metadata for school, coarse archetype, motion, trajectory, impact family, barrier
   family, duration class, screen shake, and preferred camera cue.
3. A privacy-safe semantic resolver for persisted private, restricted, and future technique keys so
   replay presentation does not pre-disclose hidden stable identifiers.
4. Battle Director integration that consumes presentation profiles without moving combat authority
   into the browser.
5. Persistent barrier-family reconstruction from authoritative `barrier_changed` sources.
6. Distinct neutral, mineral, current, resonance, bloom, thermal, and veil barriers.
7. A visible barrier-break moment when persisted damage consumes the final barrier point.
8. Persistent on-creature status effects with a strict two-effect visual limit and deterministic
   priority selection.
9. Motion-specific presentation for slashes, bites, charges, pounces, beams, slams, clouds, fields,
   and counters.
10. Presentation-level screen shake that is disabled by reduced-motion mode.

## Explicit non-goals

- Adding or changing technique power, accuracy, costs, targets, statuses, or battle outcomes.
- Persisting presentation metadata in SpaceTimeDB.
- Shipping final audio, music, haptics, or species-specific battle animation strips.
- Team-battle formation choreography.
- Using the untracked technique icon work as a runtime dependency.

## Verification path

- complete public-catalog-size and representative-profile tests;
- private-key semantic resolver and future fallback presentation tests;
- deterministic status-priority tests;
- Battle Director barrier persistence and break tests;
- web typecheck, unit tests, and production build;
- isolated Maincloud rich-combat replay smoke on desktop and mobile through a development-only
  ready-Cinderlyn fixture that invokes the real transition function;
- full repository verification.
