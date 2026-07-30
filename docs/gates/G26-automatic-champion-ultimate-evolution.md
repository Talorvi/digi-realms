# G26 — Automatic Champion-to-Ultimate evolution

## Goal

Resolve every supported Champion-to-Ultimate route automatically and exactly once.

## Acceptance criteria

- All seven launch Champion species own an enabled 115,200-second evolution window.
- Resting in the partner library pauses and resumes the remaining time.
- Route-specific mastery requirements are evaluated at the authoritative deadline.
- At least 15 battles in the current Champion form are required.
- Practice, rich, team PvE, and team PvP battles use the shared battle record.
- Lifetime win ratio maps to blocked, 40%, 70%, and guaranteed tiers.
- Probabilistic tiers consume one 0–999 server roll; blocked and guaranteed tiers consume none.
- Success enters Bastiora, Kernox, or Hearthloom and resets only current-form counters.
- Failure leaves the Champion unchanged and permanently closes natural evolution for that form.
- Reloads, duplicate schedules, and legacy reducer calls cannot create a second attempt.
- Schema 41 Champions migrate to one grace-protected active clock.
- Habitat shows automatic growth or a closed natural-evolution result without revealing the future species.

## Verification

- domain tests for blocked, guaranteed, successful, failed, and invalid battle rolls;
- focused Bastiora, Kernox, and Hearthloom automatic browser scenarios;
- terminal-failure coverage through the shared Patchmire recovery scenario;
- schema 41 to 42 migration smoke;
- full desktop and mobile cross-stack smoke;
- format, lint, type, architecture, content, generated-binding, unit, and build checks.
