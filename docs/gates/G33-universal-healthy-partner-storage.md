# G33 — Universal healthy partner storage

STATUS: VERIFIED LOCALLY

## Required player path

1. A healthy non-Egg partner occupies the only raising slot.
2. The player moves it into the Library.
3. Raising count becomes zero and no focused partner remains.
4. Habitat shows a fully stored collection rather than an incubation message.
5. Reconnect preserves storage and every partner clock remains unchanged.
6. The player returns the partner to raising.
7. Focus is restored and all timers continue from their exact preserved remaining durations.
8. A partner with active illness, injury, recovery, or mortality emergency is rejected with an
   actionable reason.

## Pass criteria

- every living Fresh-or-later healthy partner is eligible regardless of collection size;
- Eggs are ineligible;
- health `condition` and `recovering` are ineligible;
- injury `untreated` and `recovering` are ineligible;
- non-stable mortality states are ineligible;
- healed permanent wounds do not block storage;
- zero raising partners and no `active_partner` row are valid;
- resume restores focus when none exists;
- care, biological age, sleep phase, active training, digestion, sanitation, calls, events,
  evolution, health, injury, and mortality clocks do not advance in storage;
- schema 48→49 creates no automatic storage transition or focus change;
- caller-scoped projections expose eligibility without leaking private state;
- desktop, mobile, backend smoke, migration, and full repository verification pass.
