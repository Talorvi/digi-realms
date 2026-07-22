# Digital Realms — agent instructions

## Scope

These instructions apply to every automated or human-assisted change in this repository.

Before editing files, read:

1. `README.md`;
2. this file;
3. the task definition in `docs/agent-implementation-roadmap-step-0-1.md` or its successor;
4. the architecture, content, or UX documents explicitly named by the task.

When working on evolution-line content, also read:

- `docs/content-source-of-truth.md`;
- `content/evolution-lines/README.md`;
- the relevant line manifest and creature records.

## Work only inside the assigned task

- Change only paths explicitly allowed by the task.
- Do not refactor unrelated code or content.
- Do not add gameplay, infrastructure, dependencies, or abstractions that the task does not require.
- Do not resolve an ambiguous design decision by guessing. Report the blocker or create the focused decision artifact required by the task.
- Preserve existing behaviour and content outside the assigned scope.

## Architecture rules

Digital Realms is a server-authoritative modular monolith.

Required dependency direction:

```text
web features -> generated bindings + public contracts
reducers -> application commands
application -> domain + repository interfaces
infrastructure -> domain + SpaceTimeDB APIs
domain -> no UI, database, network, generated bindings, or environment dependencies
```

Rules:

- The browser sends intent, not final authoritative state.
- Authoritative ownership, costs, time progression, evolution, battle results, rewards, and unlocks are decided by the backend.
- Do not place domain rules in Vue components, Pinia stores, route guards, generated bindings, or persistence adapters.
- Prefer pure deterministic domain functions with explicit inputs.
- Reducers are thin command adapters. They validate identity and request metadata, load state, call application/domain logic, persist results, and emit events.
- Do not create microservices. One SpaceTimeDB module owns transactional game state unless a later accepted ADR changes this.
- A domain module must not import another domain's tables directly. Coordinate cross-domain work through application commands and explicit domain events.
- Realtime subscriptions must be narrow and screen-specific. Do not expose unrestricted internal tables.
- Time-based pet state is derived from snapshots and elapsed time. Do not add minute-by-minute mutation jobs.
- Reward-bearing commands must be idempotent.
- Randomness, clocks, rulesets, and content releases must be explicit and versionable.

## Content rules

- Stable keys are persistent identifiers. Do not rename or regenerate them as ordinary copy changes.
- Follow `docs/content-source-of-truth.md` when sources conflict.
- `manifest.json` controls graph and stable references.
- `creatures/*.md` controls the current detailed creature brief.
- Family `design-notes.md` controls shared family rules.
- Digipedia copy is player-facing derived content and must respect research visibility.
- Prompts and assets are derived materials. They never silently override canonical content.
- New species, techniques, items, and ordinary evolution routes should be content changes composed from reusable operators, not new species-specific classes.
- Do not expose hidden requirements, unreleased forms, or private strategy data through public files or client projections.

## Generated files

- Keep generated output in explicitly named generated directories.
- Never manually edit generated files unless the task is specifically repairing the generator and documents the temporary exception.
- Keep hand-written adapters outside generated directories.
- Generation must be reproducible and stable on a second run.
- If generated files are committed, regenerate them and include drift checks. If they are ignored, document the required generation command.

## Tests and verification

Before completing a task, run every check required by that task.

Once Step 1 tooling exists, the normal minimum is:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm content:validate
pnpm test
```

Run build, E2E, deployment smoke tests, or content-specific fixtures when required by the task.

Before the automated workspace exists, use `docs/verification-checklist.md` and the read-only checks recorded there.

Do not claim a command passed unless it was actually executed successfully. Report unavailable tooling and partial verification explicitly.

## File-editing discipline

- Prefer focused edits over whole-file rewrites.
- Preserve line endings and encoding.
- Do not remove documentation merely because implementation has not started.
- Update documentation when a task changes an architectural contract, source-of-truth rule, command, or developer workflow.
- Do not add secrets, personal tokens, production credentials, or private environment values.
- Do not commit large binary assets without the required metadata and storage decision.

## Final report format

Every completed task report must contain:

1. **Summary** — what changed and why.
2. **Files** — created, modified, and deleted paths.
3. **Commands** — exact commands executed.
4. **Verification** — tests and their results.
5. **Limitations** — unresolved risks, unavailable checks, or follow-up dependencies.
6. **Scope confirmation** — explicit confirmation that no unrelated changes were made.

## Stop conditions

Stop and report instead of guessing when:

- canonical sources conflict and the task does not authorize resolving them;
- a stable-key migration would be required;
- a requested implementation violates the accepted architecture or ADR;
- required credentials or external infrastructure are unavailable;
- a destructive operation is not explicitly authorized;
- the task's acceptance criteria cannot be met without changing paths outside its scope.
