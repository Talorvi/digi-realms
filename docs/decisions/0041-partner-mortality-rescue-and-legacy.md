# ADR 0041 — Partner mortality, rescue, Memorial, and Legacy Egg

## Status

Accepted for Phase 23 and schema 44.

## Context

Digital Realms already owns authoritative care mistakes, persistent health, personal terrarium comfort,
biological-age rate, library freeze, form history, scheduled evolution, and immutable partner history.
It did not yet consume biological age or provide a terminal lifecycle. A mortality system must make
long-term care meaningful without deleting history, surprising existing players during migration, or
allowing the browser to decide whether a partner survives.

The implementation takes structural inspiration from Digital Monster X: repeated care failure,
illness, injury, untreated sickness, late-life vulnerability, a short active rescue, and a benefit for
the next generation. Exact balance values and web-friendly offline semantics remain Digital Realms
rules rather than a direct copy.

## Decision

Every living partner owns a server-authoritative lifecycle aggregate with:

- accumulated biological age and exact milli-rate remainder;
- `young`, `mature`, `senior`, and `frail` life stages;
- per-life care, condition, and injury counters plus post-rescue baselines;
- `stable`, `critical_pending_notice`, `critical`, and `deceased` mortality states;
- immutable lifecycle events and idempotent scheduled deadlines.

Production thresholds are versioned in `content/lifecycle/pulseglass-foundation-1.json`:

- mature at 2 biological days, senior at 7 days, frail at 12 days, and natural critical state at 14 days;
- 20 care mistakes, five additional mistakes after entering frail, 20 condition episodes, or 20 injury
  episodes can trigger a critical state;
- an untreated moderate or severe condition triggers after six hours;
- the pending notice has an absolute 24-hour limit;
- acknowledging the notice opens a 120-second rescue requiring 100 stabilization points;
- a successful rescue grants a 48-hour natural-life extension and resets trigger baselines without
  erasing history.

Biological age is accumulated whenever authoritative state is reconciled. The current terrarium
`biologicalAgeRateMilli` is used as the rate for the elapsed wall-time segment. Resting in the library,
being critical, and being deceased use a zero rate. Changing terrarium conditions first settles the old
segment and then schedules the remaining lifetime using the new rate.

No mortality trigger immediately deletes or kills a partner. It creates `critical_pending_notice`,
freezes other activity, and records a deadline. The active rescue window begins only after the owner
acknowledges the alert, while the absolute pending-notice deadline prevents indefinite suspension.

Rescue input is server-authoritative, idempotent by command ID, rate-limited, and audited. The web client
may batch up to 20 local taps but cannot submit a final survival result.

When the deadline expires, the partner becomes `deceased`:

- care, health, training, evolution, and mortality schedules are closed;
- the open form history is closed;
- the partner leaves raising and library capacity;
- another living partner becomes focused when available;
- no partner data, battles, techniques, Journal research, bond history, or terrarium history is deleted;
- the partner remains visible in the Memorial.

A partner whose final form lasted at least 48 hours leaves one Legacy Egg. The new egg records the source
partner and generation and grants only a small starting bond and XP bonus. It does not copy species,
stats, loadout, techniques, or identity. Revival is not part of Phase 23.

Practice battles remain unable to create persistent injury. Injury counters are ready for later
high-risk training, expedition, and battle content, but no ordinary current battle becomes lethal.

## Migration

Schema 43 partners are backfilled on their first authoritative connection. Existing active elapsed time
may contribute to biological age but is capped one full day below natural death. Existing care mistakes
become the baseline rather than retroactive fatal evidence. Condition and injury episode counters begin
at zero. Migration cannot create a critical state, death event, or Legacy Egg in the same transaction.

## Consequences

- long-term habitat quality now changes actual biological aging;
- final death is meaningful but preserves the full partner history;
- offline players receive a bounded pending-notice period before the active rescue begins;
- server schedules can resolve death while disconnected after the notice or rescue deadline;
- later content can add injuries and serious diseases without changing the lifecycle architecture;
- balance updates require a new lifecycle ruleset version rather than hidden code constants.

