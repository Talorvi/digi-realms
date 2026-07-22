# Digital Realms — Phase 2 Growth and Evolution Roadmap

## Purpose

Phase 2 begins after G2 and extends the first partner loop into the first deterministic growth path:

```text
Blinkseed care
→ elapsed-time maturity
→ server-side evolution evaluation
→ Pollen
→ relationship and care evidence
→ deterministic Rookie route readiness
```

This phase establishes reusable evolution infrastructure without implementing Champion, combat,
expedition, economy, social, sickness, death, or revival systems.

## Gate

The phase ends at **G3 — First Deterministic Growth Path**.

G3 passes only when a player can:

1. retain one continuous partner identity across evolution;
2. observe a safe public readiness projection for Blinkseed → Pollen;
3. evolve through an idempotent server reducer after the configured maturity gates pass;
4. inspect a private form history proving the transition and pinned ruleset;
5. accumulate the minimum care, bond, personality, and environment evidence needed by Pollen;
6. receive deterministic Cinderlyn/Mirebit route evaluation without hidden client-side rules;
7. disconnect and return with the same evolved form and evidence;
8. complete the path on desktop and mobile against shared staging.

## Dependency graph

```text
DR-0300 Phase 2 contracts and G3 gate
├── DR-0310 Blinkseed → Pollen requirement content
│   ├── DR-0311 Generic requirement evaluator
│   └── DR-0312 Runtime evolution route generation
├── DR-0320 Partner form-history persistence
│   └── DR-0321 Idempotent evolve_partner reducer
│       ├── DR-0322 my_active_partner readiness projection
│       └── DR-0323 Habitat growth UX
├── DR-0330 Care evidence ledger
├── DR-0331 Bond foundation
├── DR-0332 Personality impulse foundation
├── DR-0333 Environment affinity foundation
├── DR-0340 Pollen → Cinderlyn requirement completion
├── DR-0341 Pollen → Mirebit requirement definition
├── DR-0342 Deterministic multi-route evaluation and tie-break
└── DR-0350 Full Phase 2 E2E
    └── DR-0351 G3 gate
```

## Current implementation slice

The first slice covers DR-0300 through DR-0323 only. Blinkseed → Pollen is intentionally simple:

- minimum stage elapsed time is versioned content;
- the original acknowledgement loop must exist;
- the partner must remain active;
- no weighted route score or random roll is used;
- care state is preserved;
- the same `pet_id` continues into Pollen;
- an immutable form-history record stores the transition.

## Evidence-foundation slice

DR-0330 records neutral, immutable evidence for successful care commands. DR-0331 adds a versioned
five-level bond foundation and one canonical event source: a shared evolution memory. DR-0332 adds
continuous personality axes and one currently justified impulse source: repeated safe Pulse Focus
training increases discipline and patience with deterministic diminishing returns. It deliberately
does not infer personality from feeding, cleaning, sleep, or Signal Chase before play, exploration,
care-call, and preference semantics exist. Existing `pollen-cinderlyn.json` remains a design example,
not yet sufficient executable balance content. Environment affinity, care-call semantics, the Mirebit
requirement set, resonance threshold, and route-choice UX must still be completed together before
either Rookie route becomes executable.

## Status

- DR-0300: completed — Phase 2 scope and G3 criteria frozen.
- DR-0310: completed — executable Blinkseed → Pollen requirement content added.
- DR-0311: completed — generic deterministic hard-gate and weighted-signal evaluator added.
- DR-0312: completed — runtime growth policy generated from manifest and requirement content.
- DR-0320: completed — private immutable partner form history added with migration-safe fallback.
- DR-0321: completed — idempotent `evolve_partner` reducer added.
- DR-0322: completed — caller-scoped readiness and form-history projections added.
- DR-0323: completed — canonical Vercel → Maincloud growth loop verified across two real 600-second windows.
- DR-0330: completed — immutable care evidence ledger, current-form summary, retry safety, reload persistence, responsive Habitat projection, schema-4 migration, and canonical Vercel → Maincloud form-scoped evidence flow verified.
- DR-0331: completed — versioned bond ruleset, deterministic progression, private state/event persistence, migration-safe Familiar initialization, idempotent evolution-memory award, caller-scoped summary, Habitat projection, schema-5 gates, non-destructive Maincloud migration, and canonical Vercel → Maincloud bond flow verified.
- DR-0332: local and Maincloud pass — versioned eight-axis personality ruleset, bounded deterministic impulses, diminishing returns, private state/event persistence, migration-safe initialization, caller-scoped label summary, Habitat projection, schema-6 gates, non-destructive Maincloud migration, and reload/idempotency verification completed. Matching Vercel deployment and canonical verification pending.
- DR-0333 through DR-0351: pending.
