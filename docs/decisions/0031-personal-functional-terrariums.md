# ADR 0031 — Personal functional terrariums

## Status

Accepted for the first functional habitat slice.

## Context

The environment-affinity foundation exposed abstract buttons such as “Study a warm lamp” and
“Explore shallow water”. They were useful for proving deterministic evolution evidence, but they did
not feel like caring for a creature or arranging a living space. They also implied that the Habitat
belonged only to the currently selected partner even though a player may raise up to four partners at
the same time.

Environmental conditions need to be understandable, persistent, and attached to a concrete place.
They should influence evolution and general comfort now, while leaving a server-owned integration
point for the later mortality and lifespan system.

## Decision

Every owned partner has a personal terrarium identified by the stable `pet_id`.

- Up to four partners may occupy raising slots, so up to four terrariums may be active at once.
- Selecting a partner changes which terrarium is shown in detail; it does not move the other raised
  partners into the same space.
- Moving a partner to the library preserves its terrarium configuration and pauses its active
  effects.
- Returning the partner to a raising slot restores the preserved configuration.
- The selected visual background is stored with the same personal terrarium, so changing partners or
  devices restores that partner's last chosen environment presentation.

The initial visual-background catalog uses four stable keys:

- `background.wetland_grotto`;
- `background.crystal_hollow`;
- `background.sunscar_basin`;
- `background.frost_canopy`.

Backgrounds are cosmetic and do not change authoritative environmental conditions, affinity
evidence, comfort, mood, evolution, or biological-age rate. Selection is still written through a
server reducer, validated against the catalog, and recorded in an immutable appearance audit row.

The functional ruleset uses four mutually exclusive environmental-control slots:

- temperature;
- humidity;
- lighting;
- water.

Each slot accepts at most one environmental control. The catalog is deliberately limited to believable
habitat equipment: a basking lamp, warming stone, leafwheel cooler, wick humidifier, drying vessel,
shade canopy, daylight diffuser, shallow-water basin, deep-water well, and current pool. Training
courses, calibration platforms, and evacuation models belong to the training system rather than the
permanent living-space configuration. Cosmetic placement remains a later, separate layer and does not
consume these functional slots.

Functional decorations modify four bounded conditions on the integer range `0..1000`:

- temperature;
- humidity;
- light;
- water availability.

The server derives final conditions from versioned base conditions plus the installed objects. Each
species resolves a versioned preferred range. Distance from those ranges produces a public comfort
state (`thriving`, `comfortable`, `unsettled`, or `distressed`), a bounded mood response when the
configuration changes, and a biological-age rate expressed in thousandths.

The biological-age rate is an authoritative projection and audit value, not a client-side lifespan
calculation. The current codebase does not yet contain the complete death and natural-lifespan
lifecycle, so elapsed biological age is not consumed in this slice. That later system must use this
server-owned rate rather than reproduce terrarium calculations.

When an installed object maps to an eligible environment exposure, the server records the existing
versioned affinity evidence. The evidence key is stable per partner, form, and object, so repeatedly
hiding and reinstalling the same object cannot be used to farm evolution progress.

All writes are reducers. Internal condition sources, state, and immutable audit rows remain private;
the caller receives one purpose-built terrarium projection per owned partner.

Schema 38 renames the public slot vocabulary from `climate` and `terrain` to `temperature` and
`water`. The private SpaceTimeDB columns keep their original names during the compatibility window so
the migration does not rewrite or discard existing terrarium rows. Public projections and generated
client contracts expose only the new vocabulary.

Existing schema-37 rows that stored `terrarium.pressure_bubbler` in the humidity column are projected
as a water control when no dedicated water object is installed. The next successful terrarium write
canonicalizes the row by moving that object to the private terrain/water column. The legacy placement
and removal reducers, old slot names, and retired training-object keys remain temporary server-side
adapters so already deployed clients and recorded evolution routes can complete safely. New clients
write through `set_terrarium_control`, and retired training equipment is not included in the visible
living-space catalog.

## Consequences

- The Habitat now asks the player to arrange a believable environment rather than press abstract
  affinity buttons.
- Each concurrently raised partner can have different conditions and preferences.
- Evolution evidence remains compatible with the existing affinity rules and route requirements.
- Comfort changes have an immediate, bounded effect on mood.
- The future lifespan system has a deterministic biological-age-rate input without exposing hidden
  balance rules to the browser.
- Library freeze semantics remain coherent because configuration is retained while effects are
  paused.
- The first slice intentionally limits functional complexity to four slots; unrestricted cosmetic
  placement, inventory acquisition, wear, power consumption, and ongoing hourly mood drift are out of
  scope.
