# Digital Realms — verification checklist

## Purpose

Use this checklist before and after stabilization tasks until the automated content validator and workspace-level `pnpm verify` command exist.

The checklist records observable project state. Do not mark planned functionality as complete without a corresponding file and a successful command.

## Audit context

- **Created by:** DR-0001
- **Initial verification date:** 2026-07-22
- **Project root:** `/home/talorvi/private/devspace/digital-realms`

## 1. Project structure

- [x] `README.md` exists.
- [x] `docs/architecture-plan.md` exists.
- [x] `docs/core-gameplay-systems.md` exists.
- [x] `docs/game-plan.md` exists.
- [x] `docs/ui-ux-navigation-plan.md` exists.
- [x] `docs/creature-design-principles.md` exists.
- [x] `docs/first-egg-creature-roster.md` exists.
- [x] `docs/decisions/0001-spacetimedb-and-vercel.md` exists.
- [x] `docs/agent-implementation-roadmap-step-0-1.md` exists.
- [x] `content/evolution-lines/README.md` exists.
- [x] `content/evolution-lines/_schema/evolution-line.schema.json` exists.
- [x] `content/evolution-lines/pulseglass/manifest.json` exists.
- [x] `content/evolution-lines/pulseglass/README.md` exists.
- [x] `content/evolution-lines/pulseglass/design-notes.md` exists.
- [x] `content/evolution-lines/pulseglass/digipedia.md` exists.

## 2. Baseline counts

Initial expected values for the 2026-07-22 baseline:

- [x] Total project files excluding `.git/`: **37**.
- [x] Markdown files: **35**.
- [x] JSON files: **2**.
- [x] Pulseglass nodes: **18**.
- [x] Pulseglass routes: **24**.
- [x] Unique Pulseglass node keys: **18**.
- [x] Unique Pulseglass route keys: **24**.

These file-count values are historical baseline values. Future increases are expected and are not failures. Unexpected decreases must be explained.

## 3. Pulseglass graph integrity

- [x] `manifest.json` parses as JSON.
- [x] Every node key is unique.
- [x] Every route key is unique.
- [x] Every route `from` points to an existing node.
- [x] Every route `to` points to an existing node.
- [x] Every node's `document` path exists.
- [x] Manifest validates against `evolution-line.schema.json` using an automated validator.
- [x] Every creature frontmatter record is checked automatically against its manifest node.
- [x] Every `previousForms` list is checked automatically against incoming routes.
- [x] Every `nextForms` list is checked automatically against outgoing routes.
- [x] Every local Markdown link is checked automatically.
- [x] Every required creature section is checked automatically.

The unchecked automated validations belong to DR-0007.

## 4. Requirement-set readiness

- [x] The manifest contains **24 unique** `requirementSetKey` references.
- [x] `content/evolution-lines/_schema/evolution-requirements.schema.json` exists.
- [x] `content/evolution-lines/pulseglass/requirements/` exists.
- [x] A machine-readable hatch requirement exists.
- [x] A machine-readable Pollen-to-Cinderlyn requirement exists.
- [x] Requirement examples validate against the schema.
- [x] Public hints are separated from private eligibility logic.
- [x] Ruleset versioning is defined.
- [x] Deterministic tie-breaking is defined.
- [x] Eligibility evidence is represented by the contract.

The unchecked items belong to DR-0008 and later evolution-engine tasks.

## 5. Asset workspace readiness

- [x] `content/evolution-lines/pulseglass/assets/README.md` exists.
- [x] A Mirebit prompt asset exists at the asset-workspace root.
- [x] `assets/pulseglass-egg/` exists.
- [x] `assets/blinkseed/` exists.
- [x] `assets/pollen/` exists.
- [x] `assets/cinderlyn/` exists.
- [x] `assets/mirebit/` exists.
- [x] `assets/rampartusk/` exists.
- [x] `assets/gravemaw/` exists.
- [x] `assets/veilwing/` exists.
- [x] `assets/kilnkin/` exists.
- [x] `assets/patchmire/` exists.
- [x] `assets/skyribbon/` exists.
- [x] `assets/tidecoil/` exists.
- [x] `assets/bastiora/` exists.
- [x] `assets/kernox/` exists.
- [x] `assets/hearthloom/` exists.
- [x] `assets/auralith-sovereign/` exists.
- [x] `assets/kinetarch/` exists.
- [x] `assets/havenwake/` exists.
- [x] An asset metadata template exists.
- [x] Asset approval statuses are defined.
- [x] Asset provenance values are defined.

The unchecked items belong to DR-0006.

## 6. Canonical-content readiness

- [x] `docs/content-source-of-truth.md` exists.
- [x] `content/evolution-lines/README.md` links to the source-of-truth policy.
- [x] Manifest precedence is documented.
- [x] Creature-file precedence is documented.
- [x] Family design-note precedence is documented.
- [x] Digipedia/public-copy precedence is documented.
- [x] Prompt and asset derivation rules are documented.
- [x] Display-name changes preserve stable keys.
- [x] Prompt review is required after canonical brief changes.

DR-0002 was completed on 2026-07-22.

## 7. First-form brief readiness

For Pulseglass Egg, Blinkseed, Pollen, Cinderlyn, and Mirebit:

- [x] one unambiguous canonical visual brief exists;
- [x] silhouette is defined;
- [x] proportions are defined;
- [x] materials are defined;
- [x] palette is defined;
- [x] face and emotional readability are defined;
- [x] movement is defined;
- [x] Habitat behaviour is defined;
- [x] required assets are defined;
- [x] originality risks are defined;
- [x] rejected competing directions are recorded;
- [x] at least three continuity anchors are retained.

These items belong to DR-0003.

## 8. Repository governance

- [x] The project is a Git work tree.
- [x] `AGENTS.md` exists.
- [x] `CONTRIBUTING.md` exists.
- [x] `docs/agent-task-template.md` exists.
- [x] `.gitignore` exists.
- [x] `.gitattributes` exists.
- [x] `.editorconfig` exists.
- [x] Secrets and local environment files are ignored by the repository policy.
- [x] Line endings are normalized by `.gitattributes` and `.editorconfig`.
- [x] Generated-file policy is documented.
- [x] Agent final-report format is documented.
- [x] Scope-expansion rules are documented.

DR-0004 and DR-0005 were completed on 2026-07-22. Git was initialized manually at the project root after the repository support files were prepared.

## 9. Application foundation

- [ ] `package.json` exists.
- [ ] `pnpm-workspace.yaml` exists.
- [ ] `apps/web/` exists.
- [ ] `modules/game/` exists.
- [ ] `packages/contracts/` exists.
- [ ] `packages/domain/` exists.
- [ ] `packages/content/` exists.
- [ ] `packages/test-support/` exists.
- [x] `tools/content-validator/` exists.
- [ ] Vue/Vite development server runs.
- [ ] Vue production build passes.
- [ ] SpaceTimeDB module builds.
- [ ] Generated bindings can be reproduced.
- [ ] Typecheck passes.
- [ ] Lint passes.
- [ ] Format check passes.
- [ ] Unit tests pass.
- [ ] Playwright smoke tests pass.
- [x] Content validation passes.
- [ ] Architecture-boundary validation passes.

These items belong to Step 1 and must remain unchecked during DR-0001.

## 10. Manual inspection commands

Until automated scripts exist, the following read-only commands can be used from the project root.

### File inventory

```bash
find . -type f -not -path './.git/*' | sort
find . -type f -not -path './.git/*' | wc -l
find . -type f -name '*.md' -not -path './.git/*' | wc -l
find . -type f -name '*.json' -not -path './.git/*' | wc -l
```

### Git status

```bash
git rev-parse --is-inside-work-tree
git status --short
```

Before DR-0005, the first command is expected to fail because the project is not yet a Git repository.

### Manifest summary

```bash
python3 - <<'PY'
import json
from pathlib import Path

manifest_path = Path('content/evolution-lines/pulseglass/manifest.json')
data = json.loads(manifest_path.read_text(encoding='utf-8'))

nodes = data['nodes']
routes = data['routes']
node_keys = {node['key'] for node in nodes}

print('nodes:', len(nodes))
print('unique node keys:', len(node_keys))
print('routes:', len(routes))
print('unique route keys:', len({route['key'] for route in routes}))
print('missing endpoints:', [
    route['key']
    for route in routes
    if route['from'] not in node_keys or route['to'] not in node_keys
])
print('missing documents:', [
    node['document']
    for node in nodes
    if not (manifest_path.parent / node['document']).exists()
])
print('missing asset directories:', [
    node['assetDirectory']
    for node in nodes
    if not (manifest_path.parent / node['assetDirectory']).is_dir()
])
PY
```

## 11. DR-0001 completion record

- [x] Baseline document created.
- [x] Verification checklist created.
- [x] Existing and planned state separated.
- [x] Current file inventory recorded.
- [x] Graph node and route counts verified.
- [x] Missing implementation roots recorded.
- [x] Missing requirement definitions recorded.
- [x] Missing asset directories recorded.
- [x] No content or gameplay implementation modified as part of DR-0001.


## 12. Step 0 completion record

- [x] DR-0001 baseline and verification checklist completed.
- [x] DR-0002 canonical source hierarchy completed.
- [x] DR-0003 first-session art briefs frozen.
- [x] DR-0004 agent governance completed.
- [x] DR-0005 Git repository initialized with support files.
- [x] DR-0006 all 18 Pulseglass asset workspaces created.
- [x] DR-0007 content validator and negative fixtures pass.
- [x] DR-0008 requirement-set schema and examples validate.
- [x] DR-0009 G0 decision recorded in `docs/gates/G0-foundation-readiness.md`.

Known non-blocking debt: later Champion, Ultimate, and Mega concept records still produce template-completeness warnings. They do not invalidate the graph or first-session production briefs.


## 13. Step 1 implementation record

- [x] pnpm workspace and lockfile.
- [x] TypeScript, ESLint, and Prettier.
- [x] Vue/Vite/Pinia/Router/Tailwind/PWA shell.
- [x] Connection, offline, and fatal UI states.
- [x] SpaceTimeDB module and local publish.
- [x] Contracts, domain, content, and test-support packages.
- [x] Generated bindings and drift check.
- [x] Content CLI commands.
- [x] Vitest and Playwright foundations.
- [x] Architecture boundaries and negative fixture.
- [x] Unified local development commands.
- [x] Typed environment contracts.
- [x] CI workflow and local equivalent.
- [x] Vercel configuration and static deep-link smoke.
- [x] SpaceTimeDB staging script and isolated smoke.
- [x] Web-to-SpaceTimeDB cross-stack smoke.
- [ ] Authenticated Vercel Preview deployment.
- [ ] Authenticated shared SpaceTimeDB staging deployment.

Formal result: `docs/gates/G1-implementation-foundation.md` is `BLOCKED` only on the two external deployment checks.
