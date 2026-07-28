# Digital Realms — Creature Spritesheet Prompt Template

## Purpose

Use this template to derive a production prompt from a canonical creature record without allowing a concept image or an earlier generated sprite to redefine the creature.

Create one animation per generation. Reuse the same approved neutral sprite and the same style-reference sheet for every animation belonging to one creature.

The Digital Realms core animation contract uses native `64x64` cells and exactly eight frames per animation. Each generated sheet is one horizontal `8x1` strip measuring exactly `512x64` pixels. A `128x128` presentation version, when needed, must be produced only by nearest-neighbour 2x scaling of the approved native sheet; it must never be generated independently.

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
Frame count: exactly 8.
Grid: exactly 8 columns x 1 row.
Final native sheet size: exactly 512x64 pixels.
Frame order: left to right.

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

| Runtime state | Frames | Grid | Native sheet | Playback |
|---|---:|---:|---:|---|
| `idle` | 8 | 8x1 | 512x64 | seamless loop, 6–8 FPS |
| `walking` | 8 | 8x1 | 512x64 | seamless loop, 8–10 FPS |
| `sleeping` | 8 | 8x1 | 512x64 | seamless loop, 3–5 FPS |
| `eating` | 8 | 8x1 | 512x64 | sequence or loop, 6–8 FPS |
| `fighting` | 8 | 8x1 | 512x64 | one-shot, 10–12 FPS |
| `happy` | 8 | 8x1 | 512x64 | reaction or loop, about 8 FPS |
| `angry` | 8 | 8x1 | 512x64 | reaction or guarded loop, 6–8 FPS |

Never invent conventional legs, mouths, hands, weapons, facial features, or humanoid gestures merely to satisfy a generic state name. The runtime name `walking` always means the creature's canonical locomotion system, including rocking, rolling, crawling, slithering, root pulling, pseudopod flow, hopping, gliding, or another explicitly documented movement.

## Reusable eight-frame animation blocks

Every instantiated creature prompt must adapt these timing structures to the canonical anatomy and behaviour recorded in its creature adapter.

### Idle

```text
Create a seamless eight-frame idle cycle.

Frame 1: exact approved neutral pose and baseline.
Frame 2: begin one subtle canonical resting motion such as tissue expansion, pressure change, moisture movement, root tension, mantle lift, or internal flow.
Frame 3: reach the small expansion while secondary structures lag naturally.
Frame 4: add one restrained attention cue through existing sensory anatomy or posture.
Frame 5: return the main mass toward neutral.
Frame 6: let secondary structures settle past neutral by only one or two pixels.
Frame 7: restore the neutral silhouette and complete a blink or equivalent sensory reset where applicable.
Frame 8: almost identical to Frame 1 for a seamless loop.

Do not turn idle into locomotion, a large bounce, an attack, or constant particle emission.
```

### Walking runtime state

```text
Create a seamless eight-frame in-place locomotion cycle using only the creature's canonical movement system.

Frame 1: travel-ready neutral anchor.
Frame 2: shift weight or contact toward the first canonical support structure.
Frame 3: begin propulsion through documented feet, roots, lobes, pseudopods, mantle, pressure chamber, body wave, or other real anatomy.
Frame 4: first passing, rolling, airborne, flowing, or contraction pose.
Frame 5: transfer weight or contact to the complementary side or second phase.
Frame 6: second passing, landing, flowing, or recovery pose.
Frame 7: restore the characteristic travel silhouette and let secondary structures settle.
Frame 8: return to the travel-ready anchor for a clean loop.

Keep contact timing, weight, and mass coherent. Travel in place with no horizontal drift. Do not invent conventional legs for limbless, rooted, colonial, egg-like, or distributed forms.
```

### Sleeping

```text
Create a seamless eight-frame sleeping loop based on the canonical resting posture.

Frame 1: lower or compact into the documented safe resting form.
Frame 2: close or relax eyes or equivalent sensory structures where applicable.
Frame 3: spread, fold, anchor, shelter, seal, or cushion the appropriate anatomy.
Frame 4: begin one slow relaxed expansion or internal-flow cycle.
Frame 5: reach the quiet peak while secondary structures settle.
Frame 6: slowly compress or exhale toward the resting volume.
Frame 7: make one tiny species-appropriate sleep adjustment without waking.
Frame 8: restore the stable sleeping anchor for a smooth loop.

Do not add a bed, pillow, blanket, letters, bubbles, stars, or cartoon sleep symbols. Preserve exits and resident safety where the creature contains a refuge or inhabited structure.
```

### Eating

```text
Create an eight-frame feeding action using the creature's canonical diet and feeding anatomy.

Frame 1: notice a tiny species-appropriate nutrient source.
Frame 2: focus sensory structures and approach without leaving the stable gameplay anchor.
Frame 3: make contact through the documented mouth, roots, hyphae, pores, filter, mantle, feeding fold, absorption surface, or other canonical structure.
Frame 4: begin intake, filtering, absorption, sorting, or transfer.
Frame 5: show peak feeding through restrained anatomical deformation; the nutrient source becomes smaller or is visibly processed.
Frame 6: complete intake without mess, gore, disease, or invented internal organs.
Frame 7: release the contact structure and return toward neutral.
Frame 8: end in a calm satisfied pose ready to transition to idle or happy.

Food remains tiny and secondary. Do not add a mouth, tongue, teeth, hands, utensils, chewing, or animal prey unless explicitly required by the creature record.
```

### Fighting

```text
Create an eight-frame one-shot battle action using the canonical signature technique.

Frames 1–2: anticipation and visible preparation of the exact anatomical resource used by the technique.
Frames 3–4: begin execution using only documented anatomy.
Frame 5: make the technique unmistakable through one compact readable action and restrained canonical VFX.
Frame 6: strongest pose or impact, with the effect secondary and fully inside the cell.
Frame 7: follow-through and physical consequence such as recoil, load transfer, reserve reduction, settling spores, released tension, or recovery.
Frame 8: return toward the approved battle-ready neutral pose.

Do not add an opponent or invent weapons, fire, lightning, poison, magic symbols, explosive force, or digital particles. For an ecological-scale technique, show its initiating gesture and one iconic bounded effect instead of adding scenery.
```

### Happy

```text
Create an eight-frame happy reaction using the canonical high-bond or content expression.

Frame 1: neutral attentive pose.
Frame 2: recognize the positive event through focus or sensory attention.
Frame 3: anticipate with a small species-appropriate compression, lift, opening, ripple, root movement, mantle change, or posture shift.
Frame 4: begin the joyful gesture.
Frame 5: clearest happy pose through existing anatomy.
Frame 6: restrained secondary follow-through through existing appendages, folds, spores, moisture, residents, or internal flow.
Frame 7: settle gently without changing anatomy or scale.
Frame 8: end close to neutral or Frame 1 for a clean transition.

Do not add hearts, sparkles, confetti, emoji, a new smile, eyebrows, dancing arms, or humanoid celebration.
```

### Angry runtime state

```text
Create an eight-frame angry reaction expressed as canonical warning, refusal, irritation, boundary-setting, or defensive tension.

Frame 1: notice the threat or unwanted pressure.
Frame 2: lower, brace, seal, narrow, anchor, flare, or redirect the appropriate anatomy.
Frame 3: increase tension while preserving the creature's personality.
Frame 4: begin one compact warning gesture.
Frame 5: clearest defensive or irritated pose through existing sensory structures, plates, roots, folds, posture, scent, pressure, or flow.
Frame 6: hold the warning for readability without turning it into an attack.
Frame 7: release part of the tension while maintaining a guarded stance.
Frame 8: settle into a stable defensive pose ready to transition to idle.

Do not add red anger marks, flames, text, teeth, eyebrows, fists, stomping feet, weapons, an opponent, or personality-breaking rage. Cooperative and refuge forms protect consent, residents, boundaries, or living material rather than implying domination.
```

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
