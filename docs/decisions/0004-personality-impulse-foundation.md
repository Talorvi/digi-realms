# ADR 0004 — Personality impulse foundation

## Status

Accepted on 2026-07-22 for DR-0332.

## Context

The canonical personality model uses continuous axes and bounded impulses. It also requires
diminishing impact from repeated identical actions, slower change in established forms, and derived
player-facing labels rather than an immutable personality assigned at hatch.

The current playable loop has only one action whose personality meaning is explicit in canonical
documentation: repeated safe training increases discipline and patience. Exploration, play,
protecting allies, care calls, overtraining, battles, and expeditions do not exist yet and therefore
must not be simulated from unrelated care buttons.

## Decision

The foundation ruleset uses eight signed integer axes from `-1000` to `1000`:

- courage;
- discipline;
- curiosity;
- sociability;
- patience;
- aggression;
- playfulness;
- resilience.

Every new partner starts at zero on every axis. Personality state belongs to the persistent partner
identity and is not reset by evolution.

For the foundation release, only `training.pulse_focus` emits a personality impulse:

- discipline `+120`;
- patience `+100`.

Consecutive identical successful care actions use the following basis-point multipliers:

```text
1000, 750, 500, 250, 100
```

The last multiplier remains the floor for any longer uninterrupted sequence. Any different
successful care action resets the sequence. Failed commands and idempotent retries create no event.

A named tendency becomes stable when the absolute value of its source axis reaches `200`. Positive
axes map to the canonical labels Brave, Disciplined, Curious, Protective, Calm, Fierce, Playful, and
Adaptable. Negative courage maps to Cautious and negative sociability maps to Independent. Other
negative axes remain unnamed until later content defines a supported interpretation.

Blinkseed keeps named labels hidden even when internal evidence exists. Pollen and later forms may
show the strongest stable primary and secondary tendencies, but never route scores or hidden
evolution thresholds.

## Consequences

- Personality development is deterministic, bounded, auditable, and data-driven.
- Repeating Pulse Focus forever cannot produce full-strength impulses.
- Signal Chase remains personality-neutral until exploration or play semantics are implemented.
- Raw axes and immutable events remain server-private.
- The browser receives only a caller-scoped summary with safe derived labels and the latest impulse.
- Cinderlyn/Mirebit route interpretation remains deferred to DR-0340 through DR-0342.

