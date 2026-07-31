# G30 — First recurring offline Care Mistakes

## Gate statement

Digital Realms passes G30 when a raised partner can create typed, bounded Care Mistakes from ignored
Hunger, Exhaustion, and Prepare-for-sleep calls while the player is offline, without treating environment
state as a Care Mistake and without losing schema-44 player data.

## Acceptance criteria

- [x] Calls expire through SpaceTimeDB scheduled reducers without a connected client.
- [x] Hunger and Exhaustion repeat while their need remains unresolved.
- [x] Recurrence is capped at three mistakes per active window.
- [x] Daily rest pauses Hunger and Exhaustion deadlines.
- [x] Prepare for sleep opens only in the final two active hours and expires at rest start.
- [x] Early Prepare for sleep resolves the call and creates no mistake.
- [x] Environment state cannot directly create a Care Mistake.
- [x] Every mistake has an immutable typed event.
- [x] Condition Hearts are content-driven and reset on evolution.
- [x] Habitat displays cause counts, streaks, stable care, recovery, and recent events.
- [x] Evolution evaluation receives typed care and recovery metrics.
- [x] Desktop and mobile regression suites pass.
- [x] Schema 44 migrates to schema 46 without deleting partner state or inventing retroactive mistakes.

## Verification commands

```bash
corepack pnpm verify
corepack pnpm smoke:web:spacetime
corepack pnpm smoke:migration:care-mistakes
```
