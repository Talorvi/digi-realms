# @digital-realms/domain

Pure deterministic domain logic for Digital Realms.

This package must not import Vue, Pinia, generated bindings, SpaceTimeDB runtime APIs, network clients, environment variables, or persistence adapters.

The foundation contains only:

- invariant and domain-error primitives;
- exhaustive matching helper;
- explicit clock and random-source interfaces;
- empty bounded-context entry points for future tasks.
