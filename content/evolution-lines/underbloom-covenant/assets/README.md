# Underbloom Covenant Asset Workspace

Store approved or in-progress assets under one directory per creature.

Prompts and assets are derived materials. The canonical hierarchy remains:

1. `manifest.json` for keys, stages, graph, roles, and availability;
2. `creatures/*.md` for creature anatomy, movement, expression, behaviour, and production requirements;
3. `design-notes.md` and `art-direction.md` for shared family language;
4. prompts and generated assets for production execution only.

## Naming convention

```text
<stable-slug>__<asset-purpose>__<view-or-state>__v<number>.<ext>
```

Examples:

```text
sporeling__spritesheet-prompt__core-animation-set__v01.md
sporeling__spritesheet__idle__v01.png
sporeling__spritesheet__walking__v01.png
underbloom-egg__spritesheet__hatching__v01.png
```

## Sprite-production rule

Create one animation per spritesheet. Every animation for a creature must reuse:

- the same approved pixel-art style reference;
- the same approved neutral creature sprite;
- a fixed 64x64 native frame;
- the same camera angle, scale, baseline, palette, outline language, and lighting direction.

The runtime name `walking` does not require literal walking. Adapt locomotion to the canonical creature record.

Use `../../_templates/creature-spritesheet-prompt.md` as the universal derivation template.

The current core contract is fixed at eight native `64x64` frames in one horizontal `8x1` strip (`512x64`) for each of these runtime states: `idle`, `walking`, `sleeping`, `eating`, `fighting`, `happy`, and `angry`. Generate each state separately. Do not generate an independent 128px version; upscale an approved 64px sheet with nearest-neighbour sampling when a larger presentation asset is needed.

The complete Underbloom prompt inventory is listed in [64px spritesheet prompt index](spritesheet-prompts-64px.md).

Current review atlases:

- `underbloom-egg/underbloom-egg__spritesheet-preview__core-animation-set__v01.png`;
- `sporeling/sporeling__spritesheet-preview__core-animation-set__v01.png`;
- `hyphlet/hyphlet__spritesheet-preview__core-animation-set__v01.png`;
- `mosscap/mosscap__spritesheet-preview__core-animation-set__v01.png`;
- `rootkin/rootkin__spritesheet-preview__core-animation-set__v01.png`;
- `puffskip/puffskip__spritesheet-preview__core-animation-set__v01.png`;
- `plasmire/plasmire__spritesheet-preview__core-animation-set__v01.png`;
- `bracketusk/bracketusk__spritesheet-preview__core-animation-set__v01.png`;
- `lichenback/lichenback__spritesheet-preview__core-animation-set__v01.png`;
- `rhizohart/rhizohart__spritesheet-preview__core-animation-set__v01.png`;
- `orchidwisp/orchidwisp__spritesheet-preview__core-animation-set__v01.png`;
- `sporehorn/sporehorn__spritesheet-preview__core-animation-set__v01.png`;
- `stinkmaw/stinkmaw__spritesheet-preview__core-animation-set__v01.png`;
- `mazeplasmod/mazeplasmod__spritesheet-preview__core-animation-set__v01.png`;
- `rotward/rotward__spritesheet-preview__core-animation-set__v01.png`;
- `canopyweaver/canopyweaver__spritesheet-preview__core-animation-set__v01.png`;
- `lichen-citadel/lichen-citadel__spritesheet-preview__core-animation-set__v01.png`;
- `orchid-pact/orchid-pact__spritesheet-preview__core-animation-set__v01.png`;
- `spore-tempest/spore-tempest__spritesheet-preview__core-animation-set__v01.png`;
- `labyrinth-sage/labyrinth-sage__spritesheet-preview__core-animation-set__v01.png`;
- `molder-regent/molder-regent__spritesheet-preview__core-animation-set__v01.png`;
- `mycoforger/mycoforger__spritesheet-preview__core-animation-set__v01.png`;
- `hollow-nursery/hollow-nursery__spritesheet-preview__core-animation-set__v01.png`;
- `worldroot-concord/worldroot-concord__spritesheet-preview__core-animation-set__v01.png`;
- `walking-biome/walking-biome__spritesheet-preview__core-animation-set__v01.png`;
- `thousandpath-oracle/thousandpath-oracle__spritesheet-preview__core-animation-set__v01.png`;
- `pale-renewal/pale-renewal__spritesheet-preview__core-animation-set__v01.png`;
- `storm-of-seeds/storm-of-seeds__spritesheet-preview__core-animation-set__v01.png`;
- `crown-beneath-soil/crown-beneath-soil__spritesheet-preview__core-animation-set__v01.png`.

## Required metadata

Every reviewed prompt or asset must record:

- stable creature key;
- line key;
- canonical source paths;
- source Git revision or content release;
- provenance and creator;
- usage rights;
- status and revision;
- intended screens and native resolution;
- spoiler visibility;
- derived references;
- approval information.

Copy `_templates/asset-metadata.template.yaml` beside every reviewed output.

## Review vocabulary

- `draft` — exploratory and unsafe for implementation;
- `review` — ready for design, originality, rights, and production checks;
- `approved` — accepted against the recorded canonical source revision;
- `deprecated` — retained for history and forbidden for new production.

Do not commit large binary source assets without an explicit storage and rights decision. Lightweight prompts, metadata, production notes, and approved development references may remain in this workspace.
