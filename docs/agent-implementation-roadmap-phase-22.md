# Digital Realms — Phase 22 automatic evolution windows

## Objective

Replace player-confirmed evolution with one authoritative, scheduled evolution window per form and
carry the model through every launch-ready Pulseglass stage from Fresh to Mega.

Phase 22 owns the shared clock, scheduling, immutable result, pause/resume, care, battle-record, and
higher-stage resolution foundations. It does not activate canonical routes that are still marked
`future`.

## Gates

Phase 22 is implemented through:

- [G23 — Automatic evolution cycle](gates/G23-automatic-evolution-cycle.md);
- [G24 — V-Pet form care](gates/G24-vpet-form-care.md);
- [G25 — Partner battle record](gates/G25-partner-battle-record.md);
- [G26 — Automatic Champion-to-Ultimate evolution](gates/G26-automatic-champion-ultimate-evolution.md);
- [G27 — Automatic Ultimate-to-Mega evolution](gates/G27-automatic-ultimate-mega-evolution.md).

## Dependency graph

```text
DR-2300 automatic evolution contracts and scheduler foundation
├── DR-2310 versioned growth-window content
├── DR-2320 pure evolution-clock domain model
├── DR-2330 schema-39 clock, schedule, and immutable result tables
├── DR-2340 transactional automatic Fresh and In-Training transitions
├── DR-2350 resting pause/resume and migration grace
├── DR-2360 automatic-growth Habitat UX
├── DR-2370 automatic Pollen-to-Rookie and Rookie-to-Champion coverage
├── DR-2380 schema-40 per-form Condition, Care Mistakes, and Effort
├── DR-2390 schema-41 shared partner battle record and chance bands
├── DR-2400 schema-42 automatic Champion-to-Ultimate resolution
└── DR-2410 schema-43 automatic launch Ultimate-to-Mega resolution
```

## Implemented slices

### G23 — automatic Fresh, In-Training, and Rookie progression

- Blinkseed becomes Pollen through a private scheduled row without a connected client.
- Pollen resolves one authoritative Rookie route with a guaranteed result.
- Rookie forms resolve the complete launch Champion route matrix with explicit fallback handling.
- The same `pet_id` and planned transition timestamp continue through form history.
- Duplicate, forged, early, or stale schedules cannot duplicate a transition.
- Resting pauses the clock and returning to raising restores the exact remaining duration.
- Automatic forms do not expose a client evolution button.

### G24 — per-form V-Pet care evidence

- Every form owns four Condition Hearts, Care Mistakes, completed-training progress, and up to four
  Effort Hearts.
- Ignored mistake-capable care calls reduce Condition for the current form only.
- Training progress is shared by the minigame and compatibility reducer.
- Form transition resets current-form care counters while preserving immutable evidence.
- Offline care-call deadlines and library pause/resume use the authoritative scheduler.

### G25 — shared partner battle record

- Practice, rich one-versus-one, team PvE, and team PvP battles write one result per partner.
- Current-form battle counters reset on evolution; lifetime wins, losses, draws, battles, and ratio
  persist.
- Higher-stage evaluation uses insufficient, blocked, 40%, 70%, and guaranteed bands.
- Existing immutable battle tables are migration sources and cannot duplicate records.

### G26 — automatic Champion-to-Ultimate resolution

- Rampartusk, Veilwing, and Skyribbon evaluate Bastiora.
- Gravemaw, Kilnkin, and Tidecoil evaluate Kernox.
- Patchmire evaluates Hearthloom.
- Each Champion receives one terminal automatic attempt after 115,200 active form seconds.
- The resolver evaluates route mastery, health, at least fifteen current-form battles, lifetime win
  ratio, and at most one server-owned probability roll.
- Success enters Ultimate and resets current-form counters; failure permanently closes natural
  evolution for that form.
- Schema-41 Champions receive a grace-protected schema-42 clock instead of an immediate result.

### G27 — automatic launch Ultimate-to-Mega resolution

- Bastiora evaluates Auralith Sovereign.
- Kernox evaluates Kinetarch.
- Each included Ultimate receives one terminal automatic attempt after 144,000 active form seconds.
- The same route, battle-band, immutable result, migration-grace, and no-reroll rules from G26 apply.
- Auralith Sovereign and Kinetarch receive playable progression, loadout, strategy, shared-technique,
  Journal, care, event, and deterministic combat state.
- Hearthloom does not receive a Mega clock because `route.hearthloom.havenwake` remains `future`.

## Persistence and public contract

The authoritative model uses:

- `partner_evolution_clock` for mutable current-form timing state;
- `partner_evolution_schedule` for private one-shot scheduled execution;
- `partner_evolution_window_result` for immutable success or failure evidence;
- `partner_evolution_decision` and form history for immutable selected-route evidence;
- `partner_vpet_state`, care calls, training evidence, and partner battle records for current-form
  requirements.

The browser sends care, training, battle, library, and habitat intent. It does not choose the final
automatic route or trigger an automatic transition. Covered automatic forms reject the compatibility
`evolve_partner` reducer with `evolution.automatic_only`.

## Verification commands

```bash
corepack pnpm verify
corepack pnpm smoke:automatic-evolution
corepack pnpm smoke:automatic-evolution:pause
corepack pnpm smoke:vpet-form-care
corepack pnpm smoke:partner-battle-record
corepack pnpm smoke:migration:automatic-ultimate-evolution
corepack pnpm smoke:shared-fast:g27
corepack pnpm smoke:migration:automatic-mega-evolution
corepack pnpm smoke:web:spacetime
```

## Closure status

- G23 is complete for automatic Fresh, In-Training, and Rookie windows.
- G24 is complete for authoritative per-form Condition, Care Mistakes, and Effort.
- G25 is complete for the shared battle record and higher-stage chance bands.
- G26 is complete on schema 42 for every launch Champion-to-Ultimate route.
- G27 is complete on schema 43 for Bastiora-to-Auralith Sovereign and Kernox-to-Kinetarch.
- Schema 41-to-43 and schema 42-to-43 migrations preserve existing partners and activate one
  grace-protected unresolved higher-stage clock.
- The repository verification suite, focused G27 desktop/mobile matrix, terminal failure scenario,
  full local cross-stack smoke, and migration smokes are green.
- Permanent Maincloud staging `digital-realms-staging-talorvi` runs module
  `0.43.0-automatic-mega-evolution`, schema 43, after a non-destructive schema-38-to-43 rollout.
- The production Vercel deployment connects through the committed schema-43 bindings and passed the
  live reducer diagnostic.
- Phase 22 is closed for every currently released Pulseglass automatic-evolution route.

## Deferred follow-up outside Phase 22

These are separate cleanup or content-release tasks, not missing G23–G27 acceptance criteria:

- remove the legacy `evolve_partner` compatibility reducer, client adapter, and generated binding
  after no supported non-automatic form depends on it;
- replace target-bearing legacy readiness projections with target-neutral public progress contracts;
- activate Hearthloom-to-Havenwake only after the canonical route changes from `future` and receives
  its own accepted content and implementation gate.
