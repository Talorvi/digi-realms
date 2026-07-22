# Pulseglass Family — Digipedia Presentation

This file describes how the Pulseglass family should appear in the player-facing Digipedia. It is not the source of hidden route requirements; those belong to versioned game content referenced by `manifest.json`.

## Family landing page

### Initial state

Before receiving the Egg, the player sees only:

- one dark Egg silhouette;
- the label `Unregistered starter signal`;
- no visible Champion, Ultimate, or Mega nodes;
- a short line stating that some identity signals respond differently to care.

### After receiving the Egg

The family page reveals:

- Pulseglass Egg;
- the incomplete pulse-ring family symbol;
- the short-short-long audio cue;
- a hidden count of possible forms represented by obscured nodes;
- the family research meter;
- the player’s individual partner history.

### After hatching Blinkseed

The Fresh and In-Training path becomes visible. Rookie outcomes remain silhouettes until route research or evolution reveals them.

### After reaching Pollen

Two Rookie silhouettes appear. Their hints should describe philosophies, not moral value:

- one route opens its signal through consistent responses;
- one route learns self-sufficiency through irregular or environmental signals.

Neither is marked as better.

## Research display

Each creature and route uses five practical visibility states.

### Unknown

- silhouette only;
- no name;
- stage may remain hidden for rare content;
- no direct requirements.

### Recognized

- display name;
- stage;
- broad alignment;
- primary region;
- one-sentence ecology note.

### Observed

- broad battle role;
- signature-technique family;
- qualitative evolution hint;
- visible neighbouring silhouettes.

### Researched

- requirement categories;
- approximate ranges or behavioural directions;
- known previous forms;
- common resistances and counterplay;
- one or more route inheritance clues.

### Mastered

- exact currently known requirements;
- alternate valid conditions;
- inherited route traits;
- full ecology and settlement notes;
- mastery objectives and personal records.

## Family page sections

1. **Tree** — interactive graph with filters for discovered, researched, and personally raised routes.
2. **My lineage** — the exact route taken by each saved partner.
3. **Research** — species data, route clues, observed techniques, and missing categories.
4. **Ecology** — regions, settlements, jobs, and expedition encounters.
5. **Combat** — role distribution, statuses, and known counters.
6. **Memories** — first hatch, evolutions, revival, retirement, and legacy events.
7. **Art studies** — optional development-gallery section for approved concept variants, never production spoilers.

## Node card content

Every revealed creature node should display:

- portrait or silhouette;
- name and stage;
- alignment icon;
- primary role;
- research completion;
- owned/raised/mastered indicators;
- number of known incoming and outgoing routes;
- favourite individual partner shortcut when available.

## Route edge content

A route edge should support:

- locked, hinted, researched, mastered, personally achieved, and retired states;
- a short thematic hint;
- requirement-category icons;
- current partner resonance progress when applicable;
- inherited-trait preview after research;
- route-specific memories.

The graph must not display exact hidden values through accessible HTML, network payloads, generated bindings, or alt text before they are unlocked.

## Pulseglass family public summary

> Pulseglass creatures carry an incomplete identity rhythm known as the First Pulse. As they grow, care and experience teach them whether that rhythm should become warmth, protection, secrecy, pressure, adaptation, or sanctuary. Their bodies may change dramatically, but the broken ring and three-beat signal continue throughout the family.

## Spoiler policy

- Auralith Sovereign and Kinetarch remain hidden until encountered, researched deeply, or reached by the player.
- Havenwake remains an unreleased future node and must not be included in production client payloads until its content release is active.
- Exact route requirements are player-specific projections created by the research system.
- Concept-art file names must not reveal hidden species names in public builds.
