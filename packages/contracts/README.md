# @digital-realms/contracts

Serializable contracts shared across application boundaries.

The package intentionally contains no Vue, Pinia, SpaceTimeDB runtime, database, network, or environment dependency. Branded identifiers are compile-time only and serialize as their underlying string values.

Current foundation exports:

- branded identifiers and version strings;
- command and idempotency metadata;
- result and error envelopes;
- cursor pages;
- connection status;
- an explicit public-projection marker.

Gameplay entities are introduced only by their owning task.
