# ADR 0005 — Layered random-event scopes and egg-line provenance

## Status

Accepted on 2026-07-23 for DR-0334 through DR-0336.

## Context

Digital Realms needs random events that are reusable across the whole game while still allowing
events with strong family and creature identity. Restricting every event to one species would create
large amounts of duplicated content. Making every event universal would remove the feeling that a
specific Egg family, evolution line, or individual form has its own history.

An evolution-line manifest already has a stable key such as `line.pulseglass`. A creature may appear
in more than one evolution line, so the current species key is not sufficient to reconstruct which
Egg family the partner originated from.

## Decision

Random-event eligibility uses layered scopes. The supported conceptual layers are:

1. **Universal** — reusable for every partner satisfying ordinary lifecycle requirements.
2. **Stage-wide** — reusable for every partner at a compatible stage or age band.
3. **Origin evolution line** — unique to the Egg family or evolution line from which the partner
   originated, for example `line.pulseglass`.
4. **Species or current form** — authored for one or more current species or forms.
5. **Route or history** — requires a specific prior route, form-history entry, or permanent memory.
6. **Contextual** — habitat, region, season, health, expedition, inventory, or world-state overlays.

An event definition has one primary scope for organization and analytics, plus composable eligibility
selectors. A species-specific event may also require a particular stage, habitat, or personality.

The partner stores a stable `originLineKey` obtained from the selected Egg or starter definition. It
survives every evolution and is never inferred from the current species. Existing Pulseglass
partners are backfilled from their starter selection and form history during the DR-0334 migration.

The eligible event set is the union of all matching layers. Selection uses configurable per-scope
budgets or weights so a large universal catalog cannot drown out family- or species-specific events.
Scope is not an unconditional priority override: rarity, cooldowns, exclusions, trigger context, and
bad-luck protection still participate in the authoritative weighted selection.

Event keys remain globally unique. A more specific event may exclude or temporarily suppress a
universal event, but it does not silently redefine the same key.

## Consequences

- Universal events can be authored once and reused across every evolution family.
- `line.pulseglass` can have Egg-family memories that remain available after Blinkseed evolves.
- Pollen, Cinderlyn, Mirebit, or later forms can have unique events without duplicating universal
  lifecycle situations.
- A partner keeps meaningful provenance even when the same species exists in another evolution line.
- DR-0334 must add and validate `originLineKey` before line-scoped events become executable.
- Event selection tests must prove that universal, origin-line, and species-specific definitions can
  all enter the same eligible set while respecting their configured scope budgets.

## Rejected alternatives

### Infer Egg family from current species

Rejected because a globally stable species may participate in more than one evolution line.

### Keep completely separate random-event engines per family

Rejected because it would duplicate eligibility, cooldown, idempotency, choice, and audit logic.

### Use one undifferentiated global weighted list

Rejected because a growing universal catalog would make rare family and species identity events
effectively unreachable or force fragile manual weight inflation.
