# Evolution Lines Content Library

This directory is the canonical content workspace for Digital Realms evolution families.

It serves two purposes:

1. **Digipedia data source** — stable identifiers, stages, graph edges, unlock rules, public summaries, silhouettes, assets, and research visibility.
2. **Design workspace** — extensive creature descriptions, visual language, behaviour, combat identity, habitat interactions, evolution causes, production notes, and originality review.

## Directory convention

```text
content/evolution-lines/
├── README.md
├── _templates/
│   ├── evolution-line-template.md
│   └── creature-template.md
├── _schema/
│   └── evolution-line.schema.json
└── <line-key>/
    ├── manifest.json
    ├── README.md
    ├── digipedia.md
    ├── design-notes.md
    ├── awakenings/
    │   └── <awakening-key>.md
    ├── assets/
    │   └── README.md
    └── creatures/
        ├── <creature-key>.md
        └── ...
```

## Source-of-truth rules

The complete precedence, conflict-resolution, and change-propagation policy is defined in [Content source-of-truth policy](../../docs/content-source-of-truth.md).

Summary:

- `manifest.json` is the source of truth for the evolution graph, stable references, stages, roles, route methods, and release availability.
- Creature Markdown files are the source of truth for each form's current long-form design and production brief.
- Exceptional-awakening Markdown files are the source of truth for temporary fusion, mode-change, covenant, or regional-awakening concepts that are not ordinary species nodes.
- Family `design-notes.md` files define shared continuity and production rules.
- Public Digipedia copy is derived from canonical content and must preserve research visibility.
- Planning documents preserve product intent and decision history but do not override established creature records.
- Prompts, mockups, and assets are derived materials and never become canonical merely by being newer or visually approved.
- Display names may change during production; stable keys must not.
- A creature may appear in more than one evolution line. Its stable key remains global.
- A line describes routes and family continuity, not exclusive biological ancestry.
- The setting's digital origin does not require visible circuitry, glitches, screens, cables, antennae, or exposed data cores on every creature.
- Animals, extinct organisms, plants, fungi, microorganisms, viruses, natural phenomena, myths, folklore, spirits, objects, crafts, architecture, and technology are all valid inspiration sources.
- Overt digital or technological imagery is a line-specific choice, not the default visual language of the whole bestiary.

## Stable key conventions

```text
evolution-line: line.<family_name>
egg:            egg.<family_name>.<variant>
species:        species.<creature_name>
awakening:      awakening.<awakening_name>
route:          route.<from>.<to>
asset:          assets/evolution-lines/<line>/<creature>/<file>
```

Use lowercase ASCII snake case in stable keys. File names use lowercase kebab-case.

## Current evolution families

- [Pulseglass](pulseglass/README.md) — the first starter family and a deliberately signal-centered line with a `central` overt digital-motif budget.
- [Underbloom Covenant](underbloom-covenant/README.md) — a wide fungal and forest-floor family with four Rookies, dense convergence, and a `none` overt digital-motif budget.

## Stages

The canonical stages are:

```text
Egg → Fresh → In-Training → Rookie → Champion → Ultimate → Mega
```

Exceptional transformations such as fusion, mode changes, awakenings, lateral evolution, or corruption rewrites are represented as route methods rather than additional mandatory stages.

When an exceptional transformation has no permanent species body or ordinary graph node, its canonical long-form brief belongs in `<line>/awakenings/`. Such a record must explicitly define participants, activation, duration, identity preservation, disengagement, public visibility, and implementation boundaries. It must not silently add a node or route to `manifest.json`.

## Digipedia visibility levels

Every route should support progressively revealed information:

- `unknown` — silhouette or hidden node only;
- `recognized` — name, stage, broad role, and basic ecology;
- `observed` — qualitative evolution hint and common techniques;
- `researched` — requirement categories and approximate ranges;
- `mastered` — exact known requirements and route-specific inheritance.

The client must never expose hidden content by loading unrestricted private fields.

## Required creature content

Every creature file should cover:

- identity and one-sentence pitch;
- conceptual purpose;
- dominant and supporting inspiration domains;
- documented organism, mythological, folkloric, or cultural references where relevant;
- an overt digital-motif budget of `none`, `subtle`, `moderate`, or `central` inherited from or compatible with the family;
- silhouette, shape language, material, color, and recurring motifs;
- personality tendencies and bond expression;
- food, training, sleep, stress, and habitat preferences;
- battle role, techniques, statuses, strengths, and counterplay;
- ecology, settlement relationships, and expedition encounters;
- previous and possible next forms;
- transformation causes and discovery hints;
- collection-journal content;
- animation, VFX, audio, and production notes;
- originality review.

## Authoring workflow

1. Create a new directory from `_templates`.
2. Assign stable keys before final public names.
3. Define the family thesis, dominant inspiration domain, supporting inspiration domain, overt digital-motif budget, and continuity anchors.
4. Create the graph in `manifest.json`.
5. Write individual creature files.
6. Validate every route against the creature-design principles, including biological transformation, cultural-source care, and unnecessary digital-decoration review.
7. Review public versus hidden Digipedia fields.
8. Complete originality, production-complexity, and localization reviews.
9. Attach approved assets using the asset-path convention.
10. Publish the line through a versioned content release.

## Validation expectations

A line is not ready for implementation until:

- every node referenced by an edge exists;
- every stable key is unique;
- every standard route has authored hints;
- every Mega has a clear final thesis;
- undesirable branches remain dignified and useful;
- convergent destinations explain why different paths reach the same doctrine;
- the line's real-world, natural-history, mythological, folkloric, or cultural sources are recorded where relevant;
- visible digital and technological details stay within the declared family budget and are conceptually necessary;
- removing decorative circuits, glitches, screens, cables, or holograms would not collapse an otherwise underdeveloped concept;
- public copy does not expose unreleased or unresearched information;
- each creature has a readable silhouette and production budget;
- all asset references resolve or are explicitly marked as pending.
