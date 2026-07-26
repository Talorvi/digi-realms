# Digital Realms — content source-of-truth policy

## Purpose

Digital Realms uses several representations of the same evolution-family content: machine-readable manifests, long-form creature records, family notes, public Digipedia copy, planning documents, prompts, and production assets.

This policy defines which representation is authoritative for each kind of fact and how changes propagate between them.

The policy applies to every evolution line under:

```text
content/evolution-lines/
```

It also applies to reusable technique catalogs under:

```text
content/techniques/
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

### 2A. Exceptional-awakening Markdown record

Example:

```text
content/evolution-lines/underbloom-covenant/awakenings/grand-mycelium.md
```

An exceptional-awakening record is authoritative for a temporary transformation, covenant, mode, fusion state, or regional event that is not an ordinary permanent species node.

It controls that awakening's:

- stable awakening key;
- classification and relationship to ordinary stages;
- eligible participant identities;
- identity-preservation rules;
- activation and deactivation interpretation;
- consent, refusal, and withdrawal rules;
- temporary visual and material language;
- shared and participant-specific behaviour;
- care, aftercare, and failure states;
- event-scale combat or gameplay identity;
- public research-hint wording before Digipedia adaptation;
- production and implementation boundaries;
- originality review;
- accepted and rejected presentation directions.

An awakening record must not silently add a species node, graph edge, stage, route, or runtime requirement to `manifest.json`. If implementation later requires machine-readable routes, eligibility, or event-state persistence, those changes require an explicit manifest/schema change or accepted ADR.

Permanent participant creatures remain authoritative for their own anatomy, personality, care, techniques, residents, and limitations while participating in the awakening.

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

### 3A. Shared technique catalog

Example:

```text
content/techniques/shared-foundation-1.md
```

The shared technique catalog is authoritative for approved reusable technique-design facts before a
catalog is activated in a production combat ruleset:

- shared technique stable keys and display names;
- technique schools;
- target patterns;
- design-stage power, accuracy, energy, cooldown, and priority values;
- minimum stage;
- anatomy and affinity compatibility requirements;
- intended status, field, area, team, and global behaviour;
- the boundary between reusable and species-signature techniques.

An active versioned combat ruleset remains authoritative for production numerical resolution and
effect DSL definitions. Activating a shared technique therefore requires copying or generating a
validated runtime definition without changing its stable key. Creature records remain authoritative
for whether a species possesses the anatomy or affinity claimed by its compatibility profile.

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
- bestiary-wide inspiration diversity and overt digital-motif policy;
- historical rationale;
- delivery sequence;
- review checklists;
- non-content-specific system requirements.

They are not the final source for a specific creature's current appearance, graph edge, display name, or release status after a canonical content record has been established.

When a planning document and a current content record differ, preserve the planning document as decision history unless it claims to be current production data. Add a note or link rather than rewriting historical rationale without cause.

`docs/creature-design-principles.md` defines the global rule that digital origin does not require visible digital decoration. A family may deliberately use a `central` digital or technological thesis in its own design notes, but that family-specific choice must not be copied into unrelated lines as a default.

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
- exceptional-awakening records use `awakening.<name>` keys and must not reuse a `species.*` key unless the awakening is deliberately promoted to a permanent species through an explicit migration decision.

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

### Exceptional-awakening brief change

When an awakening Markdown record changes:

- review every eligible participant's canonical creature brief;
- verify that participant identity, care, and withdrawal remain intact;
- update family notes and art direction when the change is family-wide;
- update Digipedia visibility and spoiler rules;
- review event prompts, multi-creature compositions, VFX, audio, UI, and camera requirements;
- verify that no ordinary manifest node or route was implied accidentally;
- document implementation boundaries when numerical requirements or persistence are not yet canonical;
- mark conflicting derived assets or prompts for revision or deprecation.

### Requirement-definition change

When machine-readable evolution requirements change:

- retain or increment the ruleset version according to compatibility policy;
- update exact mastered hints;
- review approximate researched hints;
- update reachability simulations;
- verify deterministic tie-breaking;
- do not expose private metrics through public projections.

### Shared-technique change

When a shared technique or compatibility rule changes:

- preserve the stable technique key unless an explicit migration is approved;
- update the shared catalog and any activated combat-ruleset definition together;
- revalidate all species compatibility profiles that reference its tags;
- verify one-versus-one and multi-target legality separately;
- review area, global, field, friendly-fire, and status-control balance budgets;
- update public Technique Journal copy without exposing hidden compatibility conditions;
- preserve historical partner-knowledge and battle snapshots.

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
- [ ] every exceptional-awakening brief preserves participant identity and has explicit activation, withdrawal, deactivation, and implementation boundaries;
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
Temporary exceptional awakening      → awakenings/<awakening>.md
Shared family design                  → design-notes.md
Reusable technique design             → content/techniques/
Approved player-facing research copy  → digipedia.md
Product intent and historical reasons → docs/*.md
Prompt or visual execution            → assets and prompt files
```

This hierarchy prevents a generated prompt, mockup, or legacy planning passage from silently overriding production content.
