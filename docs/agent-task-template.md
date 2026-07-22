# Digital Realms — agent task template

Use this template when delegating an implementation or content task to an AI agent.

---

## Task

- **ID:** `DR-XXXX`
- **Name:**
- **Owner/agent specialization:**
- **Depends on:**
- **Blocks:**

## Goal

Describe one concrete result. Avoid combining unrelated implementation, design, migration, and deployment work in one task.

## Required reading

The agent must read:

- `README.md`;
- `AGENTS.md`;
- `CONTRIBUTING.md`;
- the task's source roadmap;
- the following task-specific documents:
  - `<path>`;
  - `<path>`.

For evolution-line content, include:

- `docs/content-source-of-truth.md`;
- `content/evolution-lines/README.md`;
- the relevant manifest, family notes, and creature records.

## Preconditions

List facts that must already be true.

- [ ] Dependency task is complete.
- [ ] Required file or service exists.
- [ ] Required decision is accepted.
- [ ] Required credentials are available, if applicable.

## Allowed paths

The agent may create or modify only:

```text
<path>
<path>
```

## Read-only context

The agent may inspect but must not modify:

```text
<path>
<path>
```

## Explicitly out of scope

The agent must not:

- implement adjacent roadmap tasks;
- refactor unrelated files;
- change stable keys unless explicitly authorized;
- introduce new architecture or dependencies without task approval;
- add gameplay or content not required by this task;
- edit generated files manually;
- create commits, publish, or deploy unless explicitly required.

Add task-specific exclusions here:

- ...

## Required implementation

1. ...
2. ...
3. ...

## Architecture and content constraints

Select and extend the applicable constraints:

- [ ] Server remains authoritative.
- [ ] Domain logic remains independent from UI, database, network, generated bindings, and environment access.
- [ ] Reducers remain thin.
- [ ] Reward-bearing commands remain idempotent.
- [ ] Clocks and randomness are explicit and deterministic.
- [ ] Content remains data-driven.
- [ ] Stable keys remain unchanged.
- [ ] Public data does not expose hidden requirements or unreleased content.
- [ ] Generated code remains isolated from hand-written adapters.
- [ ] Source precedence follows `docs/content-source-of-truth.md`.

## Acceptance criteria

The task is complete only when:

- [ ] ...
- [ ] ...
- [ ] ...

Each criterion must be observable through a file, command, test, or documented review outcome.

## Required verification

Run:

```bash
<command>
<command>
```

For unavailable future commands, use the relevant manual checks from `docs/verification-checklist.md` and state why automated verification is unavailable.

## Failure fixtures or negative tests

List required negative scenarios:

- ...

## Deliverables

Expected files or external results:

```text
<path>
<path>
```

## Final report format

Return exactly these sections:

```markdown
## Summary

What changed and why.

## Files

Created:
- ...

Modified:
- ...

Deleted:
- ...

## Commands

- `<exact command>`

## Verification

- PASS — ...
- FAIL — ...
- NOT RUN — ...

## Limitations

Remaining risks, unavailable checks, or dependent follow-up work.

## Scope confirmation

Confirm that no unrelated files or functionality were changed.
```

---

## Compact delegation prompt

```text
Pracujesz w projekcie Digital Realms.

Wykonaj task: <TASK_ID> — <NAZWA>.

Przed rozpoczęciem przeczytaj:
- README.md
- AGENTS.md
- CONTRIBUTING.md
- <DOKUMENTY WSKAZANE W TASKU>

Dozwolone ścieżki:
- <LISTA>

Nie zmieniaj:
- <LISTA POZA ZAKRESEM>

Wymagania:
- wykonaj wyłącznie zakres taska;
- zachowaj server-authoritative architecture;
- zachowaj stable keys i reguły source of truth;
- nie edytuj ręcznie generated files;
- uruchom wskazane testy;
- pozostaw projekt w działającym stanie.

Kryteria akceptacji:
<WKLEJ KRYTERIA>

Na końcu zwróć:
1. podsumowanie;
2. listę plików;
3. wykonane komendy;
4. wyniki testów;
5. ograniczenia;
6. potwierdzenie braku zmian poza zakresem.
```
