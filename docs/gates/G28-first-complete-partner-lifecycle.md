# G28 — First complete partner lifecycle

## Gate statement

Digital Realms can authoritatively age a partner, warn the owner about a critical state, preserve an
active rescue across reconnect, finalize an unrescued death without deleting history, and create a
bounded Legacy Egg.

## Acceptance criteria

- biological age uses elapsed server time and the saved terrarium milli-rate without cumulative rounding
  loss;
- library rest and critical state stop biological aging;
- production life stages and mortality thresholds come from versioned server-only content;
- natural age and untreated serious illness have private scheduled rows;
- care mistakes and condition episodes are idempotently integrated;
- every trigger enters `critical_pending_notice` rather than causing immediate death;
- acknowledgement opens one 120-second rescue window requiring 100 server-confirmed points;
- rescue input is rate-limited, command-idempotent, reconnect-safe, and immutable in the audit;
- successful rescue returns the partner to stable life and prevents the same accumulated evidence from
  immediately retriggering;
- expired pending-notice and rescue deadlines finalize `deceased` exactly once;
- deceased partners cannot train, battle, evolve, change terrarium controls, or use raising/library slots;
- form history, battles, Journal, bond, techniques, progression, and terrarium history remain present;
- the Memorial identifies the final form, age, cause, rescue count, and legacy result;
- an eligible final-form life creates one new Legacy Egg with bounded bond/XP inheritance;
- practice battles remain non-lethal;
- schema 43 migrates without a critical state, death, or Legacy Egg;
- desktop and mobile prove rescue, reconnect, death, Memorial, Legacy Egg, and capacity release;
- SQL audit confirms schema 44, immutable rescue/death events, rescue input, and legacy linkage.

## Evidence

- `packages/domain/src/lifecycle/mortality.test.ts` — seven deterministic domain tests.
- `apps/web/e2e-cross-stack/partner-mortality.spec.ts` — rescue/reconnect and death/legacy flows.
- `tools/spacetime/smoke-partner-mortality-migration.sh` — schema 43→44 preservation and grace.
- `tools/spacetime/smoke-shared-fast-g28.sh` — isolated Maincloud desktop/mobile and SQL audit.

## Verified result

- schema 44 and module `0.44.0-partner-mortality` build successfully;
- migration preserved the existing partner as `young`, `stable`, and `active`, created a future natural
  age schedule, and produced no critical/death/legacy record;
- isolated Maincloud ran four successful E2E cases: rescued desktop, deceased desktop, rescued mobile,
  and deceased mobile;
- SQL confirmed two stable rescued partners, two deceased partners, two `partner_rescued` events, two
  `partner_died` events, two eligible Remembered Pulse Legacy Eggs, and persisted rescue inputs;
- permanent staging migrated from schema 43 to schema 44 with `--delete-data=never`, preserving 17
  players, 15 active partners, and 26 form-history rows;
- the public Vercel deployment for commit `21a57b1` observed schema 44 and completed an explicit live
  reducer ping;
- G28 is complete.

