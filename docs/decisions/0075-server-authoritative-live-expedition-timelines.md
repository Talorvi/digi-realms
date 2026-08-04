# ADR 0075 — Server-authoritative live expedition timelines

## Status

Accepted.

## Context

Expeditions must remain observable while they are running. The player should see a route made of
event nodes, with longer journeys containing more events and a random-looking mixture of positive,
negative, and neutral outcomes. Generating or revealing those outcomes in the browser would allow a
client to inspect future events, reroll a route, or fabricate rewards.

## Decision

SpaceTimeDB owns the complete expedition route from departure to return.

- A reducer validates the selected companion, region, and supported duration before generating the
  route.
- The domain generator creates a deterministic event timeline from a server-owned seed. The same
  input produces the same route, while different departures produce different routes.
- Supported foundation durations contain 3, 5, 8, or 12 events for 30-minute, 2-hour, 6-hour, and
  12-hour expeditions respectively.
- Routes with at least five events always contain at least one positive and one negative event.
- Event details and rewards are stored in private tables. Caller-scoped views expose only a generic
  pending node until its scheduled reveal time.
- Scheduled reducers reveal each event independently. A completion reducer reveals any missed
  events, applies the reward wallet once, grants bounded partner experience once, and closes the
  run.
- The client subscribes to the caller-scoped views and updates individual timeline nodes without a
  page reload.
- A companion on an active expedition cannot be used for care, combat, terrarium changes, partner
  selection, or library transfer.

## Foundation content

The first release contains three regions and six placeholder material classes. These are balance
inputs rather than permanent world-content commitments.

The expedition wallet currently stores:

- currency;
- Organic Matter;
- Mineral Fragments;
- Salvaged Components;
- Medicinal Samples;
- Living Cultures;
- Anomalous Residue.

## Consequences

- Closing the application does not pause or reroll a route.
- Future event titles, tones, material kinds, and rewards remain unavailable to the browser.
- Reconnects and duplicate scheduled execution cannot duplicate rewards.
- Route density, event weighting, and reward amounts are centralized in
  `@digital-realms/domain/expeditions` for later economy simulation.
- Expedition supplies, equipment loadouts, injuries caused by expedition events, research-family
  progress, and camp-building costs remain later slices built on this foundation.
