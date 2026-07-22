# Digital Realms — content source-of-truth policy

## Purpose

Digital Realms uses several representations of the same evolution-family content: machine-readable manifests, long-form creature records, family notes, public Digipedia copy, planning documents, prompts, and production assets.

This policy defines which representation is authoritative for each kind of fact and how changes propagate between them.

The policy applies to every evolution line under:

```text
content/evolution-lines/
```

## Core rule

No single file is authoritative for every aspect of a creature or evolution family.

Authority is assigned by data category. When two sources conflict, use the source with the higher authority for that category and update the derived source. Do not silently choose whichever version is newer or visually more polished.

## Authority hierarchy

### 1. Evolution-line manifest

Example:

```text
content/evolution-lines/pulseglass/manifest.json
```

The manifest is authoritative for:

- stable line keys;
- stable egg and species keys;
- stable route keys;
- node membership in the evolution line;
- canonical development stage;
- graph edges;
- route method;
- launch, hidden, or future availability;
- primary and secondary gameplay roles recorded by the content release;
- document and asset-directory references;
- requirement-set references;
- machine-readable inheritance labels;
- content schema version and release identifier.

A Markdown document, prompt, illustration, or public description must not add, remove, or redirect an evolution route by implication. Graph changes require an explicit manifest change and validation.

### 2. Creature Markdown record

Example:

```text
content/evolution-lines/pulseglass/creatures/mirebit.md
```

The creature record is authoritative for that form's:

- concept and purpose;
- canonical visual brief;
- silhouette and proportions;
- shape and material language;
- color strategy;
- face and emotional readability;
- movement and behaviour;
- care profile;
- Habitat interactions;
- detailed combat identity;
- ecology and settlement relationships;
- transformation interpretation;
- research-hint wording before public-copy adaptation;
- production requirements;
- originality review;
- accepted and rejected visual directions.

The creature record must agree with the manifest for stable keys, stage, roles, previous forms, and next forms. If it does not, the manifest remains authoritative for graph data and the creature record must be corrected.

### 3. Family design notes

Example:

```text
content/evolution-lines/pulseglass/design-notes.md
```

Family design notes are authoritative for shared family rules:

- family thesis;
- recurring continuity anchors;
- family-wide color, material, animation, and audio principles;
- rules for convergent routes;
- family-level production constraints;
- cross-form originality safeguards.

A family rule does not override an explicit node or route in the manifest. A creature may deliberately vary a family convention only when its creature record documents the exception and preserves the required continuity threshold.

### 4. Digipedia content

Example:

```text
content/evolution-lines/pulseglass/digipedia.md
```

The Digipedia document is authoritative for approved player-facing presentation at each research-visibility level:

- unknown;
- recognized;
- observed;
- researched;
- mastered.

Digipedia copy is derived from the manifest, requirement definitions, creature records, and family notes. It must never redefine hidden eligibility logic or reveal unreleased content merely because the information exists in an internal design file.

### 5. Product and planning documents

Examples:

```text
docs/first-egg-creature-roster.md
docs/creature-design-principles.md
docs/game-plan.md
```

Planning documents are authoritative for:

- product intent;
- design principles;
- historical rationale;
- delivery sequence;
- review checklists;
- non-content-specific system requirements.

They are not the final source for a specific creature's current appearance, graph edge, display name, or release status after a canonical content record has been established.

When a planning document and a current content record differ, preserve the planning document as decision history unless it claims to be current production data. Add a note or link rather than rewriting historical rationale without cause.

### 6. Prompts, mockups, concept art, and production assets

Examples:

```text
content/evolution-lines/pulseglass/assets/**/*.md
content/evolution-lines/pulseglass/assets/**/*.png
```

Prompts and assets are derived production materials. They are never authoritative merely because they:

- were generated later;
- are more detailed;
- were visually approved in isolation;
- exist as a finished illustration;
- have already been used in a mockup.

Every prompt and asset must identify the stable creature key and the canonical brief revision or content release from which it was derived.

When an asset conflicts with the canonical creature record, either:

1. revise or deprecate the asset; or
2. approve a deliberate canonical-brief change first, then propagate it through all affected sources.

Do not edit the creature record retroactively only to match an accidental generated result.

## Stable keys and display names

Stable keys are permanent identifiers used by code, persistence, content references, analytics, and saved player history.

Display names are localized presentation values and may change during production.

Rules:

- changing a display name does not change its stable key;
- file renames must not silently change stable keys;
- a stable key change requires an explicit migration decision and must not be treated as ordinary copy editing;
- prompts and asset metadata reference the stable key, not only the display name;
- routes reference stable keys only.

Example:

```text
stable key: species.mirebit
current display name: Mirebit
```

A future display-name review may replace “Mirebit” while preserving `species.mirebit`.

## Conflict-resolution procedure

When two sources conflict:

1. Identify the disputed data category: graph, visual brief, family rule, public copy, planning intent, or asset execution.
2. Select the authoritative source using this policy.
3. Check whether the authoritative source itself violates a schema, accepted decision, or higher-level project principle.
4. Record the decision in the relevant canonical file.
5. Update all derived sources in the same change when practical.
6. Mark incompatible assets or prompts as deprecated rather than leaving two apparently current versions.
7. Run content validation and link checks.
8. Include the propagation result in the change report.

If the authoritative source is ambiguous or internally contradictory, stop and open a focused content-decision task. Do not let an implementation agent invent the missing design decision.

## Change-propagation rules

### Graph or stable-reference change

When `manifest.json` changes:

- validate node and route uniqueness;
- update affected creature frontmatter;
- update previous and next form sections;
- update Digipedia graph presentation;
- update requirement-set references;
- update reachability fixtures;
- update asset-directory references if needed;
- review spoiler visibility.

### Canonical creature-brief change

When a creature Markdown record changes:

- review family continuity anchors;
- update family notes only when the rule is family-wide;
- update Digipedia summaries if player-facing facts changed;
- review all prompts for that stable key;
- review all approved and in-progress assets for that stable key;
- update animation, VFX, audio, and mobile-readability notes;
- mark conflicting derived materials for revision or deprecation.

A prompt must be reviewed again after any canonical change affecting silhouette, anatomy, palette, material, expression, signature motif, or composition requirements.

### Requirement-definition change

When machine-readable evolution requirements change:

- retain or increment the ruleset version according to compatibility policy;
- update exact mastered hints;
- review approximate researched hints;
- update reachability simulations;
- verify deterministic tie-breaking;
- do not expose private metrics through public projections.

### Display-name or copy change

When player-facing naming changes:

- preserve stable keys;
- update localization sources;
- update Digipedia copy;
- update prompts only where visible labels or naming context matter;
- do not rename persisted identifiers or routes;
- perform collision, linguistic, and legal review.

### Asset approval change

When an asset changes status:

- update its metadata;
- preserve provenance and revision history;
- verify that the asset still matches the current canonical brief;
- verify intended screen, resolution, and spoiler visibility;
- do not use approval status to redefine canonical content.

## Derived-material review states

Prompts and assets should use explicit review states:

- `draft` — exploratory and not safe as a production reference;
- `review` — being checked against the canonical brief;
- `approved` — matches the named canonical revision and intended use;
- `deprecated` — retained for history but must not be used for new production.

Approval is scoped to the referenced brief revision. A later canonical change may move an asset back to `review` or `deprecated`.

## Hidden and public information

Internal content may contain:

- exact route thresholds;
- hidden routes;
- unreleased species;
- private strategy data;
- internal balance notes.

Public clients and public asset URLs must not reveal this information before the appropriate content release or research state.

The presence of hidden data in a canonical source does not make it safe for unrestricted client loading.

## Required review checklist

Before approving a content change, verify:

- [ ] stable keys remain valid;
- [ ] manifest and frontmatter agree;
- [ ] graph edges remain valid;
- [ ] the canonical creature brief has no internal contradictions;
- [ ] family continuity rules are preserved or an exception is documented;
- [ ] Digipedia copy exposes only allowed information;
- [ ] prompts reference the current brief;
- [ ] assets reference the current brief and stable key;
- [ ] conflicting derived materials are updated or deprecated;
- [ ] links and schemas validate;
- [ ] change propagation is described in the final report.

## Practical precedence summary

Use this order when resolving a conflict:

```text
Graph, keys, stage, availability     → manifest.json
Specific creature design             → creatures/<creature>.md
Shared family design                  → design-notes.md
Approved player-facing research copy  → digipedia.md
Product intent and historical reasons → docs/*.md
Prompt or visual execution            → assets and prompt files
```

This hierarchy prevents a generated prompt, mockup, or legacy planning passage from silently overriding production content.
