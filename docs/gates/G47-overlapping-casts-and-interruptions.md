# G47 — Overlapping casts and interruptions

## Gate statement

Cast preparation, impact, interruption, and recovery are separate authoritative lifecycle stages, and
an interrupting effect can cancel a pending impact without refunding its committed resources.

## Acceptance criteria

- each cast has a stable action ID;
- energy and cooldown are committed at cast start;
- a later short cast may impact before an earlier long cast;
- Staggered interrupts active casts;
- defeat and target loss interrupt pending impacts;
- interrupted techniques emit no `technique_used` event;
- interrupted and successful casts emit recovery completion;
- replay shows cast, interruption, impact, and recovery separately;
- old replay streams remain readable;
- module version is `0.55.0-cast-interruptions`;
- schema remains 49;
- 4v16 remains simultaneous at the roster level without waves or reserves.

## Explicit non-goals

- simultaneous movement progression;
- projectile travel;
- line-of-sight blockers;
- forced displacement;
- manual interruption commands;
- energy refunds on interruption.
