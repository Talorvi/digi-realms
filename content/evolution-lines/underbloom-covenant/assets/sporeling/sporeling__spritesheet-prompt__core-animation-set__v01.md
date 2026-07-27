# Sporeling — Core 64x64 Spritesheet Generation Prompt

## Review state

- Stable key: `species.sporeling`
- Line key: `line.underbloom_covenant`
- Status: `review`
- Prompt revision: `1`
- Canonical source revision: `git:a1a49af`
- Canonical creature record: `../../creatures/sporeling.md`
- Family rules: `../../design-notes.md`
- Family art direction: `../../art-direction.md`
- Lifecycle continuity reference: `../../creatures/underbloom-egg.md`

This is a derived production prompt. It must be reviewed again after any canonical change to Sporeling's silhouette, anatomy, palette, material, expression, movement, Dust Sneeze, or production requirements.

## Generation workflow

Generate seven separate sheets in this order:

1. `idle`;
2. runtime `walking`, represented by canonical rolling and fringe-pull locomotion;
3. `sleeping`;
4. `eating`;
5. `fighting`, represented by Dust Sneeze;
6. `happy`;
7. runtime `angry`, represented by guarded irritation and determination.

Use the approved Underbloom Egg 64x64 sheet as **Image B**, the style reference. Generate and approve Sporeling's neutral `idle` sprite first. Use that approved neutral sprite as **Image C** for every later sheet.

Do not generate all seven animations in one large atlas. Separate generations make anatomy, palette, frame count, and review status easier to control.

## Base prompt

Use this complete base with exactly one animation block from the later sections.

```text
Create a production-ready pixel-art animation spritesheet for Digital Realms.

CREATURE IDENTITY

Name: Sporeling
Stable key: species.sporeling
Evolution line: Underbloom Covenant
Stage: Fresh
Animation: [ANIMATION NAME]

SOURCE AUTHORITY

The following written specification was derived from the canonical Digital Realms repository at git revision a1a49af. It is authoritative for Sporeling's anatomy, silhouette, movement, materials, palette, emotional readability, combat behaviour, and prohibited directions.

Image A is the Sporeling concept-art reference. Use it to understand the canonical creature, but do not reproduce the concept-sheet layout, typography, labels, decorative frame, habitat scene, or material swatches.

Image B is the approved Underbloom Egg 64x64 spritesheet reference. Use it only for the game's pixel density, deliberate cluster shapes, localized outline treatment, palette compression, shading, contrast, and clean spritesheet presentation. Do not copy the Egg's anatomy, bark lobes, nest shape, or opening sequence into Sporeling.

Image C is the approved neutral 64x64 Sporeling sprite. Use it to lock proportions, camera angle, facing direction, palette, outline clusters, crown-patch shape, eye placement, fringe grouping, baseline, and scale across every frame. When Image C is supplied, every frame must animate that exact sprite.

When an image conflicts with this written specification, follow this written specification.

CANONICAL SPORELING SPECIFICATION

Sporeling is a tiny newly detached puffball chamber learning to move independently. It should create attachment through large seed-dark eyes, body compression, timing, and harmless mistakes rather than through accessories or conventional animal anatomy.

Silhouette and proportions:

- approximately 18 cm tall and 14 cm wide in-world;
- one dominant warm pear or teardrop body mass;
- broad upper body tapering to a slightly pointed base;
- slight forward lean because the face sits below the widest point;
- no arms, legs, tail, ears, muzzle, stem, separate mushroom cap, or visible mouth;
- a short lower fringe changes the contact edge but must not read as many tiny feet.

Anatomy:

- one flexible pressure chamber forming almost the entire body;
- two large embedded seed-dark eyes in a shallow brown face field;
- eyes are not perfectly circular and flatten slightly along the lower edge during compression;
- one small dry porous crown patch inherited from the Egg's crown pore;
- one ring of short soft hyphae grouped into simple readable tufts around the base;
- one slightly denser rear cushion that absorbs rolling impacts;
- crown patch expands before Dust Sneeze and closes afterward;
- hyphal fringe grips rough surfaces, senses nearby moisture and warmth, folds under the body while rolling, and spreads during sleep.

Materials:

- main body is matte soft fungal tissue similar to suede-covered foam;
- crown patch is dry and finely porous;
- face field is slightly firmer and seed-skin-like;
- fringe is soft fibrous ivory grouped into bold tufts;
- no glossy slime, wet mold, fur, scales, bark armor, translucent organs, bread, mochi, marshmallow, or food-mascot surface.

Palette:

- warm cream main body;
- biscuit-beige lower shading;
- deep seed-brown face field and eyes;
- black pupils with small warm highlights;
- pale ochre crown pores;
- ivory fringe with only restrained gray-green tips at close range;
- desaturated matte cream spore dust;
- no red cap, white cap spots, neon glow, cyan pixels, poison green, saturated magical color, or digital particles.

Expression language:

- eyes, focus, and blink timing carry most facial emotion;
- body compression, crown tension, fringe spread or tuck, lean direction, and puff timing support the expression;
- neutral state is an upright pear with a slow alternating blink;
- happy state is one compression and rebound with a papery poff;
- tired state spreads the lower body into a soft cushion;
- determined or irritated state lowers the center of mass and grips the substrate;
- fear or stress narrows the body, closes the crown, and tucks the fringe;
- never add eyebrows, a mouth, teeth, cheeks, hands, conventional feet, emoji symbols, or human gestures.

Movement:

- canonical locomotion uses wobbling contractions, short controlled rolls, tiny hyphal-fringe pulls, recoil from a harmless spore puff, and sliding into shallow soft bedding;
- Sporeling cannot walk, deliberately jump, fly, float, or extend pseudopods;
- movement is slightly clumsy but never helpless;
- body deformation carries most animation and should remain economical.

Combat and VFX:

- Sporeling has almost no direct force and acts only as a fragile evasive utility form in mandatory tutorial encounters;
- Dust Sneeze compresses the body, expands the crown patch, releases a harmless matte cream cloud, and rolls Sporeling backward from recoil;
- the cloud briefly disrupts nearby accuracy but is not toxic, infectious, diseased, sparkling, magical, pixelated, or explosive;
- additional readable reactions may include Fringe Grip, hit compression, recovery rebound, and a sleep-like defeat collapse;
- VFX uses a few matte cream grains with a short lifetime and restrained ground displacement.

Mobile-readability priorities:

- preserve one unmistakable pear silhouette;
- group fringe into a small number of bold tufts so it does not disappear;
- render the crown patch as a readable ochre porous value shape, not a dark hole;
- keep the two eyes large and stable without turning them into perfect mascot circles;
- use only purposeful pores and facial marks.

Rejected directions:

- generic mushroom baby;
- classic red mushroom cap;
- limbed miniature Rookie;
- floating spore orb;
- one-eyed puffball;
- constantly coughing sick creature;
- wet slime body;
- dust bunny;
- seed mascot;
- food creature;
- explosive or poisonous spore attack;
- visible digital decoration.

STYLE LOCK

Match Image B and Image C as closely as possible:

- handcrafted organic pixel art for a modern monster-raising game;
- native 64x64 sprite construction;
- crisp hard pixel edges and deliberate pixel clusters;
- no antialiasing, soft-focus painting, watercolor, vector curves, 3D render, or photorealism;
- compact clustered shading with two to four readable value groups per material;
- localized dark brown outlines sampled from the creature palette rather than a uniform pure-black contour;
- consistent top-front lighting;
- restrained warm highlights;
- a limited functional palette reused exactly across every frame and later animation sheet;
- no sepia backdrop, paper texture, studio floor, vignette, concept-art border, or environmental scene;
- the same pixel density and controlled naturalistic detail as the approved Underbloom Egg 64x64 sheet.

Do not make Sporeling smoother, more painterly, more chibi, more glossy, or more generically cute than the style reference.

CHARACTER LOCK

Every frame must depict the same individual Sporeling.

Keep identical across frames:

- front-facing three-quarter camera angle;
- facing direction;
- body proportions;
- eye placement and highlight direction;
- crown-patch size and pore pattern;
- fringe grouping;
- face-field boundary;
- palette;
- outline clusters;
- lighting;
- pixel density;
- default scale and ground baseline.

Do not redesign Sporeling, add anatomy, rotate the camera, mirror it accidentally, or change its apparent age.

TECHNICAL SHEET CONTRACT

Native frame size: exactly 64x64 pixels.
Frame count: [FRAME COUNT].
Grid: [COLUMNS] columns x [ROWS] rows.
Final native sheet size: exactly [SHEET WIDTH]x[SHEET HEIGHT] pixels.
Frame order: left to right, then top to bottom.

- Put exactly one complete frame in each cell.
- Keep Sporeling centered with one consistent baseline except during canonical recoil or rolling displacement.
- Keep the entire body, fringe, and restrained dust inside its cell.
- Do not let pixels bleed into neighboring cells.
- Use no gutters unless explicitly requested.
- Background must be fully transparent with zero backdrop pixels.
- Include no labels, numbers, borders, grid lines, UI, palettes, scenery, mockups, enlarged previews, empty decorative cells, or duplicate frames.

The result must be suitable for exact 64x64 slicing and nearest-neighbor export.

ANIMATION SPECIFICATION

[INSERT EXACTLY ONE ANIMATION BLOCK]

FINAL NEGATIVE INSTRUCTIONS

Do not produce concept art, a pose lineup, a storyboard, a rendered model sheet, or a spritesheet on a colored background.

Do not imitate an existing Pokémon, Digimon, Tamagotchi, or other recognizable franchise creature.

Produce only the clean game-ready transparent spritesheet.
```

## Idle

Parameters:

```text
Animation name: idle
Frame count: 6
Grid: 3 columns x 2 rows
Sheet size: 192x128 pixels
Loop: seamless
```

Animation block:

```text
Create a seamless six-frame idle loop driven by minimal pressure-chamber deformation.

Frame 1: neutral upright pear shape, fringe lightly gripping the ground, eyes calmly focused.
Frame 2: very small inhalation-like expansion without implying mammalian lungs; the body rises by about one pixel and the crown patch relaxes.
Frame 3: peak soft expansion; one eye begins Sporeling's slow alternating blink and the fringe loosens slightly.
Frame 4: gentle compression toward the neutral volume; the first eye opens and the second eye completes the alternating blink.
Frame 5: a tiny curious forward lean with two or three front fringe tufts reaching toward the ground.
Frame 6: return almost fully to Frame 1 with the same silhouette, scale, and baseline.

Keep the action calm and economical. Do not turn the idle into hopping, walking, a large bounce, or repeated sneezing.
```

## Walking runtime state — canonical locomotion

Parameters:

```text
Animation name: walking
Frame count: 8
Grid: 4 columns x 2 rows
Sheet size: 256x128 pixels
Loop: seamless
```

Animation block:

```text
Create a seamless eight-frame locomotion-in-place cycle for the runtime state named walking.

Sporeling cannot literally walk or jump. Animate forward travel through wobbling contractions, tiny pulls from the hyphal fringe, and one short controlled roll.

Frame 1: neutral travel-ready pose with center of mass slightly lowered and front fringe gripping.
Frame 2: body leans forward while the front fringe pulls and the rear cushion compresses.
Frame 3: the body tips farther forward; fringe begins folding beneath the base.
Frame 4: first half of a short controlled roll, with eyes and crown rotating consistently as part of the same body.
Frame 5: second half of the roll; rear cushion absorbs the motion and fringe remains tucked safely.
Frame 6: Sporeling regains its pear shape with a small sideways wobble and the fringe begins spreading again.
Frame 7: a second tiny fringe pull advances the body without adding feet or legs.
Frame 8: return to the travel-ready pose so the loop transitions cleanly to Frame 1.

Keep the motion compact and slightly clumsy but controlled. Do not animate bipedal steps, many tiny feet, deliberate hopping, floating, pseudopods, or continuous wheel-like spinning.
```

## Sleeping

Parameters:

```text
Animation name: sleeping
Frame count: 6
Grid: 3 columns x 2 rows
Sheet size: 192x128 pixels
Loop: seamless
```

Animation block:

```text
Create a seamless six-frame sleeping loop.

Frame 1: Sporeling settles low, eyes closing, lower body beginning to spread into a soft cushion.
Frame 2: eyes fully closed; the base broadens and the hyphal fringe spreads outward in a few readable tufts.
Frame 3: slow relaxed expansion raises the upper body by about one pixel while the crown patch remains closed and calm.
Frame 4: one tiny sleeping adjustment shifts the body weight toward one side without waking it.
Frame 5: slow compression returns the body toward the broad resting cushion.
Frame 6: restore the sleeping pose from Frame 2 so the loop returns smoothly.

Sporeling remains asleep throughout. Do not add a bed, pillow, blanket, floating letters, bubbles, stars, or decorative sleep symbols.
```

## Eating

Parameters:

```text
Animation name: eating
Frame count: 8
Grid: 4 columns x 2 rows
Sheet size: 256x128 pixels
Loop: non-looping; transition to happy or idle
```

Animation block:

```text
Create an eight-frame feeding animation using one tiny prepared portion of soft fungal mash or fruit pulp placed directly in front of Sporeling.

Sporeling has no visible mouth, hands, limbs, or tongue. It feeds by leaning toward the prepared soft portion and absorbing it through close contact with the short hyphal fringe.

Frame 1: Sporeling notices the food and focuses both eyes on it.
Frame 2: curious forward lean; front fringe reaches toward the portion.
Frame 3: first fringe contact with the soft food.
Frame 4: the fringe grips gently and the lower body makes one restrained intake pulse; the portion becomes slightly smaller.
Frame 5: a second slow absorption pulse passes upward through the body as a subtle shape change, with no glow or visible internal organ.
Frame 6: the remaining portion becomes very small while the fringe gathers it cleanly.
Frame 7: Sporeling lifts back toward its neutral pear shape and the fringe releases the empty contact point.
Frame 8: content resting pose with softened eyes and one small satisfied body compression, ready to transition into the happy or idle animation.

Do not add a mouth, chewing, utensils, plate, bowl, table, hands, crumbs scattered across the sheet, or realistic spoiled food.
```

## Fighting — Dust Sneeze

Parameters:

```text
Animation name: fighting
Frame count: 8
Grid: 4 columns x 2 rows
Sheet size: 256x128 pixels
Loop: non-looping; recover to battle idle
```

Animation block:

```text
Create an eight-frame basic battle action using Sporeling's canonical signature technique Dust Sneeze.

Frame 1: low determined stance with fringe gripping the substrate and eyes focused forward.
Frame 2: anticipation; body compresses downward and the crown patch tightens.
Frame 3: pressure gathers; the crown patch expands slightly and the body leans away from the intended recoil direction.
Frame 4: the crown pore opens briefly and the first restrained matte cream grains emerge.
Frame 5: peak Dust Sneeze; one small harmless cream cloud expands forward while Sporeling begins rolling backward from recoil.
Frame 6: follow-through; the cloud starts settling immediately and Sporeling completes the short recoil roll with fringe tucked.
Frame 7: recovery rebound; the rear cushion absorbs impact, the crown patch closes, and the fringe spreads to grip again.
Frame 8: return to the low determined battle-ready pose.

Keep the cloud secondary, short-lived, matte, and fully inside its frame. It is an accuracy-disrupting dust puff, not poison, infection, disease, smoke, fire, magic, pixel blocks, glitter, or an explosion.

Do not add an opponent or direct physical damage imagery.
```

## Happy

Parameters:

```text
Animation name: happy
Frame count: 6
Grid: 3 columns x 2 rows
Sheet size: 192x128 pixels
Loop: non-looping; settle to idle
```

Animation block:

```text
Create a six-frame happy reaction based on Sporeling's canonical content expression.

Frame 1: neutral attentive pose.
Frame 2: eyes brighten through focus and slight lower-edge lift; the body leans forward.
Frame 3: anticipation compression with fringe gripping lightly.
Frame 4: one joyful rebound upward by only a few pixels, accompanied by a tiny papery matte cream poff from the crown; this is body recoil, not a deliberate jump.
Frame 5: soft landing and squash as the rear cushion and fringe absorb the motion.
Frame 6: content upright pose with relaxed eyes, ready to transition to idle.

Express happiness through timing, eyes, compression, rebound, and fringe response. Do not add a mouth, smile line, eyebrows, hearts, sparkles, confetti, or emoji symbols.
```

## Angry runtime state — guarded irritation

Parameters:

```text
Animation name: angry
Frame count: 6
Grid: 3 columns x 2 rows
Sheet size: 192x128 pixels
Loop: non-looping; settle to guarded idle
```

Animation block:

```text
Create a six-frame irritated and guarded warning animation for the runtime state named angry.

Sporeling is timid and not conventionally aggressive. The state should read as determination, annoyance, and defensive warning rather than rage.

Frame 1: Sporeling notices an annoyance and fixes both eyes forward.
Frame 2: body narrows slightly, center of mass lowers, crown patch closes, and fringe grips more firmly.
Frame 3: tension builds through a restrained forward lean and compressed rear cushion.
Frame 4: peak warning gesture; one very small dry warning puff is released upward-forward while the body gives a short firm shake without rolling away.
Frame 5: the puff settles, the body remains low, and the eyes stay focused while tension begins to release.
Frame 6: guarded determined pose with firm fringe contact, ready to transition back to idle.

Do not add eyebrows, a mouth, teeth, red coloration, cartoon anger symbols, flames, stomping feet, weapons, an opponent, or aggressive lunging.
```

## Output review checklist

- [ ] Every sheet uses the same approved neutral Sporeling sprite as Image C.
- [ ] Every frame is a native 64x64 cell after nearest-neighbor reduction and cleanup.
- [ ] Background is fully transparent.
- [ ] Sporeling keeps one pear body with no limbs, cap, mouth, ears, or tail.
- [ ] Crown patch remains readable as a porous ochre surface rather than a dark hole.
- [ ] Fringe remains grouped and readable rather than becoming many feet or noisy hair.
- [ ] Runtime `walking` uses rolling and fringe pulls rather than steps or deliberate hops.
- [ ] Eating uses fringe absorption rather than an invented mouth.
- [ ] Fighting uses harmless Dust Sneeze and restrained recoil.
- [ ] Happy uses one compression and papery rebound.
- [ ] Angry reads as guarded irritation rather than conventional aggression.
- [ ] No sheet drifts toward painterly, sepia, 3D, vector, or generic mascot rendering.
- [ ] No visible digital motifs, neon spores, pixel VFX, poison imagery, or franchise resemblance.
