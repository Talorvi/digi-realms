# G66 — deterministic replay test laboratory

## Gate

The replay presentation stack has a stable, account-independent QA surface covering supported roster
densities and the highest-risk authoritative event families.

## Acceptance evidence

- `/__diagnostics/replays` is guarded by the existing non-production diagnostics policy;
- six fixtures cover 1v1, 2v2, 3v3, 4v4, 1v6, and 4v16;
- compact, standard, large, and horde battlefield profiles are represented;
- every fixture has contiguous immutable event sequences and matching battle metadata;
- every fixture builds a complete replay timeline from both Alpha and Beta perspectives;
- expected movement, projectile, support, terrain, collision, wait, defeat, and finish beats are
  asserted;
- desktop and mobile Chromium can switch scenarios, advance scenes, and change perspective;
- the view uses the production replay director and stage rather than a parallel renderer.

## Result

Passed when the Phase 61 verification path succeeds.
