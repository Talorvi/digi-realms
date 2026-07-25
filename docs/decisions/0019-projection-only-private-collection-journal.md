# ADR 0019 — Projection-only private Collection Journal

## Status

Accepted — 2026-07-25

## Context

Digital Realms already stores authoritative form history, partner-owned technique knowledge,
progression snapshots, and immutable practice battles. Creating separate collection copies of these
facts would introduce reconciliation risk and could expose hidden species or technique content by
scanning the full internal catalog.

The first Journal must provide a useful collection record while preserving the rule that undiscovered
forms, routes, techniques, requirements, and strategies remain private.

## Decision

Schema 18 adds no collection tables. It introduces three caller-scoped projections built from
existing authoritative records:

- `my_species_journal` aggregates only the caller's `pet_form_history` rows;
- `my_technique_journal` aggregates only the caller's `partner_technique_knowledge` rows and safe
  public technique copy;
- `my_partner_archive` combines only the caller's pets, form histories, progression snapshots,
  learned-technique counts, and practice-battle counts.

Pure collection-domain functions perform all grouping and counting. SpaceTimeDB views only load the
caller's rows, call those functions, and map the result to safe projection types.

The first species states are intentionally limited to:

- `hatched` — the species appeared as the partner's initial form;
- `evolved` — the species appeared through an owned partner's later form history.

The Journal does not create `Unknown`, `Seen`, silhouettes, hidden route hints, mastery objectives, or
public sharing yet.

## Consequences

- migration is projection-only and cannot alter gameplay state;
- deleting or renaming stable history keys would remain a separate explicit migration;
- hidden content cannot appear merely because it exists in server content;
- individual strategy order and private loadout details remain outside Journal projections;
- later research, mastery, pins, observations, and public summaries can extend the Journal without
  duplicating existing form and technique facts.

