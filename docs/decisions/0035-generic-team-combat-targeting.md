# ADR 0035 — Generic teams and stable target selection

## Status

Accepted

## Context

The completed combat paths assume one actor and one opponent. Area and ally-wide techniques require
multiple legal targets, while future roster sizes must not force another resolver rewrite. Targeting
cannot depend on client array order because reconnects, subscriptions, and different devices may
deliver rows in different orders.

The product contract requires player-versus-player teams up to 4v4, while computer encounters may be
asymmetric and substantially larger.

## Decision

Represent combatants with stable IDs and explicit team membership. Resolve target patterns against
living combatants, sort area targets by stable combatant ID, and resolve single-target preferences by
health ratio with stable-ID tie breaks. Consume accuracy and status rolls once per legal target in that
same stable order.

Player-controlled teams are capped at four combatants. Computer-controlled teams are capped at
sixteen, and a battle is capped at twenty total combatants. Team descriptors persist controller and
owner identity separately from combatant membership. This allows the same snapshots to represent
4v4 PvP, 1vMany bosses, and 4v16 horde encounters without changing the resolver.

Defeated combatants remain in the immutable roster snapshot, cannot act or receive ordinary support,
and do not end the battle while a teammate remains alive. Existing V1 and rich one-versus-one
resolvers remain separate until migration and replay gates pass.

## Consequences

- desktop and mobile clients can submit the same target preference and receive the same target;
- area replay events are attributable to individual targets;
- partial defeat and later team sizes use the same domain model;
- live PvP still requires a separate challenge, consent, and authorization workflow before both player
  rosters may be resolved;
- team persistence requires roster and strategy snapshots beside battle events;
- battlefield/global effects remain a later phase.
