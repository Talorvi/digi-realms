# Contributing to Digital Realms

## Current project phase

Digital Realms is currently moving from a documentation and content-design workspace into an executable pnpm monorepo.

Implementation work must follow the ordered tasks and quality gates in:

```text
docs/agent-implementation-roadmap-step-0-1.md
```

Do not skip gate G0 before application scaffolding or gate G1 before gameplay implementation.

## Before starting

1. Read `README.md`.
2. Read `AGENTS.md`.
3. Read the assigned task and every document listed by it.
4. Confirm the allowed paths and explicit out-of-scope items.
5. Inspect the current repository state instead of assuming the roadmap snapshot is still current.

## Task sizing

A contribution should normally implement one roadmap task or one independently reviewable subset with its own acceptance criteria.

Good task properties:

- one primary result;
- explicit dependencies;
- limited file scope;
- measurable acceptance criteria;
- repeatable verification;
- no unrelated cleanup.

When a task becomes larger than one reviewable change, split it before implementation and document the new dependency.

## Branch and commit policy

Until the project hosting and branch-protection workflow are configured:

- do not create commits unless explicitly requested;
- do not rewrite existing history;
- do not force-push;
- keep changes grouped by roadmap task;
- use task IDs in future branch and commit names.

Recommended future names:

```text
branch: task/DR-0007-content-validator
commit: DR-0007 add manifest and frontmatter validation
```

## Content changes

For evolution-line work:

1. Read `docs/content-source-of-truth.md`.
2. Preserve stable keys.
3. Change the authoritative source for the relevant data category.
4. Update derived sources required by the propagation policy.
5. Run content, link, graph, and asset-reference checks.
6. Record deprecated prompts or assets instead of leaving multiple apparently current directions.

Do not use a generated image or prompt to silently redefine a creature.

## Code changes

Follow the dependency direction in `AGENTS.md` and `docs/architecture-plan.md`.

Key rules:

- backend decisions are authoritative;
- domain logic is pure and independently testable where practical;
- reducers remain thin;
- content definitions are data-driven;
- generated bindings are isolated from hand-written adapters;
- public projections expose only what the current screen or player may access;
- no new microservice is introduced without an accepted ADR.

## Dependencies

Add a dependency only when the task requires it.

Before adding one:

- confirm the capability is not already present;
- prefer maintained, typed, narrowly scoped packages;
- document why it is needed;
- avoid overlapping tools that solve the same problem;
- verify license compatibility;
- update the lockfile using the approved package manager.

The repository target package manager is pnpm.

## Verification

During Step 0 use:

```text
docs/verification-checklist.md
```

Once root scripts exist, contributions should use the narrowest relevant checks and normally finish with `pnpm verify`.

Expected Step 1 checks include:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm content:validate
pnpm test
pnpm build
pnpm test:e2e
```

Not every task requires every expensive check, but the task definition must state the minimum and the final report must list what was actually run.

## Documentation

Update documentation when changing:

- an architectural dependency rule;
- a public or internal contract;
- a content source-of-truth rule;
- stable-key conventions;
- local development commands;
- environment variables;
- generated-file policy;
- validation or deployment workflow.

Do not rewrite design history solely to make it look consistent with a later decision. Link to the current canonical source and preserve rationale where useful.

## Secrets and environments

Never commit:

- access tokens;
- OIDC client secrets;
- database credentials;
- personal environment files;
- production identifiers that should remain private;
- local machine paths in runtime configuration.

Use documented example variables and fail-fast validation once environment loaders exist.

## Pull-request or handoff report

Use the following structure:

```markdown
## Summary

## Files

## Commands

## Verification

## Limitations

## Scope confirmation
```

A report must distinguish:

- checks that passed;
- checks that failed;
- checks that were not available;
- work intentionally deferred to dependent tasks.
