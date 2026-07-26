# ADR 0026 — Cinderlyn momentum Champion and explicit care evidence

## Status

Accepted.

## Decision

Gravemaw is the second Cinderlyn specialist Champion and uses route priority `95`, below Rampartusk
(`100`) and above Veilwing (`90`), Kilnkin (`80`), and Patchmire (`0`).

The route is evaluated from explicit, auditable state rather than a synthetic hidden body-weight
attribute. Its authoritative evidence consists of Dense Training Ration history, current satiety,
Controlled Impact training, total current-form training, quarry-impact exposure, personality axes,
battle history, health, and bond.

The public readiness projection gains generic care-action and care-state fields. They expose bounded
progress for routes that require both a history of care choices and a current care-state threshold,
without exposing the private resonance score or creating a Gravemaw-specific client contract.

## Consequences

- evolution remains server-authoritative and deterministic;
- feeding history and current satiety remain separate pieces of evidence;
- ordinary future routes may reuse the generic care readiness fields;
- Rampartusk still wins whenever both Cinderlyn specialist routes are ready;
- Gravemaw wins over shared positive routes and the recovery fallback;
- combat approximates Momentum through reusable bounded statuses rather than a species-specific
  combat-engine branch.

