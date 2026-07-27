# Digital Realms — Creature Spritesheet Prompt Template

## Purpose

Use this template to derive a production prompt from a canonical creature record without allowing a concept image or an earlier generated sprite to redefine the creature.

Create one animation per generation. Reuse the same approved neutral sprite and the same style-reference sheet for every animation belonging to one creature.

Before using this template:

1. read `docs/content-source-of-truth.md`;
2. read the line `manifest.json`, family `design-notes.md`, family `art-direction.md`, and the creature record;
3. record the stable key and source Git revision;
4. replace every bracketed placeholder;
5. remove animation alternatives that contradict the creature's canonical anatomy or locomotion;
6. keep the resulting prompt in the creature's asset workspace with review metadata.

## Reference-image roles

- **Image A — concept reference:** authoritative only for the visual execution of the anatomy already described by the canonical creature record.
- **Image B — canonical style reference:** authoritative only for pixel density, cluster shapes, outline treatment, shading, contrast, and sheet presentation.
- **Image C — approved neutral sprite:** authoritative for in-game proportions, camera angle, baseline, palette, and scale across later animation sheets.

The canonical Markdown record remains authoritative when any reference image conflicts with the written brief.

## Metadata header

Copy and complete this block in the instantiated prompt:

```yaml
assetId: asset.[creature_slug].spritesheet_prompt.[animation_name].v1
creatureStableKey: [stable key]
lineKey: [line key]
purpose: animation-prompt
viewOrState: [animation name]
revision: 1
status: draft
provenance: generated
creator: OpenAI GPT-5.6 Thinking
createdAt: [YYYY-MM-DD]
sourceRevision: git:[commit]
usageRights: internal-review
intendedScreens:
  - habitat
  - battle
resolution: "[sheet width]x[sheet height]; [frame width]x[frame height] per frame"
spoilerVisibility: internal
file: [prompt filename]
derivedFrom:
  - [manifest path]
  - [family design-notes path]
  - [family art-direction path]
  - [creature record path]
approval:
  approvedBy: null
  approvedAt: null
notes:
  - One animation per generated sheet.
  - Image B controls style only; Image A and the canonical record control creature identity.
```

## Universal base prompt

```text
Create a production-ready pixel-art animation spritesheet for Digital Realms.

CREATURE IDENTITY

Name: [DISPLAY NAME]
Stable key: [STABLE KEY]
Evolution line: [LINE NAME]
Stage: [STAGE]
Animation: [ANIMATION NAME]

SOURCE AUTHORITY

The written creature specification below was derived from the canonical Digital Realms repository at [SOURCE GIT REVISION]. It is authoritative for anatomy, silhouette, movement, materials, palette, emotional readability, combat behaviour, and prohibited directions.

Image A is a concept-art reference for this exact creature. Use it to understand the canonical design, but do not copy concept-sheet text, labels, scenery, or layout.

Image B is the approved Digital Realms pixel-art style reference. Use it only for pixel density, pixel-cluster language, localized outline treatment, palette compression, shading, contrast, and spritesheet presentation. Do not copy Image B's creature anatomy.

Image C is the approved neutral in-game sprite for this creature. Use it to lock body proportions, scale, camera angle, palette, baseline, and characteristic pixel clusters across every frame. When Image C is supplied, every frame must look like an animation of that exact sprite rather than a new interpretation.

When an image conflicts with the written specification, follow the written specification.

CANONICAL CREATURE SPECIFICATION

[INSERT A CONCISE, LOSSLESS SUMMARY DERIVED FROM THE CREATURE RECORD:
- one-sentence pitch;
- silhouette and proportions;
- anatomy and prohibited anatomy;
- materials and surface treatment;
- color strategy;
- face and emotional language;
- locomotion and deformation rules;
- animation-specific behaviour;
- VFX restrictions;
- mobile-readability and complexity risks;
- rejected directions.]

STYLE LOCK

Match Image B and Image C as closely as possible:

- handcrafted organic pixel art for a modern monster-raising game;
- native 64x64 sprite construction;
- crisp hard pixel edges;
- no antialiasing;
- no painterly brush texture;
- no soft-focus rendering;
- no vector-smooth curves;
- no 3D or isometric rendering unless explicitly required by the canonical record;
- purposeful pixel clusters instead of noisy single-pixel detail;
- compact clustered shading with two to four readable value groups per material;
- localized dark outlines sampled from the creature palette, not a uniform pure-black contour;
- consistent top-front lighting direction;
- restrained highlights and readable grounded shadows;
- a limited functional palette shared by every frame and every animation sheet for this creature;
- strong silhouette readability at native size;
- no sepia wash, paper texture, studio backdrop, vignette, or concept-art presentation.

Preserve the same pixel density and rendering language across the entire Digital Realms bestiary. Do not make this creature smoother, cuter, more chibi, more detailed, or more painterly than Image B.

CHARACTER LOCK

Every frame must depict the same individual creature.

Keep identical across frames:

- camera angle;
- facing direction;
- body proportions;
- facial placement;
- material boundaries;
- markings;
- palette;
- outline thickness;
- pixel density;
- ground baseline;
- default scale.

Do not redesign the creature, add accessories, add anatomy, remove defining anatomy, mirror it accidentally, rotate the camera, or change its apparent age or evolution stage.

ANIMATION PRINCIPLES

Create a coherent frame-by-frame action rather than unrelated poses.

- Use anticipation, action, follow-through, and recovery when appropriate.
- Use restrained squash-and-stretch that respects the creature's materials and anatomy.
- Let secondary structures react naturally to the primary motion.
- Keep the motion readable without excessive displacement.
- For loops, make the final frame transition naturally into Frame 1.
- For non-looping reactions, end in a pose that can transition cleanly into the approved idle animation.
- Adapt the animation name to canonical biology. A runtime state named `walking` may be represented by rolling, crawling, slithering, hopping, root pulling, pseudopod movement, or another canonical locomotion system.

TECHNICAL SHEET CONTRACT

Native frame size: exactly 64x64 pixels.
Frame count: [FRAME COUNT].
Grid: [COLUMNS] columns x [ROWS] rows.
Final native sheet size: exactly [SHEET WIDTH]x[SHEET HEIGHT] pixels.
Frame order: left to right, then top to bottom.

- Put exactly one complete frame in each cell.
- Center the creature consistently while preserving action displacement.
- Use one consistent ground baseline, except during a canonical airborne frame.
- Keep all anatomy and restrained effects inside the cell.
- Do not let pixels bleed into neighboring cells.
- Do not add gutters unless explicitly requested.
- Background must be fully transparent with zero backdrop pixels.
- Do not include labels, numbers, borders, grid lines, UI, palettes, shadows cast by an environment, scenery, mockups, enlarged previews, or duplicate frames.

The result must be suitable for nearest-neighbor export and slicing by exact 64x64 cells.

ANIMATION SPECIFICATION

[INSERT ONE CANONICALLY ADAPTED ANIMATION BLOCK]

FINAL NEGATIVE INSTRUCTIONS

Do not produce smooth illustration, concept art, a character lineup, a pose sheet, a storyboard, a rendered turntable, or a sheet on a colored background.

Do not include franchise-specific visual language or imitate an existing Pokémon, Digimon, Tamagotchi, or other recognizable creature.

Produce only the clean game-ready transparent spritesheet.
```

## Standard animation contracts

These are reusable timing structures, not mandatory anatomy. Rewrite each block to match the creature record.

| Runtime state | Default frames | Grid | Native sheet |
|---|---:|---:|---:|
| `idle` | 6 | 3x2 | 192x128 |
| `walking` | 8 | 4x2 | 256x128 |
| `sleeping` | 6 | 3x2 | 192x128 |
| `eating` | 8 | 4x2 | 256x128 |
| `fighting` | 8 | 4x2 | 256x128 |
| `happy` | 6 | 3x2 | 192x128 |
| `angry` | 6 | 3x2 | 192x128 |

Use fewer frames only when the creature record explicitly defines an intentionally minimal animation budget. Never invent conventional legs, mouths, hands, weapons, or facial features merely to satisfy a generic state name.

## Validation after generation

Do not approve the output until all checks pass:

- exact frame count and reading order;
- exact native crop after nearest-neighbor reduction;
- transparent background;
- no cross-cell pixel bleed;
- consistent palette, outline, lighting, scale, and baseline;
- no anatomical drift between frames;
- animation obeys canonical movement and emotional rules;
- silhouette remains readable at 64x64 and at the intended mobile display size;
- no prohibited digital motifs or franchise resemblance;
- first and last frames loop or transition as specified.

Generative tools may return a larger preview rather than exact native pixels. In that case, treat the result as a draft source only: crop the grid, reduce each cell with nearest-neighbor sampling, repair clusters manually, and validate the final 64x64 frames before implementation.
