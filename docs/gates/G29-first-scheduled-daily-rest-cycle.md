# G29 — First scheduled daily rest cycle

## Gate statement

Digital Realms can derive one fixed daily active/rest cycle from a player's timezone and chosen wake
time, preserve it across reconnect, pause ordinary care obligations during rest, and continue evolution
and biological aging.

## Acceptance criteria

- production content fixes the cycle at 16 active hours and 8 rest hours;
- a player chooses only the local wake time;
- routine calculations support midnight, multi-day offline intervals, and both DST transitions;
- care produces the same result whether reconciled frequently or after one long interval;
- scheduled rest freezes satiety, hygiene, and mood while recovering energy;
- hunger/strength calls and timed-choice deadlines cannot expire during rest;
- biological age and automatic evolution are not paused by daily rest;
- library rest remains a full independent freeze;
- early rest is limited to the final two active hours and retains the normal wake boundary;
- no manual wake is available during scheduled or early rest;
- sleeping partners cannot train, battle, clean, feed, or interact with terrarium controls;
- automatic rest transitions do not inflate care evidence;
- routine changes are idempotent, cooldown-limited, and activate at the next wake;
- schema 45 exposes only caller-scoped routine and partner-rest projections;
- desktop and mobile prove early rest, reconnect persistence, and pending routine changes.

## Evidence

- `packages/domain/src/lifecycle/daily-rhythm.test.ts`;
- `apps/web/e2e-cross-stack/daily-rhythm.spec.ts`;
- schema 45 `player_daily_routine`, `partner_rest_state`, `partner_rest_event`, and
  `partner_rest_schedule`;
- `my_daily_routine` and `my_partner_rest_states` caller-scoped views.
