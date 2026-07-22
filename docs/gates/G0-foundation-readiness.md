# G0 — Foundation Readiness Gate

STATUS: PASSED

- Decision date: 2026-07-22
- Scope: DR-0001 through DR-0009
- Project root: `/home/talorvi/private/devspace/digital-realms`

## Decision

The documentation and content repository is ready for Step 1 application scaffolding.

The gate confirms that implementation agents can rely on stable governance, canonical content rules, a frozen first-session visual direction, a valid Pulseglass graph, asset workspaces, and an executable content-validation contract.

## Passed criteria

### Repository and governance

- Git work tree exists.
- `.gitignore`, `.gitattributes`, and `.editorconfig` exist.
- `AGENTS.md`, `CONTRIBUTING.md`, and the task template exist.
- No commit was created automatically.

### Canonical content

- Source precedence is defined in `docs/content-source-of-truth.md`.
- The first-session art direction is recorded in `content/evolution-lines/pulseglass/art-direction.md`.
- Pulseglass Egg, Blinkseed, Pollen, Cinderlyn, and Mirebit have complete unambiguous production briefs.
- Rejected alternatives and prompt/asset propagation rules are recorded.
- Stable keys and evolution topology were preserved.

### Graph and validation

- Pulseglass manifest contains 18 unique nodes and 24 unique routes.
- Every route endpoint exists and moves to a later stage.
- Every referenced creature document exists.
- Frontmatter, incoming forms, outgoing forms, asset directories, core sections, and local Markdown links are checked automatically.
- The current project validates with 0 blocking errors.
- Six deliberately invalid fixtures fail with expected diagnostics.

### Assets

- All 18 manifest-declared asset directories exist.
- Every directory contains an asset-workspace README.
- Asset status, provenance, rights, revision, spoiler visibility, and approval metadata are defined.
- No heavy binary assets were added.

### Evolution requirements

- A generic versioned JSON Schema exists.
- Server-private hard gates and weighted signals are separated from public hints.
- Deterministic tie-breaking and evidence descriptors are represented.
- Hatch and Pollen-to-Cinderlyn examples validate.
- ADR 0002 records the decision and security boundary.

## Verification commands

```bash
git rev-parse --is-inside-work-tree
python3 tools/content-validator/validate.py
python3 tools/content-validator/tests/test_validator.py
```

Observed result at gate evaluation:

- Git work tree: `true`;
- validator: 0 errors;
- validator tests: 2 test methods passed, including six negative fixtures.

## Accepted non-blocking warnings

The validator currently reports template-completeness warnings for later Champion, Ultimate, and Mega concept records.

These warnings are accepted for G0 because:

- the records remain `concept` status;
- graph, frontmatter, stable references, and core sections are valid;
- Step 1 scaffolding does not consume their missing production-polish sections;
- the five first-session forms are held to the complete frozen-brief standard and pass it.

The warnings must be resolved before the affected forms enter production or their release gate.

## Deferred work

- author the remaining 22 Pulseglass requirement sets;
- implement the metric registry and deterministic evaluator;
- add reachability simulation;
- complete later-form production templates;
- scaffold the pnpm workspace, web app, and SpaceTimeDB module in Step 1.
