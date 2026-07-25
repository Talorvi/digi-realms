# ADR 0021 — First Champion evolution and decision ledger

## Status

Accepted — 2026-07-25

## Context

Digital Realms already supports persistent Rookie forms, care evidence, personality, bond,
environment, health, practice progression, level-based technique unlocks, and a frozen partner
library. The first post-Rookie evolution must combine these systems without reducing evolution to a
single timer or leaking private route weights to the browser.

The canonical first Champion route is Cinderlyn to Rampartusk. Rampartusk is the disciplined,
protective branch of the Cinderlyn signal and already exists in the Pulseglass manifest and creature
documentation.

## Decision

The production route uses the stable keys:

- `route.cinderlyn.rampartusk`;
- `requirements.cinderlyn.rampartusk`;
- `species.rampartusk`.

Its hard gates are:

- 3600 active seconds in the current Cinderlyn form;
- partner level 5;
- five completed Signal Calibration practices as Cinderlyn;
- three Guardian Intercept training actions in the current form;
- a healthy persistent-health state;
- the partner is raised and currently focused.

Rampartusk resonance requires 60 points. Private weighted signals reward Guardian Intercept mastery,
discipline, protective expression, bond, and balanced feeding. The browser never receives exact
weights, private scores, or the metric snapshot.

Guardian Intercept is a new ordinary training action. It contributes care cost, personality evidence,
and Champion evolution evidence but grants no direct XP or stat increase.

On successful evolution the backend writes one immutable `partner_evolution_decision` in the same
transaction as the form transition. The private row stores:

- command and partner identity;
- source and target species/stages;
- route and requirement-set versions;
- final score and threshold;
- matched private signal IDs;
- the complete authoritative metric snapshot used for the decision.

Caller-scoped views expose only:

- safe progress counts and health readiness before evolution;
- target identity, route identity, and public hints;
- after evolution, a public history record with source/target form and matched-signal count.

Evolution keeps the partner ID, progression, health, bond, personality, environment, provenance, and
library clock. Form history closes Cinderlyn and appends Rampartusk. Cinderlyn techniques remain known
historically, while the active combat loadout is replaced with Rampartusk's two initial techniques.

The production Rampartusk profile begins with:

- Citadel Charge;
- Warning Bulwark.

Practice battle remains available to Champion partners and stays reward-compatible with the existing
progression rules.

## Consequences

- Champion evolution is server-authoritative, reproducible, and auditable;
- retries cannot create a second decision or form transition;
- resting time cannot satisfy maturity because frozen duration is removed from active form time;
- historical schema-19 Cinderlyns receive no automatic Champion form or retrospective decision;
- later Champion routes can reuse the same decision ledger and safe readiness projection;
- Ultimate, Mega, alternate Cinderlyn Champions, Mirebit Champions, and stat-growth systems remain
  outside this first gate.
