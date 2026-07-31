# ADR 0042 — Player-aligned daily rhythm

## Status

Accepted — 2026-07-31.

## Context

The first care slice exposed manual sleep and wake commands. Sleep used a second set of ambient rates,
but it had no player-timezone schedule and could still create overnight hunger calls. Digital Realms is
a long-running web game without guaranteed push notifications, so care must not depend on pressing a
button at one exact minute.

## Decision

- Every player owns one timezone-aware daily routine shared by all raised partners.
- The production cycle is fixed at sixteen active hours and eight rest hours.
- The player chooses the local wake-up minute; the server derives the rest start.
- Routine changes become effective at the next wake boundary and are limited to one per 24 hours.
- Scheduled rest freezes satiety, hygiene, mood, hunger/exhaustion calls, and timed-choice deadlines.
- A Prepare-for-sleep call opens during the final two active hours. Its deadline is the rest boundary,
  so it is resolved by early preparation or expires exactly as scheduled rest begins.
- Energy recovers during rest.
- Biological age, health recovery, fatal untreated-condition deadlines, and evolution continue.
- A partner may enter early rest during the final two active hours, but still wakes at the scheduled
  boundary.
- Manual wake is not supported. The scheduled wake is authoritative.
- Automatic rest transitions do not create ordinary sleep/wake care evidence.
- Library rest remains a separate full freeze that also pauses evolution, biological age, and health.
- The scheduler is an optimization. Every command and reconnect deterministically reconstructs the
  correct state from elapsed server time, IANA timezone rules, and immutable routine revisions.

## Consequences

- Overnight hunger and exhaustion do not create hidden care mistakes, but ignoring the explicit
  Prepare-for-sleep call can create one sleep-preparation mistake.
- Sleep remains meaningfully different from library storage and critical-state freezing.
- Partners may evolve while asleep and wake in their new form.
- DST and multi-day offline periods require segmented elapsed-time calculations rather than one saved
  boolean.
- All interactive reducers must use the same authoritative rest guard.
