# Digital Realms — project baseline

## Audit metadata

- **Task:** DR-0001 — audyt bazowy projektu
- **Audit date:** 2026-07-22
- **Project root:** `/home/talorvi/private/devspace/digital-realms`
- **Purpose:** capture the verified state before repository stabilization and application scaffolding begin.

This document describes what exists now. It does not treat planned architecture as implemented functionality.

## Current repository state

At the time of this audit the project directory is **not yet initialized as a Git repository**.

The project is currently a documentation and content-design workspace. It contains no runnable frontend, backend module, package workspace, automated tests, CI pipeline, or deployment configuration.

### File inventory

Verified totals:

- **37 files** in the project directory;
- **35 Markdown files**;
- **2 JSON files**.

The inventory excludes a future `.git/` directory because Git has not yet been initialized.

## Existing top-level structure

```text
.
├── README.md
├── content/
│   └── evolution-lines/
│       ├── README.md
│       ├── _schema/
│       ├── _templates/
│       └── pulseglass/
└── docs/
    ├── decisions/
    └── planning and specification documents
```

## Existing architecture and product documentation

The following planning documents exist and are readable:

- `README.md` — project vision, target stack, architectural principles, product scope, and status;
- `docs/architecture-plan.md` — target repository structure, bounded contexts, persistence, reducers, frontend architecture, testing, operations, and delivery roadmap;
- `docs/core-gameplay-systems.md` — detailed cross-system mechanics and delivery sequence;
- `docs/game-plan.md` — product-level systems plan and minimum enjoyable release;
- `docs/ui-ux-navigation-plan.md` — information architecture, screen structure, responsive UX, accessibility, and UX delivery phases;
- `docs/creature-design-principles.md` — canonical creature and evolution design principles;
- `docs/first-egg-creature-roster.md` — first evolution-family roster and recommended implementation order;
- `docs/decisions/0001-spacetimedb-and-vercel.md` — accepted platform decision;
- `docs/agent-implementation-roadmap-step-0-1.md` — task breakdown for stabilization and implementation foundation.

## Target architecture recorded in the project

The project documentation currently targets:

- Vue 3;
- Vite;
- TypeScript;
- Vue Router;
- Pinia;
- Tailwind CSS;
- Vercel;
- a SpaceTimeDB TypeScript module;
- generated SpaceTimeDB client bindings;
- OIDC identity mapping;
- Vitest;
- Playwright;
- a pnpm workspace monorepo.

These technologies are documented targets only. They have not yet been scaffolded in the audited project state.

## Existing content library

The content library root exists at:

```text
content/evolution-lines/
```

It currently contains:

- a library README;
- an evolution-line JSON Schema;
- creature and evolution-line Markdown templates;
- the Pulseglass family workspace.

### Pulseglass family

The Pulseglass content workspace contains:

- `manifest.json`;
- `README.md`;
- `design-notes.md`;
- `digipedia.md`;
- `assets/README.md`;
- one current Mirebit concept-prompt Markdown asset;
- one creature document for every node declared by the manifest.

### Verified graph statistics

The Pulseglass manifest contains:

- **18 nodes**;
- **18 unique node keys**;
- **24 routes**;
- **24 unique route keys**;
- **0 missing route endpoints**;
- **0 missing creature documents**.

The graph includes the future Havenwake node and route while keeping their availability marked for future content.

## Existing source candidates

Before DR-0002 is completed, the project already contains several overlapping content sources:

- `content/evolution-lines/pulseglass/manifest.json`;
- `content/evolution-lines/pulseglass/creatures/*.md`;
- `content/evolution-lines/pulseglass/design-notes.md`;
- `content/evolution-lines/pulseglass/digipedia.md`;
- `docs/first-egg-creature-roster.md`;
- generated or manually prepared prompt files under the asset workspace.

Their formal precedence is not yet documented. DR-0002 must define the source-of-truth hierarchy before conflicting creature briefs are resolved.

## Verified missing implementation foundation

The following planned implementation roots do not exist:

```text
package.json
pnpm-workspace.yaml
apps/
modules/
packages/
tools/
```

The following project-governance and repository files also do not exist:

```text
AGENTS.md
CONTRIBUTING.md
.gitignore
.gitattributes
.editorconfig
```

There is currently no:

- Vue application;
- Vite configuration;
- SpaceTimeDB module;
- generated-bindings workflow;
- content-validation CLI;
- TypeScript base configuration;
- ESLint or Prettier configuration;
- Vitest configuration;
- Playwright configuration;
- CI configuration;
- Vercel configuration;
- staging deployment configuration.

## Verified missing evolution requirement definitions

The Pulseglass manifest references:

- **24 unique `requirementSetKey` values**.

However:

- `content/evolution-lines/pulseglass/requirements/` does not exist;
- there are **0 machine-readable requirement-set definition files**;
- there is no requirement-set schema;
- no evaluator exists.

The manifest references are therefore design identifiers rather than executable evolution rules.

## Verified missing asset directories

The manifest declares an `assetDirectory` for every node, but none of the 18 node-specific directories currently exists.

Missing directories:

```text
content/evolution-lines/pulseglass/assets/pulseglass-egg/
content/evolution-lines/pulseglass/assets/blinkseed/
content/evolution-lines/pulseglass/assets/pollen/
content/evolution-lines/pulseglass/assets/cinderlyn/
content/evolution-lines/pulseglass/assets/mirebit/
content/evolution-lines/pulseglass/assets/rampartusk/
content/evolution-lines/pulseglass/assets/gravemaw/
content/evolution-lines/pulseglass/assets/veilwing/
content/evolution-lines/pulseglass/assets/kilnkin/
content/evolution-lines/pulseglass/assets/patchmire/
content/evolution-lines/pulseglass/assets/skyribbon/
content/evolution-lines/pulseglass/assets/tidecoil/
content/evolution-lines/pulseglass/assets/bastiora/
content/evolution-lines/pulseglass/assets/kernox/
content/evolution-lines/pulseglass/assets/hearthloom/
content/evolution-lines/pulseglass/assets/auralith-sovereign/
content/evolution-lines/pulseglass/assets/kinetarch/
content/evolution-lines/pulseglass/assets/havenwake/
```

The existing file:

```text
content/evolution-lines/pulseglass/assets/mirebit__concept-prompt__three-quarter__v01.md
```

is stored at the asset-workspace root and does not satisfy the manifest's node-directory requirement.

## Known stabilization risks

### Conflicting creature briefs

At least Mirebit has competing visual directions across canonical-looking documents and derived prompt material. This must be resolved only after the source-of-truth hierarchy is documented.

### Documentation versus implementation

Several documents describe target commands, packages, reducers, tables, routes, tests, and deployments. None should be reported as implemented until corresponding files and passing verification commands exist.

### Content references without executable definitions

Stable requirement-set keys exist, but their schemas and data files do not. Future agents must not hardcode route-specific logic as a substitute for the planned data-driven requirement model.

### Asset provenance

The asset workspace defines naming and metadata expectations, but node directories and per-asset metadata are not yet present. New assets should not be treated as approved production sources until DR-0003 and DR-0006 are complete.

## Baseline conclusion

Digital Realms has a substantial and internally structured design foundation, including a complete first-family evolution graph. The project is not yet an executable application.

The next valid work sequence is:

1. formalize canonical content sources;
2. add agent and contribution rules;
3. initialize repository support files and Git;
4. resolve first-form briefs;
5. create asset directories;
6. create repeatable content validation;
7. define the evolution requirement-set contract;
8. pass gate G0 before scaffolding the application.
