# Underbloom Covenant — 64x64 Spritesheet Prompt Pack

## Purpose

This pack instantiates the shared Digital Realms spritesheet contract for all 29 permanent forms in Underbloom Covenant.

Use it together with [the universal creature spritesheet prompt](../../_templates/creature-spritesheet-prompt.md). The universal prompt defines rendering style, reference-image roles, camera and character locks, transparent output, the exact native sheet contract, and reusable frame-by-frame timing. This pack supplies the canonical creature-specific insert and state interpretation.

Prompts and generated sheets are derived production materials. The manifest and creature records remain authoritative.

## Fixed output contract

- native frame size: exactly 64x64 pixels;
- exactly 8 frames per animation;
- exactly 8 columns x 1 row;
- exact native strip size: 512x64 pixels;
- seven separate strips: idle, walking, sleeping, eating, fighting, happy, and angry;
- fully transparent RGBA background;
- three-quarter side view facing right;
- one approved neutral idle sprite reused as Image C;
- no separately generated 128px art; only nearest-neighbour 2x upscaling of approved native sheets.

## Assembly workflow

1. Attach the creature concept sheet as Image A.
2. Attach one approved Underbloom 64x64 sheet as Image B for style only.
3. Copy the universal base prompt.
4. Replace identity fields with the adapter values below.
5. Insert the adapter's canonical block.
6. Append exactly one reusable eight-frame animation block from the universal prompt.
7. Add the adapter's matching state instruction.
8. Generate idle first and approve its neutral sprite as Image C.
9. Generate the other six strips separately with the same Image B and Image C.
10. Slice by exact 64x64 cells, use nearest-neighbour reduction for oversized drafts, repair pixel clusters manually, and validate before implementation.

## Inventory

| Stage | Forms |
|---|---|
| Egg | Underbloom Egg |
| Fresh | Sporeling |
| In-Training | Hyphlet |
| Rookie | Mosscap, Rootkin, Puffskip, Plasmire |
| Champion | Bracketusk, Lichenback, Rhizohart, Orchidwisp, Sporehorn, Stinkmaw, Mazeplasmod, Rotward |
| Ultimate | Canopyweaver, Lichen Citadel, Orchid Pact, Spore Tempest, Labyrinth Sage, Molder Regent, Mycoforger, Hollow Nursery |
| Mega | Worldroot Concord, Walking Biome, Thousandpath Oracle, Pale Renewal, Storm of Seeds, Crown Beneath Soil |

## Creature adapters

## Underbloom Egg

- Stable key: egg.underbloom_covenant.first_spore
- Stage: Egg
- Canonical record: ../creatures/underbloom-egg.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A palm-sized fungal Egg formed from six soil-dark protective lobes surrounding a warm cream breathing chamber that wakes without cracking, glowing, or revealing an embryo.

### Silhouette and proportions

- Closed height: approximately 20 cm.
- Closed width: approximately 23 cm.
- Fully open width: approximately 34 cm.
- Approximate mass: 1.6 kg when adequately hydrated.
- Primary silhouette: low rounded knot with six overlapping lobes.
- Open silhouette: broad radial earthstar surrounding one protected pear-shaped chamber.
- The center sits slightly off the ground and never resembles an eyeball, gemstone, bulb, or technological reactor.
- The Egg should read clearly from above because its opening state is important in Habitat presentation.

The six lobes are not identical petals. Two are broad support lobes, two form a protective hood, and two smaller side lobes regulate airflow. This controlled asymmetry prevents the open Egg from looking like a decorative flower.

### Anatomy

The Egg has three functional layers:

1. **Outer rind** — dry, flexible, and bark-like; protects against impact and water loss.
2. **Moisture weave** — pale fibrous tissue visible only between opening lobes; absorbs and redistributes water.
3. **Breathing chamber** — matte cream central body with a single small crown pore and no transparent window.

Fine hyphae emerge from beneath the support lobes. They:

- test soil, wood, moss, stone, and planter material;
- anchor the Egg during sleep and hatching;
- retract completely when the Egg is moved;
- never resemble cables, wires, roots with plugs, or mechanical tendrils.

The crown pore remains nearly closed during dormancy. Near hatching it opens and closes in a slow breathing rhythm, but it never emits light.

### Materials and surface treatment

- Outer lobes: dry cork, thin bark, pressed leaf litter, and tough fungal rind.
- Inner lobe surfaces: suede-like warm beige tissue with sparse fibrous veins.
- Central chamber: matte puffball surface with very fine pores.
- Hyphae: soft off-white fibers grouped into readable cords rather than hundreds of individual hairs.

The Egg should contain a mixture of dry, fibrous, porous, and slightly velvety surfaces. It must not be uniformly slimy, moldy, wet, or rotten.

### Color strategy

- Peat brown and gray-bark outer surface.
- Charcoal soil in recessed seams.
- Warm cream central chamber.
- Biscuit beige inner folds.
- Restrained ochre at the pore and moisture-absorbing tissue.
- No cyan, neon green, saturated purple, metallic silver, or family-wide glowing accent.

When hydrated, the colors deepen naturally rather than illuminating. Readiness is shown by richer earth tones and relaxed folds.

### Face and emotional readability

The Egg has no face.

Its state is communicated through:

- how tightly the lobes overlap;
- whether the support lobes anchor or withdraw;
- crown-pore breathing speed;
- subtle changes in chamber volume;
- papery rustling and low hollow resonance;
- orientation toward or away from nearby living things.

Readable states:

- Dormant: completely closed, dry surface, hyphae hidden.
- Comfortable: hood slightly lifted, crown pore breathing slowly.
- Curious: one side lobe opens toward roots, water, or another creature.
- Stressed: all lobes tighten unevenly and the Egg retracts its anchors.
- Ready to hatch: six lobes lie open, chamber expanded, moisture weave visible.

### Unique visual hook

The Egg does not crack. It **unfolds into its own first nest**.

During hatching, the central chamber contracts into Sporeling while the opened rind remains behind as a temporary nutrient-rich cradle. This makes the lifecycle feel fungal and materially distinct from Pulseglass.

### Movement

The Egg cannot travel deliberately. It can:

- rotate a few degrees over several minutes by tightening one support lobe;
- lean its chamber toward humidity or nearby roots;
- grip a surface using hyphae;
- close rapidly enough to protect itself from sudden impact;
- release a very small dry dust puff when repeatedly disturbed.

It must never hop, roll like a ball, levitate, or walk on its lobes.

## Care profile

- Preferred care: moderate warmth, controlled moisture, clean breathable substrate, shade, and regular acknowledgement.
- Preferred substrate: moss bed, decomposed but clean wood fiber, porous stone, or prepared forest-floor medium.
- Rest preference: low light, stable temperature, and minimal relocation.
- Positive interactions: careful misting, checking substrate, placing compatible roots nearby, and allowing another calm creature to rest beside it.
- Care risks: prolonged dryness, stagnant saturation, strong direct heat, repeated relocation, compacted substrate, and aggressive tapping.

The player should not be encouraged to feed spoiled real-world food or maintain unsafe mold. All care items are fictional prepared Habitat resources.

### Bond expression

Early bond is expressed when the Egg:

- chooses to anchor near the player's interaction point;
- keeps one side lobe open during gentle contact;
- turns its pore toward a sleeping partner;
- resumes breathing quickly after being safely moved;
- produces a soft double rustle after successful care.

### Stress behaviour

Stress appears as uneven closure, brittle-looking surface tension, shallow pore movement, repeated retraction of hyphae, or refusal to anchor. Stress must not be shown through black corruption, glitching, leaking fluid, or grotesque internal exposure.

## Production notes

- Full illustration: three-quarter open state showing outer rind, inner weave, chamber, and anchors.
- Turnaround: closed front, closed side, half-open three-quarter, fully open top view, and underside anchor diagram.
- Portrait: central chamber framed by two hood lobes; avoid making it look like a face.
- Silhouette icon: closed six-fold knot and open radial form.
- Required animations: dormant breathing, moisture response, root response, stress closure, safe relocation, sleep, and full hatching sequence.
- VFX: almost none; use loose dust grains, moisture darkening, and tiny substrate displacement.
- Audio palette: dry leaf rustle, soft cork flex, muted hollow puff, and faint fibrous tension.
- Mobile-readability risks: pores and hyphae becoming noise; group anchors into four or six visible cords.
- Complexity risks: too many lobe layers, excessive moss, or realistic mold texture.
- Required emotional readability test: players must distinguish dormant, comfortable, stressed, and ready states without color change or UI text.

### Signature technique

**Closed Earthstar** — folds all six lobes around the central chamber, anchors to the substrate, and temporarily reduces environmental disturbance.

This is a survival reflex, not an offensive technique.

### Rejected directions

- Conventional oval shell painted with mushroom spots.
- Red-and-white cap emerging from a cracked Egg.
- Transparent chamber containing a curled baby creature.
- Bioluminescent central gem.
- Six perfectly symmetrical flower petals.
- Walking Egg using lobes as spider legs.
- Horror growth splitting open through wet flesh.

### Approval criteria

The design is ready for visual production only when it reads as:

1. an Egg rather than a mature fungus;
2. fungal rather than botanical or mechanical;
3. dormant but observant without possessing a face;
4. safe and intriguing rather than rotten or diseased;
5. clearly related to Sporeling through chamber, pore, fringe, and palette.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Sporeling

- Stable key: species.sporeling
- Stage: Fresh
- Canonical record: ../creatures/sporeling.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A warm pear-shaped Baby/Fresh creature with enormous seed-dark eyes, a porous crown patch, and a short hyphal fringe that turns every startled sneeze into accidental movement.

### Silhouette and proportions

- Standing height: approximately 18 cm.
- Widest body diameter: approximately 14 cm.
- Approximate mass: 600–750 g depending on hydration.
- One dominant pear or teardrop body mass.
- Broad upper body tapering to a slightly pointed base.
- No arms, legs, tail, ears, muzzle, stem, or separate mushroom cap.
- The lower fringe changes the contact shape but should not read as many tiny feet.

The body leans slightly forward because the face sits below the widest point. This keeps the eyes visible when Sporeling rests on the ground.

### Anatomy

Sporeling consists of:

- one flexible pressure chamber forming almost the entire body;
- two large embedded eyes set into a shallow seed-brown face field;
- one small porous crown patch inherited from the Egg's pore;
- a ring of short soft hyphae around the base;
- a slightly denser rear cushion that absorbs rolling impacts.

The crown patch expands before a sneeze and closes afterward. It must not resemble a blowhole, chimney, flower center, speaker, or mechanical vent.

The hyphal fringe:

- grips rough surfaces;
- senses moisture and warmth at very short range;
- folds beneath the body during rolling;
- spreads during sleep;
- remains short enough to preserve the simple Fresh-stage silhouette.

### Materials and surface treatment

- Main body: matte, soft fungal tissue similar to suede-covered foam.
- Crown patch: dry and finely porous.
- Face field: slightly firmer seed-skin texture.
- Hyphal fringe: soft fibrous threads grouped into simple tufts.
- No glossy slime, wet mold, fur, scales, bark armor, or translucent organs.

Sporeling should look soft enough to cuddle but not like bread, mochi, marshmallow, cheese, or a food mascot.

### Color strategy

- Main body: warm cream.
- Lower shading: biscuit beige.
- Face field and eyes: deep seed brown, with black pupils and small warm highlights.
- Crown pores: pale ochre.
- Fringe: ivory with faint gray-green tips visible only at close range.
- Spore dust: desaturated cream rather than bright magical glitter.

No red cap, white spots, neon glow, digital particles, or saturated poison colors.

### Face and emotional readability

Sporeling's eyes are its primary attachment feature. They are large but not perfectly circular; the lower edge flattens slightly when the body compresses.

Emotion is supported by:

- eye focus and blink timing;
- body compression;
- crown-patch tension;
- fringe spreading or tucking;
- lean direction;
- size and timing of harmless puffs.

Required expressions and poses:

- Neutral: upright pear shape, slow alternating blink.
- Curious: leans until almost tipping, fringe reaching forward.
- Hungry: repeatedly angles toward food and makes a tiny empty puff.
- Happy: compresses once and rebounds with a papery `poff`.
- Afraid: narrows body, closes crown, tucks fringe.
- Affectionate: rests its side against the player or another creature.
- Tired: lower body spreads into a soft cushion.
- Sick or stressed: delayed rebound, uneven posture, no grotesque discoloration.
- Determined: lowers center of mass and grips substrate.

### Unique visual hook

Sporeling's sneeze is both expression and locomotion. When surprised, it puffs backward and rolls a short distance, then stares at its new location as though the movement was not intentional.

### Size and movement

Sporeling moves through:

- wobbling contractions;
- short controlled rolls;
- tiny pulls from the hyphal fringe;
- recoil from a spore puff;
- sliding into shallow moss or prepared bedding.

It cannot walk, jump deliberately, fly, float, or extend pseudopods. Movement should feel slightly clumsy but never helpless.

## Care profile

- Preferred foods: prepared fruit pulp, soft fungal mash, mild root broth, and small moisture-rich nutrient portions.
- Disliked foods: dry hard pieces, strongly acidic items, and oversized servings.
- Preferred training: gentle rolling targets, balance cushions, scent-following at very short range, and calm response exercises.
- Rest preference: shallow moss nest or fibrous bedding shielded from direct airflow.
- Habitat preferences: moderate humidity, shade, calm air, and nearby natural textures.
- Care risks: rough impact, overwatering, strong airflow during sleep, excessive handling, very dry bedding, or repeated loud surprises.

Overwatering is not good care. Sporeling needs breathable moisture rather than standing water or constant wetness.

### High-bond behaviour

At high bond, Sporeling:

- turns away before sneezing so it does not dust the player;
- deliberately rolls into the player's interaction point;
- sleeps with part of its fringe touching a trusted resident;
- uses one quiet puff as a greeting;
- allows itself to be relocated without tucking the fringe.

### Stress behaviour

Stress causes repeated dry sneezes, poor grip, over-compression, hiding beneath scenery, or refusing to face open space. It must not become aggressive, rotten, infected, or visually corrupted.

## Production notes

- Full illustration: three-quarter neutral pose with fringe visible and crown patch readable.
- Turnaround: front, side, back, top, compressed, rolling, and sleeping shapes.
- Portrait: large eyes and crown patch; preserve pear body edge in crop.
- Silhouette icon: one pear body with slightly ragged lower fringe.
- Habitat animations: wobble, lean, soft roll, moss nestle, food approach, greeting puff, startled puff, sleep spread, and high-bond contact.
- Battle animations: Dust Sneeze, recoil roll, Fringe Grip, hit compression, recovery rebound, and defeat sleep-like collapse.
- VFX: matte cream grains with short lifetime; no sparkle, poison green, pixel blocks, or magical sigils.
- Audio palette: soft paper `poff`, compressed cushion squeak, dry seed rattle, and tiny fibrous scrape.
- Mobile-readability risks: fringe disappearing and crown patch looking like a hole; simplify both into strong value shapes.
- Complexity risks: adding limbs, cap, eyebrows, animal ears, too many pores, or excessive facial markings.
- Animation budget: intentionally low and reusable; body deformation carries most expression.

### Signature technique

**Dust Sneeze** — Sporeling compresses, releases a harmless cream cloud through its crown patch, briefly lowers nearby accuracy, and rolls backward from the recoil.

The cloud is not toxic and should not be described as disease, infection, or mold contamination.

### Rejected directions

- Classic red mushroom cap with a small face.
- Limbed baby version of Mosscap or Rootkin.
- Floating spore orb.
- One-eyed puffball.
- Constantly coughing sick creature.
- Wet slime body leaving mold behind.
- Explosive spore attacks that imply lethal infection.

### Approval criteria

The final design must:

1. be readable as a Fresh/Baby stage at a glance;
2. create affection through movement and timing rather than accessories;
3. remain anatomically neutral before Hyphlet and the four Rookie routes;
4. communicate fungal inspiration without a cap-and-stem silhouette;
5. make Dust Sneeze charming and useful without framing spores as disease.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Hyphlet

- Stable key: species.hyphlet
- Stage: In-Training
- Canonical record: ../creatures/hyphlet.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A round In-Training creature with a low folded hood, four sturdy root-toes, large attentive eyes, and a trailing sensory fan that contains four still-unresolved ecological futures.

### Silhouette and proportions

- Standing shoulder height: approximately 29 cm.
- Body length excluding fan: approximately 38 cm.
- Fan length when gathered: approximately 20 cm.
- Fan spread during sensing or sleep: up to 48 cm wide.
- Approximate mass: 3.5 kg.
- Primary silhouette: forward-tilted rounded body on four low rootlike limbs.
- Secondary silhouette: one low hood fold over the upper back and one trailing fan.
- Head and torso remain one continuous mass; there is no separate animal neck or mushroom stem.

Hyphlet should look stable enough to crawl over rough ground but young enough that the limbs seem newly organized. The front pair are slightly longer and more tactile; the rear pair provide short bursts of traction.

### Anatomy

#### Body

The body is a soft rounded wedge with a firmer underside. Its front slopes into the face without forming a muzzle. The rear narrows where the sensory fan emerges.

#### Folded hood

A low asymmetrical fold begins above the eyes and sweeps backward over one side of the body. It:

- protects the porous dorsal surface;
- channels moisture toward the limbs and fan;
- lifts slightly during curiosity;
- flattens during speed or fear;
- never reads as a mushroom hat, animal ear, cape, leaf, or armor plate.

#### Eyes

Two large paired eyes sit forward and slightly apart. They retain Sporeling's seed-dark color but gain clearer pupils and stronger directional focus. There are no eyebrows; hood angle and eye shape carry expression.

#### Rootlike limbs

Hyphlet has four short limbs ending in broad split toes. Each foot has:

- two strong outer gripping lobes;
- one soft central sensory pad;
- a few retractable hyphal threads visible only during sampling.

The limbs are living fungal-root tissue, not wood, plant roots, tentacles, cables, hooves, or conventional paws.

#### Trailing hyphal fan

The fan is formed from six to eight broad sensory cords that subdivide only near their ends. It:

- gathers into one tassel while moving quickly;
- spreads flat across substrate while resting or surveying;
- samples moisture, minerals, scent traces, and recently disturbed material;
- leaves a temporary dry or damp contact pattern but no permanent slime trail;
- can brace against wind and minor forced movement.

The fan is the strongest family hook and must remain readable without drawing hundreds of hairs.

### Materials and surface treatment

- Main body: matte ivory fungal tissue with slight fibrous grain.
- Hood upper surface: dry tan velvet with subtle growth folds.
- Hood underside: pale porous cream.
- Limbs: denser rootlike fiber with soft pads.
- Fan: bundled flexible hyphae with faint translucent edges near the tips.
- Small moss traces may collect temporarily after exploration but are not permanent anatomy.

Avoid fur, bark skin, wet slime, leaf clothing, hard shell, exposed veins, or decorative glowing lines.

### Color strategy

- Body: warm ivory.
- Hood: biscuit tan with muted peat-brown edge.
- Underside: pale cream.
- Eyes: deep seed brown with warm amber reflection.
- Foot pads: clay beige.
- Fan: off-white fading to muted gray-green at the ends.
- Temporary environmental stains may appear but should not become permanent branch colors yet.

Hyphlet remains chromatically neutral enough to transition into four visually distinct Rookies.

### Face and emotional readability

Required states:

- Neutral: hood relaxed, fan gathered loosely, body angled forward.
- Curious: hood lifts, eyes focus, front foot touches first, fan begins opening.
- Happy: body performs a small full-length ripple and fan curls inward.
- Hungry: repeatedly samples the feeding area and looks back toward the player.
- Affectionate: places one fan edge beneath or beside a trusted partner.
- Alert: body lowers, fan spreads behind, all four feet grip.
- Frustrated: fan repeatedly touches the same surface and retracts sharply.
- Afraid: hood flattens, limbs pull close, fan wraps partly around the rear.
- Tired: body rests directly on the ground while the fan spreads underneath.
- Sick or stressed: weak fan coordination and delayed moisture response rather than grotesque decay.
- Determined: front limbs widen, eyes narrow slightly, hood points backward.

### Unique visual hook

Hyphlet **tastes the world by laying its external nervous-and-feeding fan across it**. Its thinking is visible as a sequence of branching contact patterns rather than as screens, symbols, or magical scans.

### Size and movement

Hyphlet uses:

- low alternating crawl;
- careful front-foot probing;
- short rear-limb push;
- one small elastic hop over gaps;
- sideways shuffle when protecting the fan;
- fan-assisted anchoring on slopes;
- slow body ripple through very narrow spaces.

It cannot sprint like a mammal, swing from roots, float on spores, or liquefy its entire body. Those possibilities belong to later branch specialization.

## Care profile

- Preferred foods: varied prepared fruit, root, fungal, mineral, and plant-derived meals in small balanced portions.
- Disliked foods: monotonous repeated meals, very dry pieces, and excessive rich compost-like feed.
- Preferred training: substrate identification, gentle obstacle routes, scent and moisture comparison, short carrying tasks, and safe gap crossing.
- Rest preference: breathable ground with one section of mixed texture and room to spread the fan.
- Habitat preferences: access to soil, wood, stone, roots, moss, and controlled open airflow.
- Care risks: unchanging environment, tangled fan, stagnant wet bedding, excessive jumping drills, forcing contact with irritating material, and moving it before surveying is complete.

Good care should expose Hyphlet to meaningful variety without overwhelming it. Constant environmental change creates stress rather than automatically favoring Plasmire.

### High-bond behaviour

At high bond, Hyphlet:

- allows the player to touch the outer edge of its fan;
- uses Thread Taste on new food before offering it to another resident;
- maps a short safe route between the player's common interaction points;
- sleeps with one fan cord touching a trusted partner;
- returns to the location of a positive shared memory;
- signals a discovered hazard with two quick ground taps.

### Stress behaviour

Stress appears as compulsive resampling, fan tangling, refusal to cross previously unsafe ground, hoarding moisture under the hood, or repeated short hops without exploration. It must not be framed as fungal infection, madness, or corruption.

## Production notes

- Full illustration: three-quarter low crawl with one front foot sampling and fan partly spread.
- Turnaround: front, side, back, top, hood lifted, hood flattened, fan gathered, fan spread, sleeping underside, and foot-pad close-up.
- Portrait: face, hood fold, and one visible fan edge; do not crop into a generic mushroom head.
- Silhouette icon: rounded forward body, four low limbs, swept hood, and one broad trailing fan.
- Habitat animations: sample soil, sample stone, follow moisture, inspect roots, gather fan, spread fan, sleep contact, object rearrangement, dew collection, short hop, and route tracing.
- Battle animations: Thread Taste, Root Brace, Moisture Draw, Soft Fold, hit reaction protecting the fan, forced movement, recovery, and defeat rest.
- Branch foreshadowing: four optional animation clusters selected by accumulated evidence, not permanent anatomy swaps.
- VFX: contact traces, displaced dust, darkened moisture paths, and subtle spore grains; no scan grids, route lines, icons, or holograms.
- Audio palette: soft root scrape, fibrous brush, damp soil compression, low wooden tap, and quiet papery puff.
- Mobile-readability risks: fan becoming hair-like noise, four feet merging, hood appearing as a hat, and eyes being hidden by the body angle.
- Complexity risks: showing all four route traits simultaneously, adding leaves or flowers, or making the fan too anatomically elaborate.
- Required readability test: players must distinguish Hyphlet from Mosscap, Rootkin, Puffskip, and Plasmire silhouettes even in grayscale.

### Signature technique

**Thread Taste** — Hyphlet spreads its fan across the ground and identifies nearby food, moisture, hazards, recently traveled routes, and hidden changes in substrate.

In combat this may reveal traps, reduce concealment, mark safe movement tiles, or improve the next terrain-related action. It should not display a holographic map.

### Rejected directions

- Tiny mushroom person with root feet.
- Salamander body with a fungal cape.
- Four differently colored limbs representing future branches.
- Permanent moss, orchid, spore cannon, and slime network all visible at once.
- Glowing mycelial circuit fan.
- Conventional cap-and-stem head.
- Puppy-like gait and muzzle.
- Horrific parasite or decomposing juvenile.

### Approval criteria

The final design must:

1. remain clearly In-Training rather than a miniature Rookie;
2. communicate four route potentials primarily through behavior;
3. make the hood, limbs, and fan function as one biological system;
4. remain expressive and partner-friendly without animal-mascot shortcuts;
5. show environmental sensing physically, without digital scanning effects;
6. preserve strong visual continuity from Sporeling while enabling four genuinely different Rookie anatomies.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Mosscap

- Stable key: species.mosscap
- Stage: Rookie
- Canonical record: ../creatures/mosscap.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A low hyrax-toad-like Rookie with a warm face, powerful gripping feet, and a layered living mantle that functions as reservoir, shelter, and soft defensive structure.

### Silhouette and proportions

- Shoulder height: approximately 48 cm.
- Body length: approximately 76 cm.
- Mantle width when relaxed: approximately 58 cm.
- Mantle width when fully opened: approximately 82 cm.
- Approximate mass: 28 kg when normally hydrated.
- Primary silhouette: low broad quadruped with a large rounded head and compact heavy torso.
- Secondary silhouette: two dominant mantle shelves and one smaller rear fold creating an uneven stepped backline.
- The body sits close to the ground but should not drag its underside during ordinary movement.

Mosscap's weight is concentrated through the shoulders and front half. The rear remains muscular enough for climbing and short defensive lunges. Its silhouette should read as a living shelter before it reads as an armored animal.

### Anatomy

#### Head and torso

The head is broad and merges into the chest through a short muscular neck fold. It has:

- two large forward-side eyes with clear pupils;
- a wide soft mouth suited to crushing fruit, tubers, and fungal food;
- no beak, muzzle, tusks, external nose, or visible gills;
- two small pressure-sensitive folds behind the eyes that resemble rounded ears only in silhouette.

The torso is deep and compact. Its sides contain flexible storage tissue that subtly expands after drinking but never becomes balloon-like.

#### Layered mantle

The mantle is formed from two broad flexible shelf structures growing continuously from the shoulder girdle and one shorter rear layer. Each shelf has:

- dry velvety upper tissue that sheds dirt;
- a pale porous underside that absorbs condensation;
- shallow capillary grooves directing water toward internal reservoirs;
- soft reinforced edges capable of folding around an ally;
- limited independent movement controlled by body muscles.

The mantle is not a shell. It bends, compresses, heals, changes angle, and visibly breathes with the creature. It cannot be removed and must never appear worn like clothing.

#### Moss grooves

Permanent moss appears only in a few protected channels between mantle layers. It should:

- remain short and cushion-like;
- respond to hydration and season;
- host tiny harmless invertebrates in wild individuals;
- never cover the entire creature;
- never become a decorative lawn, shrub, or miniature forest.

The moss is a partner microhabitat, not the creature's fur.

#### Limbs and feet

Mosscap has four powerful low limbs.

- Forelimbs are broad and slightly bowed, optimized for bracing and slow climbing.
- Rear limbs are compact and muscular, capable of one strong push or short jump.
- Each foot ends in four thick gripping pads arranged around a softer central moisture-sensing pad.
- The toes spread on wet stone and compress on dry ground.

The feet should combine fungal tissue and amphibian-like adhesion without looking like human hands, hooves, claws, or suction cups.

#### Moisture reservoirs

Two internal reservoirs sit beneath the shoulder shelves. They are not visible sacs or glowing cores. Hydration is communicated through:

- slightly fuller body sides;
- darker mantle grooves;
- slower, heavier movement;
- droplets collecting at the porous undersides;
- the sound of faint internal sloshing during a hard landing.

### Materials and surface treatment

- Main skin: matte warm-beige tissue with fine granular texture.
- Mantle upper side: peat-brown velvet with ochre growth rings.
- Mantle underside: porous cream with small irregular channels.
- Moss grooves: muted olive and gray-green.
- Foot pads: clay brown with damp satin sheen.
- Eye surface: deep seed brown with amber catchlight.

Avoid conventional fur, reptile scales, hard turtle shell, bark armor, dripping slime, glossy plastic, or densely detailed moss strands.

### Color strategy

- Main body: warm beige and muted stone tan.
- Mantle: peat brown with dark umber outer edges.
- Porous undersides: pale cream.
- Moss: subdued olive, never bright emerald.
- Eyes: deep brown with warm amber reflection.
- Optional individual accents: rust, gray lichen, dusty gold, or pale clay around mantle grooves.

The palette should make Mosscap feel warm and earthy, not swamp-green or toxic.

### Face and emotional readability

Required states:

- Neutral: mantle half-relaxed, broad attentive eyes, body settled evenly.
- Curious: head lowers, pressure folds tilt forward, front foot tests the ground.
- Happy: eyes soften, mantle edges lift, and stored droplets tremble beneath the shelves.
- Affectionate: shifts close and raises one mantle edge to invite contact.
- Protective: body turns sideways, feet widen, mantle opens toward the threatened ally.
- Determined: head lowers between shoulders and front pads press flat.
- Frustrated: folds mantle too tightly and gives one heavy ground tap.
- Afraid: crouches beneath its own shelves, leaving only eyes and front feet visible.
- Tired: lowers the torso fully and rests its chin on folded forelimbs.
- Sick or stressed: poor capillary response, dry moss grooves, uneven mantle folding, and reluctance to uncover the underside.
- Defeated: mantle forms a loose dome over the body rather than cracking or decaying.

### Unique visual hook

Mosscap's back is a **living foldable shelter**, not armor. It can collect dew, shade another creature, soften falling debris, and become a temporary sleeping alcove while remaining visibly part of a warm expressive partner.

### Size and movement

Mosscap moves through:

- steady four-beat walking;
- deliberate stone-to-stone climbing;
- short heavy rear-leg pushes;
- sideways protective shuffling;
- full-body bracing against impact;
- slow sliding descent on wet slopes while mantle edges stabilize balance;
- one compact defensive lunge, never sustained sprinting.

It is slower than the other Underbloom Rookies but should not appear sluggish or incapable. On difficult terrain it often arrives first because it rarely slips, tires, or abandons a route.

## Care profile

- Preferred foods: water-rich fruit, tender roots, soft fungal meals, soaked grains, and balanced mineral supplements.
- Disliked foods: very salty food, repeated dry meals, overly rich compost-like feed, and oversized portions.
- Preferred training: endurance walking, balance on wet stone, controlled bracing, carrying light loads, shelter timing, and slow hill climbing.
- Rest preference: shaded breathable substrate with a firm dry center and humid edges.
- Habitat preferences: moss beds, stone ledges, planters, deadwood, controlled mist, and access to smaller residents or shelter objects.
- Care risks: forced speed drills, constant heat, chronic saturation, dirty mantle grooves, carrying excessive weight, and never being allowed to finish a protective behavior.

Mosscap needs moisture but should not be kept permanently wet. Alternating collection and drying cycles are essential to healthy mantle function.

### High-bond behaviour

At high bond, Mosscap:

- raises one mantle layer so the player can shelter beneath it;
- saves the first clean dew gathered after waking for another resident;
- positions itself between the player and sudden weather or noise;
- allows careful cleaning of the porous underside;
- sleeps with one shelf resting lightly against a trusted partner;
- remembers the player's preferred resting location and prepares it before sleep.

### Stress behaviour

Stress appears as refusing to unfold, hoarding moisture, sleeping in doorways, blocking other residents from shared shelter, scraping moss grooves excessively, or remaining braced when no danger is present.

The design must distinguish healthy caution from shutdown. A stressed Mosscap is still capable of recovery and must never be depicted as moldy, rotten, or permanently withdrawn.

## Production notes

- Full illustration: three-quarter stance with one mantle edge lifted and clean droplets visible beneath it.
- Turnaround: front, side, back, top, mantle closed, half-open, fully sheltering, hydrated profile, dry profile, and foot-pad close-up.
- Portrait: broad face, one pressure fold, and stepped mantle silhouette; avoid a generic frog or rodent crop.
- Silhouette icon: low head, powerful front limbs, and two clearly stepped mantle shelves.
- Habitat animations: dew collection, planter shelter, resident cover, moss grooming, stone climbing, shared rest, leak detection, and high-bond invitation.
- Battle animations: Dew Mantle, Shelf Guard, Stonehold, Capillary Draw, hit reaction while protecting, dry-state reaction, recovery, and defeat dome.
- VFX: natural droplets, fine mist, compressed moss, displaced dust, and slight darkening of hydrated tissue; no healing symbols or glowing rings.
- Audio palette: soft wet leather fold, porous drip, stone pad contact, low chest hum, and hollow wood tap.
- Mobile-readability risks: mantle appearing as a shell, face disappearing beneath shelves, moss becoming noise, and hydration states being too subtle.
- Complexity risks: too many shelf layers, miniature plants, excessive insects, detailed pores, or permanent water effects.
- Required readability test: silhouette must remain distinct from a turtle, frog, and generic moss-covered quadruped.

### Signature technique

**Dew Mantle** — Mosscap opens its layered back, channels stored droplets across the pale undersides, and releases a cooling restorative veil over nearby allies.

Possible effects:

- restores a moderate amount over time;
- reduces Burn or Heat buildup;
- creates brief soft cover;
- becomes weaker when Mosscap is dry;
- gains additional utility on humid or planted terrain.

### Rejected directions

- Turtle with a moss-covered mushroom shell.
- Giant frog with a shelf fungus backpack.
- Permanent miniature garden growing on its back.
- Armored creature whose mantle behaves like metal plates.
- Water-element mascot with blue skin and bubbles.
- Sad, sleepy, or unintelligent default expression.
- Immobile support creature incapable of independent combat.
- Glowing healing spores or visible liquid tank.

### Approval criteria

The final design must:

1. read as an emotionally expressive Rookie partner at small scale;
2. make the mantle visibly flexible, living, and anatomically integrated;
3. communicate moisture storage without a visible tank, core, or digital meter;
4. remain sturdy and capable without becoming a turtle, frog, or armored mammal;
5. support shelter, climbing, guarding, and restorative animation within production budget;
6. preserve a clear path toward four different Champion adaptations.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Rootkin

- Stable key: species.rootkin
- Stage: Rookie
- Canonical record: ../creatures/rootkin.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A long-bodied Rookie with split digging foreclaws, a root-brush tail, and visible side nodules that turns gardening, sharing, and consent-based linking into an active support style.

### Silhouette and proportions

- Shoulder height: approximately 36 cm.
- Nose-to-tail length: approximately 92 cm.
- Torso length excluding head and tail: approximately 50 cm.
- Approximate mass: 16 kg.
- Primary silhouette: long low flexible torso with enlarged forequarters and tapered rear.
- Secondary silhouette: two broad split foreclaws, four forward root feelers, and a blunt brush tail.
- The backline forms a shallow wave rather than the straight cylinder of a mustelid.

Rootkin should look able to dig, climb through root systems, carry objects, and stand briefly upright to inspect plants. It must not look fragile, serpentine, or dependent on burrowing for every action.

### Anatomy

#### Head

The head is short and wedge-shaped but has no conventional animal muzzle. It includes:

- two large lateral-forward eyes with focused pupils;
- a soft horizontal feeding fold beneath the eyes;
- four root feelers emerging from reinforced cheek tissue;
- no external nose, whisker pads, teeth display, or mammalian ears;
- two small ventilation folds behind the eyes that flatten during digging.

The face should read as attentive and capable rather than rodent-like.

#### Root feelers

Four flexible feelers extend from the cheeks: two longer lower feelers and two shorter upper feelers. They:

- press into soil and root surfaces;
- detect moisture, mineral gradients, plant stress compounds, and compatible exchange tissue;
- curl inward during rest;
- touch an ally only after consent at high bond;
- cannot function as cables, hands, weapons, or decorative whiskers.

Their ends are soft and slightly flattened, like living root tips rather than wires.

#### Foreclaws

The forelimbs end in broad digging structures divided into three living prongs:

- two firm outer prongs move soil and brace the body;
- one softer inner prong handles roots and delicate material;
- the palm contains a porous exchange pad;
- prongs retract partly beneath one another during ordinary walking.

They should not resemble metal tools, mole claws copied literally, or human hands.

#### Hind limbs

The rear limbs are smaller but strong enough to push through packed substrate. Each foot has four fibrous toes suited to traction rather than excavation.

#### Exchange nodules

Three paired nodules run along the rib sides. They are integrated swellings beneath semi-translucent matte tissue. They:

- fill modestly when Rootkin carries excess water or nutrients;
- flatten after successful transfer;
- pulse through slow muscular compression, not light;
- vary slightly in size between individuals;
- become uncomfortably swollen if resources are hoarded.

The nodules must never appear as batteries, tanks, buttons, gems, or glowing status indicators.

#### Root-brush tail

The tail is thick at the base and ends in a fan of short flexible root fibers. Rootkin uses it to:

- close loose tunnels;
- smooth disturbed soil;
- spread compost or mineral powder;
- brace during upright inspection;
- communicate irritation through sharp sweeping motions.

It is not fur, a plant root dragged behind the body, or a broom accessory.

### Materials and surface treatment

- Main body: matte fibrous tissue with subtle lengthwise grain.
- Foreclaws: dense clay-stained root material.
- Feelers: smooth pale root-tip tissue with moist satin ends.
- Nodules: slightly softer muted-jade or ochre tissue under thin skin.
- Tail brush: bundled root fibers with soil-dark tips.
- Underside: warm cream with small porous exchange patches.

Avoid mammalian fur, bark plates, exposed veins, translucent plastic sacs, metal claws, cable texture, or leaf decoration.

### Color strategy

- Main body: root ivory and walnut brown.
- Forelimbs and lower legs: clay red-brown.
- Feelers: pale cream fading to muted gray-green tips.
- Nodules: subdued jade, ochre, or pale amber depending on individual resource preference.
- Eyes: dark soil brown with olive reflection.
- Tail brush: warm beige with earth-dark ends.

The nodules may change saturation slightly with resource type, but never glow or use bright game-interface colors.

### Face and emotional readability

Required states:

- Neutral: feelers loosely forward, nodules flat, foreclaws tucked.
- Curious: upper feelers rise while lower feelers test the ground.
- Happy: body arches slightly, tail brush makes one soft sweep, nodules relax.
- Helpful: foreclaws present a resource while feelers wait rather than attaching immediately.
- Affectionate: rests cheek feelers beside the player or another creature without linking.
- Determined: foreclaws spread, body lowers, tail braces.
- Frustrated: rapidly sorts nearby loose material into unnecessary piles.
- Afraid: curls feelers beneath the jaw and protects nodules with the forelimbs.
- Tired: coils into a loose crescent around its own tail brush.
- Sick or stressed: uneven nodule swelling, dry feeler tips, repeated digging without purpose, or refusal to release stored resources.
- Defeated: lies along the ground with all feelers retracted and nodules flattened.

### Unique visual hook

Rootkin visibly carries **limited shared resources in paired living nodules**, but the most important gesture is that its feelers pause and ask before establishing a link.

### Size and movement

Rootkin uses:

- flexible low running;
- alternating foreclaw digging;
- rear-limb pushing through loose substrate;
- short upright inspection supported by the tail;
- side-to-side root weaving;
- careful backward movement while closing a tunnel;
- fast curved movement around allies rather than straight charges.

It can fight on open ground and must not be animated only inside tunnels.

## Care profile

- Preferred foods: tubers, roots, mineral-rich vegetables, balanced fungal meals, soaked grains, and modest fruit portions.
- Disliked foods: extremely sweet meals, repeated nutrient concentrates, overly salty feed, and food presented without enough water.
- Preferred training: digging channels, moving measured resources, plant-care tasks, linked support practice, soil aeration, and route maintenance.
- Rest preference: shallow breathable burrow or curved root bed with room to coil.
- Habitat preferences: living plants, mixed soil, irrigation objects, composting stations, root structures, and residents willing to participate in exchange.
- Care risks: isolation, sterile flooring, constant emergency tasks, excess nodule filling, forced linking, and rewarding self-depletion as ideal support behavior.

Rootkin needs opportunities to help, but also explicit periods in which nothing needs fixing.

### High-bond behaviour

At high bond, Rootkin:

- presents a feeler and waits for permission before linking;
- reserves one nodule pair for emergency support rather than filling every available space;
- returns borrowed resources after a temporary transfer;
- helps prepare food without redistributing portions unasked;
- maintains a small preferred plant beside the player's interaction point;
- uses the tail brush to clear soil from the player's path.

### Stress behaviour

Stress appears as compulsive digging, swollen hoarding nodules, linking without waiting, moving every resource into one central pile, draining its own reserves to dangerous levels, or refusing to rest while any task remains visible.

Recovery should teach boundaries and sustainable exchange, not punish generosity.

## Production notes

- Full illustration: three-quarter pose beside exposed roots, one foreclaw moving soil and one feeler awaiting contact.
- Turnaround: front, side, back, top, upright inspection, digging pose, feelers extended and curled, empty and filled nodule profiles, and tail-brush close-up.
- Portrait: focused face with all four feelers readable; avoid cropping it into a whiskered mammal.
- Silhouette icon: long curved body, enlarged split foreclaws, cheek feelers, and blunt fan tail.
- Habitat animations: soil aeration, watering, root inspection, tunnel closure, resource sorting, consent pause, plant care, and stress overwork.
- Battle animations: Mutual Draw, Nodule Share, Root Furrow, Balanced Burden, interrupted link, harmful-link recoil, recovery, and defeat coil.
- VFX: moved soil, natural moisture darkening, slight nodule compression, root contact, and exchanged particles represented as physical droplets or grains; no energy beams or interface arrows.
- Audio palette: soft soil scrape, fibrous stretch, hollow nodule compression, root-brush sweep, and gentle contact taps.
- Mobile-readability risks: feelers appearing as cables, nodules becoming buttons, long body reading as ferret, and foreclaws merging into hands.
- Complexity risks: showing multiple resource colors simultaneously, excessive translucent anatomy, too many root strands, or literal plant growth from the body.
- Required readability test: silhouette must remain distinct from a mole, ferret, lizard, and robotic utility creature.

### Signature technique

**Mutual Draw** — Rootkin establishes a short living link with one consenting ally and redistributes a controlled portion of healing, energy, or negative buildup between them.

Possible effects:

- moves excess healing toward an injured ally;
- shares energy cost across two participants;
- prevents one ally from reaching a dangerous status threshold;
- becomes risky if Rootkin links to an unknown harmful condition;
- requires proximity and may be interrupted.

### Rejected directions

- Mole with glowing root whiskers.
- Ferret carrying seed pods as batteries.
- Plant creature with leaves growing from every joint.
- Robotic gardener with shovel claws.
- Universal forest-internet creature capable of remote omniscience.
- Support servant that exists only to refill stronger allies.
- Permanent tubes visibly connecting it to other residents.
- Self-sacrificing personality treated as ideal care.

### Approval criteria

The final design must:

1. read as an active, capable Rookie rather than a utility tool or pet gardener;
2. make feelers, foreclaws, nodules, and tail part of one coherent exchange anatomy;
3. communicate resource movement without cables, light beams, tanks, or interface colors;
4. preserve emotional readability and consent through clear physical gestures;
5. support digging, linking, carrying, open-ground combat, and social Habitat animation;
6. enable five distinct Champion routes without becoming visually overloaded.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.
## Puffskip

- Stable key: species.puffskip
- Stage: Rookie
- Canonical record: ../creatures/puffskip.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A playful Rookie with a compact forward body, powerful folded hind limbs, and a living puffball chamber that stores pressure for controlled leaps rather than explosive attacks.

### Silhouette and proportions

- Crouched height: approximately 43 cm.
- Body length including chamber: approximately 67 cm.
- Fully extended height during a vertical leap: approximately 92 cm.
- Approximate mass: 13 kg.
- Primary silhouette: small forward chest and head flowing into one large rounded rear chamber.
- Secondary silhouette: two long folded hind limbs, short stabilizing forelimbs, paired cheek fans, and one thin balancing tail ending in a dry cup fold.
- The rear chamber forms the actual posterior torso, not a backpack or detachable sac.

At rest, Puffskip should resemble a compact spring held under tension. The silhouette becomes longer and lighter only during launch.

### Anatomy

#### Head and forward body

The head is a short rounded wedge integrated into the chest. It includes:

- two large forward-side eyes with broad pupils;
- a small flexible feeding fold beneath the eyes;
- no mammalian muzzle, external nose, beak, or visible teeth;
- two cheek membranes extending backward and downward;
- a slightly porous brow surface inherited from Hyphlet's hood.

The front torso is narrow enough to steer in the air but strong enough to absorb a forelimb landing.

#### Cheek fans

Each cheek fan has three broad flexible lobes. They:

- angle independently to read airflow and pressure changes;
- flatten against the neck during launch;
- open during gliding corrections and social display;
- tremble before bad weather;
- never function as ears, wings, petals, gills, feathers, or radio antennae.

Their edges are dry and papery while the base remains soft and muscular.

#### Rear spore chamber

The rounded posterior chamber contains elastic layered tissue and a protected spore-producing interior. It:

- compresses slightly when the hind limbs fold;
- expands during inhalation and recovery;
- releases small amounts of dry spores through two side pores near the rear, never one cannon opening;
- helps distribute impact across the torso;
- visibly deflates during exhaustion or sleep;
- cannot safely remain fully pressurized for long periods.

The chamber must look warm, living, and integrated. It must not resemble a bomb, balloon, engine, backpack, seed pod accessory, or transparent tank.

#### Hind limbs

Puffskip has two long hind limbs folded into a double curve along the chamber.

- The upper segment is thick and close to the body.
- The lower segment is long and fibrous.
- Each foot ends in three wide landing pads with flexible edges.
- A soft heel cushion compresses on landing and protects the chamber.
- The limbs can produce repeated moderate jumps but require pauses between maximum launches.

The anatomy should feel original rather than copied from a rabbit, kangaroo, frog, or jerboa.

#### Forelimbs

The short forelimbs have three blunt gripping digits. They stabilize landings, climb low obstacles, carry light objects, and help Puffskip crawl when the chamber is exhausted.

#### Balance tail

A thin flexible tail emerges from beneath the chamber and ends in a shallow dry cup fold. It:

- corrects rotation in the air;
- samples wind direction;
- catches a tiny amount of loose spore dust;
- curls around the chamber during sleep;
- cannot spray, stab, grip like a hand, or function as a fuse.

### Materials and surface treatment

- Forward body: matte warm-cream tissue with fine fibrous grain.
- Chamber: soft biscuit-tan puffball material with subtle radial compression lines.
- Cheek fans: thin dusty-coral membrane with pale porous undersides.
- Hind limbs: denser ochre fungal fiber with clay-colored joints.
- Landing pads: muted brown elastic tissue with slight satin finish.
- Tail cup: dry papery beige with darker edge.

Avoid fur, feathers, rubber texture, glossy balloon skin, exposed muscle springs, metal joints, leaf wings, or cartoon smoke effects.

### Color strategy

- Main body: warm cream.
- Chamber: biscuit beige and golden tan.
- Compression lines: muted ochre.
- Cheek fans: dusty coral, dry rose, or pale rust.
- Limb joints and pads: clay brown.
- Eyes: deep brown with golden reflection.
- Spores: cream, pale tan, or soft gray depending on substrate.

The palette should feel sun-warmed and natural, not fiery, electric, or candy-colored.

### Face and emotional readability

Required states:

- Neutral: crouched posture, cheek fans half-open, chamber softly rounded.
- Curious: front body rises, fans turn independently, tail cup points toward airflow.
- Happy: performs two small hops and releases one tiny harmless puff.
- Affectionate: matches another creature's pace instead of racing ahead.
- Excited: chamber expands, hind limbs tighten, eyes widen, fans open fully.
- Embarrassed: crouches low after a failed landing and emits an involuntary dust puff.
- Protective: circles an ally and creates a visible safe movement route.
- Determined: fans flatten, eyes focus, forelimbs tuck, hind pads spread.
- Afraid: chamber partially deflates and the tail wraps around it.
- Tired: lies with hind limbs unfolded and chamber broad against the ground.
- Sick or stressed: uneven chamber pressure, uncontrolled small puffs, poor fan coordination, or repeated jumps without full landing recovery.
- Defeated: rests on one side with the chamber fully depressurized, not burst or torn open.

### Unique visual hook

Puffskip's body behaves like a **living landing-and-dispersal system**: every successful landing compresses the rear chamber, which powers controlled movement and releases a measured trail for anything following behind.

### Size and movement

Puffskip uses:

- repeated low bounding;
- high single jumps after a visible crouch;
- wall-assisted redirection;
- cheek-fan steering;
- forelimb-first emergency landing;
- short crawling when tired;
- sideways hops around hazards;
- tail-assisted rotation correction.

It cannot fly, hover, glide for long distances, or fire itself continuously. Movement must preserve weight, fatigue, landing risk, and environmental interaction.

## Care profile

- Preferred foods: seeds, fruit, light fungal meals, soaked grains, tender shoots, and modest mineral snacks.
- Disliked foods: heavy oily meals, oversized portions, extremely dry powder, and repeated high-sugar feed.
- Preferred training: controlled jumping, obstacle routing, landing accuracy, wind reading, short scouting, and carrying light seeds or messages.
- Rest preference: open but sheltered platform with soft landing substrate and room to unfold the hind limbs.
- Habitat preferences: airflow corridors, ramps, elevated safe platforms, clearing edges, leaf litter, and multiple reachable routes.
- Care risks: confinement, overfeeding, slippery hard landings, forced maximum jumps, strong fans during sleep, and treating every spore release as a performance.

Puffskip requires both activity and deliberate low-intensity recovery. A larger number of reckless jumps should never automatically count as better training.

### High-bond behaviour

At high bond, Puffskip:

- matches the player's walking speed without repeated prompting;
- demonstrates a route before asking another creature to follow;
- waits at every landing point until the player acknowledges it;
- turns cheek fans toward the player during shared rest;
- chooses lower safe jumps when carrying a fragile object;
- remembers and avoids locations where the player previously stumbled.

### Stress behaviour

Stress appears as repeated launch crouches without jumping, uncontrolled dust release, compulsive racing, refusing to walk, hiding failed landings, chamber overpressure, or exhausting itself by attempting the same route without adjustment.

Care should reward safe iteration and recovery rather than maximum height or constant activity.

## Production notes

- Full illustration: three-quarter launch-ready crouch with one cheek fan reading wind and chamber visibly integrated into the torso.
- Turnaround: front, side, back, top, crouched, fully extended, chamber inflated and deflated, cheek fans open and closed, tail cup close-up, and landing-pad close-up.
- Portrait: face, cheek fans, and front edge of chamber; avoid rabbit-ear or frog-head framing.
- Silhouette icon: small front body, large integrated rear chamber, folded hind limbs, cheek fans, and thin cup tail.
- Habitat animations: airflow testing, low bounce, high jump, safe landing, route waiting, seed carrying, deflated sleep, failed landing, and pace matching.
- Battle animations: Burstbound, Soft Landing, Crosswind Kick, Trail Puff, Second Bounce, chamber overpressure, interrupted launch, recovery, and defeat deflation.
- VFX: physical dust, dry spores, compressed air disturbance, falling leaves, and landing debris; no rocket trails, speed grids, glowing path arrows, or explosion effects.
- Audio palette: soft chamber thump, papery puff, elastic fiber creak, landing-pad slap, leaf scatter, and short breathy trill.
- Mobile-readability risks: chamber appearing detachable, hind limbs resembling rabbit legs, cheek fans merging into ears, and tail cup reading as a fuse.
- Complexity risks: too many spore pores, excessive stretch distortion, permanent dust cloud, or showing unrealistic full-flight poses.
- Required readability test: silhouette must remain distinct from rabbits, frogs, kangaroos, bomb mascots, and jet-powered creatures.

### Signature technique

**Burstbound** — Puffskip compresses its rear chamber, leaps across the field, and leaves a narrow spore wake that improves movement for allies following the same route.

Possible effects:

- rapidly relocates Puffskip;
- marks a temporary safe corridor;
- accelerates or stabilizes the next allied movement through that corridor;
- releases only a measured non-toxic spore trail;
- becomes less accurate when overpressured or exhausted.

### Rejected directions

- Rabbit with a mushroom backpack.
- Frog with a giant puffball abdomen.
- Bomb-shaped creature with a fuse tail.
- Flying squirrel with spore wings.
- Jet-propelled mascot leaving glowing trails.
- Hyperactive personality incapable of calm or affection.
- Permanent airborne posture.
- Explosive or toxic default spore attacks.

### Approval criteria

The final design must:

1. read as a memorable Rookie partner rather than a generic jumping mascot;
2. make chamber, limbs, fans, and tail function as one biological movement system;
3. communicate stored pressure without bombs, engines, tanks, or digital gauges;
4. preserve weight, fatigue, landing risk, and limited recovery;
5. support expressive social, Habitat, scouting, and combat animation;
6. enable five Champion routes without visually precommitting to one.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Plasmire

- Stable key: species.plasmire
- Stage: Rookie
- Canonical record: ../creatures/plasmire.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A partner-friendly slime-mold Rookie with no permanent front, two migrating sensory nodes, temporary blunt limbs, and a distributed body that thinks through movement rather than a fixed head.

### Silhouette and proportions

- Resting height: approximately 18 cm.
- Typical body length: approximately 68 cm.
- Typical width: approximately 46 cm.
- Maximum exploration spread without strain: approximately 96 cm long.
- Compact sleep diameter: approximately 42 cm.
- Approximate mass: 19 kg.
- Primary silhouette: broad low manta- or leaf-shaped mass with irregular rounded edges.
- Secondary silhouette: four to seven temporary blunt pseudopods and a shifting raised face region.
- No fixed front, tail, limbs, or vertical mushroom cap exists in the resting anatomy.

Plasmire's silhouette should remain coherent enough for animation and recognition. Shape changes redistribute existing mass rather than creating endless thin tendrils.

### Anatomy

#### Body mass

The body is a low elastic sheet with a thicker central cushion and thinner movement edges. It includes:

- a matte semi-translucent upper membrane;
- a pale opaque underside providing traction;
- several broad internal flow channels;
- a slightly raised region wherever attention concentrates;
- no skeleton, permanent head cavity, stomach bulge, or exposed organs.

The body should feel dense and resilient, not watery or easy to spill.

#### Migrating face region

Two dark sensory nodes and one subtle feeding fold gather near the current leading edge. When Plasmire changes direction:

1. one node shifts first through the upper tissue;
2. the second follows;
3. the feeding fold softens and reforms beneath them;
4. the previous face region flattens into ordinary body surface.

The transition is slow enough to read emotionally and must never resemble detached eyes floating in slime.

#### Sensory nodes

The nodes are dense dark amber-brown organs beneath clear surface tissue. They:

- orient toward movement, light, vibration, and social attention;
- change spacing to communicate emotion;
- remain paired even when the body spreads;
- never glow, display symbols, multiply, or become mechanical lenses.

#### Internal flow channels

Four to nine broad plum, rust, or dark amber channels carry material through the body. They:

- thicken toward active pseudopods;
- withdraw from abandoned edges;
- reroute around pressure or injury;
- pulse slowly during decision-making;
- remain organic and irregular rather than circuit-like.

The channels must be few and bold enough for mobile readability.

#### Temporary pseudopods

Plasmire forms four to seven blunt lobes depending on terrain. Each lobe:

- has a rounded load-bearing end;
- grips through the pale underside;
- can flatten into a sliding edge;
- may carry one sensory node only during a directional turn;
- dissolves back into the body when no longer useful.

They should not become tentacles, fingers, spider legs, or dozens of tiny feet.

#### Memory trail

During movement, Plasmire leaves a thin matte contact film containing harmless chemical and texture information. The trail:

- darkens or lightens slightly according to moisture;
- fades naturally after a limited time;
- discourages immediate repetition of inefficient routes;
- can be deliberately reabsorbed during rest;
- cannot transmit remote thought, create maps in the air, or trap targets like glue by default.

The trail should resemble a dry satin trace or temporarily pressed substrate, not wet slime.

### Materials and surface treatment

- Upper membrane: matte amber-gray tissue with soft translucency.
- Central body: denser warm amber and muted clay.
- Flow channels: plum, burgundy-brown, or rust beneath the surface.
- Underside: pale mushroom cream with fine traction pores.
- Sensory nodes: deep brown-black with warm internal reflection.
- Trail: thin desaturated amber film with low sheen.

Avoid glossy slime, gelatin dessert texture, liquid metal, glass, exposed brain tissue, neon veins, bubbles, dripping, or transparent organs.

### Color strategy

- Main body: translucent smoky amber or muted honey-gray.
- Thick central mass: warm ochre.
- Flow channels: plum and deep rust.
- Underside: pale cream.
- Sensory nodes: seed-dark brown.
- Trail: matte gray-amber fading into the substrate.
- Optional individual accent: lichen green, clay red, charcoal, or pale mauve near channel junctions.

The palette may be unusual but must remain earthy and non-digital.

### Face and emotional readability

Required states:

- Neutral: nodes moderately spaced near one leading edge, body broad and balanced.
- Curious: nodes move closer to an object while two small pseudopods form around it.
- Happy: channels circulate in one slow loop and the body forms a gentle rounded wave.
- Affectionate: extends a wide warm edge beside a trusted partner without enclosing them.
- Confused: nodes separate and two competing fronts rise briefly.
- Determined: nodes align close together, channels concentrate forward, rear edge narrows.
- Frustrated: repeatedly begins two routes and retracts both.
- Afraid: compacts around the sensory nodes and raises a thicker outer rim.
- Tired: gathers into a compact knot with channels moving slowly inward.
- Sick or stressed: too many shallow fronts, weak channel direction, trail left everywhere, or delayed node pairing.
- Defeated: settles into a flat protective disk with nodes close together at the center.

### Unique visual hook

Plasmire's **face migrates to whichever edge currently acts as the front**, making direction, thought, and emotion visible without a fixed head or digital display.

### Size and movement

Plasmire uses:

- slow rolling contraction through the central mass;
- temporary pseudopod stepping;
- broad edge sliding on smooth surfaces;
- branching exploration around obstacles;
- narrow compression through gaps;
- partial vertical climbing through many small contact points;
- rapid whole-body withdrawal from irritation.

It cannot become a liquid stream, pass through sealed cracks, stretch indefinitely, split into copies, imitate other species, or move like a fast cartoon slime.

## Care profile

- Preferred foods: soft grains, fruit pulp, fungal gels, mineral suspensions, moist plant matter, and small varied portions placed along exploratory routes.
- Disliked foods: high salt, strong irritants, dry powder without moisture, sticky concentrated sugar, and identical meals in the same location every day.
- Preferred training: route puzzles, changing obstacle layouts, hazard identification, memory challenges, narrow-passage navigation, and terrain control.
- Rest preference: dim breathable substrate with enough space to compact and reabsorb trails.
- Habitat preferences: mixed textures, roots, low obstacles, cave-like shade, damp stone, and layouts that change gradually.
- Care risks: sterile repetitive confinement, constant layout changes without recovery, drying light, salt-like irritants, fragmented sleep, and rewarding only shortest-path solutions.

Plasmire needs variety with continuity. Randomly rearranging the entire Habitat every day causes stress rather than healthy exploration.

### High-bond behaviour

At high bond, Plasmire:

- returns along an inefficient route solely because it leads to the player;
- preserves a small trail between its resting place and the player's interaction point;
- allows a trusted resident to step on its broad central surface during safe transport;
- forms its face on the side closest to the player even when moving elsewhere;
- pauses before reabsorbing trails associated with positive shared memories;
- chooses a slower route that keeps the group together.

### Stress behaviour

Stress appears as excessive branching, inability to commit to one front, trail saturation, repeated avoidance of harmless areas, compulsive shortest-path behavior, shrinking away from all contact, or using several pseudopods without coordinated movement.

The design must not portray stress as melting, corruption, mutation, or loss of intelligence.

## Production notes

- Full illustration: three-quarter low spread with face nodes migrating toward one edge and several broad channels redirecting around an obstacle.
- Turnaround: typical front, side, back, top, compact sleep form, maximum healthy spread, four-pseudopod and seven-pseudopod locomotion, face migration sequence, underside, and trail close-up.
- Portrait: current face region plus one visible channel curve; portrait system must allow the face to appear on either side.
- Silhouette icon: broad irregular disk, one raised front, and four or five blunt movement lobes.
- Habitat animations: edge tracing, route comparison, trail reabsorption, narrow-passage compression, social detour, drainage detection, compact sleep, and stress branching.
- Battle animations: Unwalked Way, Trail Refusal, Vein Redirect, Broad Survey, Compact Passage, drying reaction, trail erasure, recovery, and defeat disk.
- VFX: physical contact film, pressed dust, disturbed moisture, broad channel pulses, and substrate discoloration; no minimap, grid, neon path, arrows, or holograms.
- Audio palette: soft dense slide, damp membrane fold, low granular brush, internal pulse thump, faint dry peel when a trail fades, and two quiet node-clicks.
- Mobile-readability risks: body becoming an unreadable blob, sensory nodes resembling floating eyes, channels looking like circuits, and trail appearing as slime.
- Complexity risks: too many pseudopods, excessive transparency, constant shape change, detailed branching veins, or inability to maintain a recognizable default form.
- Required readability test: silhouette and movement must remain distinct from generic slime mascots, liquid creatures, flatworms, and digital-network monsters.

### Signature technique

**Unwalked Way** — Plasmire compares its recent trails, shifts its active front, and gains stronger movement or control when selecting a route it has not recently used.

Possible effects:

- relocates around an obstacle;
- increases evasion or control on a new path;
- marks repeated enemy routes for punishment;
- loses strength when forced to retrace the same line too often;
- may preserve one inefficient social route as a high-bond exception.

### Rejected directions

- Cute round slime with permanent face and tiny arms.
- Glowing network creature resembling a circuit board.
- Transparent brain crawling on pseudopods.
- Liquid mimic able to copy other species.
- Creature that splits into disposable clones.
- Horror amoeba digesting everything it touches.
- Emotionless pathfinding computer represented as biology.
- Wet dripping body leaving permanent slime everywhere.

### Approval criteria

The final design must:

1. remain partner-friendly and emotionally readable without a permanent head;
2. preserve one recognizable default silhouette despite controlled shape change;
3. make face migration, channels, pseudopods, and trail one coherent biological system;
4. communicate memory through physical contact without digital maps or glowing networks;
5. support social, Habitat, exploration, and tactical animation within production limits;
6. enable five Champion routes while preserving Plasmire's individual identity.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Bracketusk

- Stable key: species.bracketusk
- Stage: Champion
- Canonical record: ../creatures/bracketusk.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A heavy Champion defender with a low boar-like mass, porous fungal tusk wedges, rooted foot pads, and three flexible shelf bands that turn collision into controlled protection.

### Silhouette and proportions

- Shoulder height: approximately 128 cm.
- Body length excluding shelf tips: approximately 218 cm.
- Maximum width with shelves relaxed: approximately 126 cm.
- Approximate mass: 420 kg.
- Primary silhouette: heavy forward wedge supported by four broad, rooted limbs.
- Secondary silhouette: three stepped shelf bands descending from shoulders toward the hips.
- Head silhouette: low, broad, and nearly continuous with the neck and chest.

The front third carries most visible mass. The rear remains powerful but narrower so the creature can pivot inside woodland routes rather than reading as a rectangular tank.

### Anatomy

#### Head and face

The head is broad with a short sloping face rather than a long pig muzzle. Two deep-set eyes sit beneath flexible brow shelves. The nostrils are small paired pore fields capable of closing against dust.

The mouth is wide enough to grasp fallen wood and fibrous food but remains mostly hidden at rest. The default expression should be watchful and dependable, not angry.

#### Porous tusk wedges

Two pale wedges grow from the lower jaw sides. They resemble thick compressed bracket shelves rather than ivory tusks.

They:

- help lift debris;
- guide incoming force away from the face;
- catch ropes, roots, or branches without piercing them;
- vent fine moisture after heavy impacts;
- remain blunt and visibly porous.

They must not become horns, blades, drills, cannons, or metallic weapons.

#### Living shelf bands

Bracketusk has three major defensive bands:

1. **Shoulder shelves** — the broadest pair, protecting the neck and front limbs.
2. **Flank shelves** — lower overlapping folds that carry force toward the ribs.
3. **Hip shelves** — smaller stabilizing folds that prevent twisting during interception.

Each band has:

- a dark chestnut or peat-brown velvety upper surface;
- a pale cream porous underside;
- rust-ochre growth margins;
- soft fibrous bridges joining it to the body;
- limited lift and rotational movement.

No more than three major layers should be readable in the silhouette. Small secondary ripples belong in texture, not outline.

#### Sternum and load channels

A broad pale sternum pad runs beneath the chest. Subtle branching compression lines connect the shelves to the sternum and limbs. They are anatomical folds, not glowing circuits.

During an impact, these folds darken, flatten, and then relax in sequence.

#### Limbs and rooted foot pads

The limbs are short relative to the torso but heavily muscled. Each foot ends in:

- two broad front grip lobes;
- one rear stabilizing pad;
- retractable rootlike fibers for soft ground;
- a tough but flexible rim for stone.

The feet must read as fungal-root support structures rather than hooves copied from a boar.

#### Tail

The tail is short, thick, and flattened into a counterbalance fold. It presses against the ground while the front body receives force and lifts when Bracketusk pivots.

### Materials and surface treatment

- Main body: dense matte fungal hide with short fibrous grain.
- Shelves: velvety upper tissue, porous underside, leathery margin.
- Sternum: pale compressible cork-like tissue.
- Feet: damp-resistant root fiber and clay-dark pads.
- Tusks: porous cream fungal composite.
- Seams: limited moss, soil, and wood dust accumulated through work.

Avoid metal, stone armor, polished horn, hard shell, excessive moss, stitched repairs, or bark plates worn as equipment.

### Color strategy

- Main body: deep chestnut brown.
- Shelf tops: peat umber with rust-ochre margins.
- Shelf undersides and tusks: warm pore cream.
- Sternum and inner limbs: muted bone beige.
- Feet: dark loam brown.
- Route accents: moss olive from Mosscap or muted jade from Rootkin.
- Heavy impacts may temporarily darken compressed areas but never create light effects.

### Face and emotional readability

Required states:

- Neutral: shelves relaxed, head level, feet evenly planted.
- Attentive: brow shelves lift slightly and nostril pores open.
- Affectionate: one shoulder shelf lowers to invite contact.
- Protective: body angles sideways between danger and an ally.
- Confident: sternum raised, jaw wedges visible, shelves evenly spread.
- Concerned: head turns toward the protected creature rather than the threat.
- Frustrated: feet knead the ground while shelves remain half-raised.
- Overprotective: body blocks the route and shelves close into a broad barrier.
- Afraid: head withdraws under the shoulder shelves while feet remain braced.
- Tired: shelves sag slightly and the sternum rests near the ground.
- Injured: one band remains compressed or does not synchronize with the others.
- High-bond trust: deliberately steps aside after confirming the route is safe.

### Unique visual hook

Brackets of living fungal tissue visibly pass an impact around the body in sequence, ending in a grounded compression through the feet instead of stopping the blow like rigid armor.

### Size and movement

Bracketusk uses:

- slow, heavy walking with silent foot placement;
- short defensive side-steps;
- low compact charges of only a few body lengths;
- shoulder pivots that redirect rather than collide head-on;
- kneeling braces beneath damaged structures;
- careful lifting using jaw wedges and shoulder shelves;
- a rapid full-body settle when preparing to intercept.

It should not gallop for long periods, rear like a horse, roll into a ball, or perform exaggerated wrestling attacks.

## Care profile

- Preferred foods: fibrous roots, tough fruit skins, prepared woody fungi, mineral mash, and moderate protein-rich detritivore feed.
- Disliked foods: overly soft sugary meals, excessive stimulants, and dry splintering material.
- Preferred training: controlled resistance, intercept timing, safe lifting, route patrol, bracing drills, and short countercharge practice.
- Rest preference: dry stable ground near but not directly inside a main entrance.
- Habitat preferences: fallen logs, reinforced paths, shade, periodic mist, open turning space, and objects that can be safely braced.
- Care risks: repeated maximum-force collisions, constant guard duty, wet shelf undersides without airflow, blocked escape routes, and praise only for taking damage.

Recovery days should include shelf cleaning, low-load structural tasks, stretching, and time when another resident visibly takes responsibility for watch duty.

### High-bond behaviour

At high bond, Bracketusk:

- checks the player's intended direction before blocking a hazard;
- lowers one shelf as a seat or rain cover;
- accepts guidance toward threats it cannot see;
- allows the player to inspect compressed shelf tissue;
- carries damaged equipment without treating it as a weapon;
- steps aside immediately after a protected creature signals readiness.

### Stress behaviour

Stress appears as blocking harmless approaches, sleeping across every entrance, refusing to release stored force, repeatedly testing walls, or intercepting interactions that did not require protection.

The resolution is not to break its defenses. It needs clear roles, safe rest, consent from those it protects, and opportunities to observe that others can handle manageable risk.

## Production notes

- Full illustration: three-quarter grounded stance with one shoulder shelf compressed and another protecting a smaller ally.
- Turnaround: front, side, back, top, shelves relaxed, shelves fully braced, porous undersides, foot-pad close-up, jaw wedges, and tail brace.
- Portrait: broad face, brow shelf, cream jaw wedge, and one rust-edged shoulder shelf.
- Silhouette icon: heavy wedge body, three stepped shelf bands, low head, and four broad feet.
- Habitat animations: patrol, brace structure, lift debris, shelter resident, step aside, collect dew, inspect root support, and deep rest.
- Battle animations: intercept, shelf compression sequence, Shelfguard Ram, Buttress Stance, Pore Vent, Rooted Lift, stagger, recovery, and defeat rest.
- Route variants: moisture-rich shelf flex for Mosscap lineage and sternum-root assessment for Rootkin lineage.
- VFX: displaced soil, compressed shelf ripples, brief moisture vent, and falling wood dust; no shockwaves made from light, armor sparks, or interface markers.
- Audio palette: low wooden compression, soft pore exhale, root grip, damp earth thump, and short hollow countercharge resonance.
- Mobile-readability risks: shelves merging into a shell, jaw wedges appearing as ivory tusks, body reading as an ordinary boar, and too many moss patches.
- Complexity risks: more than three shelf bands, exposed internal channels, oversized horns, humanoid armor motifs, or a permanent battle-ready pose.
- Required grayscale test: Bracketusk must read as a stepped flexible barrier rather than a pig, turtle, or armored vehicle.

### Signature technique

**Shelfguard Ram** — Bracketusk intercepts an incoming strike, spreads its force across the living shelf bands, anchors all four feet, and returns a controlled portion through a short grounded shoulder charge.

The technique should feel like redirection and release, not revenge. The visual sequence is shelf compression, sternum transfer, foot anchoring, and one compact forward pulse.

### Rejected directions

- Conventional wild boar with mushrooms growing on its back.
- Stone or metal armor plates.
- Giant ivory tusks used primarily for stabbing.
- Siege engine, bulldozer, or tank proportions.
- Permanent moss garden supporting miniature trees.
- Glowing force lines traveling across the body.
- Aggressive guardian that attacks anyone approaching its territory.
- Rotward-like cracked plates or stitched damage language.

### Approval criteria

The final design must:

1. communicate flexible impact distribution before generic armor;
2. remain biologically integrated and visibly fungal;
3. preserve readable Mosscap and Rootkin route variants without splitting into separate species;
4. show protection as route stewardship rather than possessive obstruction;
5. remain capable of tenderness, fatigue, and deliberate restraint;
6. avoid technological, military, and conventional boar shortcuts.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Lichenback

- Stable key: species.lichenback
- Stage: Champion
- Canonical record: ../creatures/lichenback.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A flattened Champion organism built from inseparable fungal, photosynthetic, mineral, and animal-like tissues, carrying its own first foothold of an ecosystem.

### Silhouette and proportions

- Standing height at the central ridge: approximately 72 cm.
- Body length: approximately 184 cm.
- Width with foliose margins relaxed: approximately 118 cm.
- Approximate mass: 235 kg, much of it dense mineral-bound tissue.
- Primary silhouette: broad flattened hexapod with one low central ridge.
- Secondary silhouette: irregular foliose margins extending from the ribs and shoulders.
- Head silhouette: small wedge emerging beneath a projecting thallus brow.

The body should appear low enough to merge visually with terrain during rest, yet retain a recognizable front through eye placement, forelimb orientation, and one asymmetric brow fold.

### Anatomy

#### Composite thallus body

The central back is a dense crustose plate grown directly into the structural tissue beneath. It has:

- shallow cracks that follow growth rather than damage;
- embedded mineral grains;
- matte slate and gray-green surface zones;
- small photosynthetic patches in muted sage and mustard;
- no separate shell boundary.

The central plate cannot be removed without destroying the organism because it is the body, not armor.

#### Foliose margins

Flexible lobed margins extend around the shoulders, flanks, and rear. They:

- lift to collect mist and light;
- fold down to reduce drying wind;
- direct water into internal pockets;
- form temporary shelter alcoves;
- assist slow gliding over rough stone by distributing weight.

The margins should resemble a biological thallus rather than leaves, skirts, wings, or mushroom shelves.

#### Head and sensory brow

A small broad head emerges beneath the front thallus. Two calm dark eyes sit far apart. The upper surface forms one projecting sensory brow with tiny pits for humidity and light direction.

The mouth is a shallow rasping opening used to collect mineral dust, fungal food, and soft plant matter. It must not read as a turtle beak.

#### Six limbs

Lichenback has three limb pairs:

1. **Front anchors** — short, broad, and precise for testing cracks.
2. **Middle supports** — widest pair, carrying most weight.
3. **Rear pushers** — slightly longer and used to peel the body from stone before movement.

Each foot ends in a flexible radial pad with many grouped microscopic holdfasts represented as three or four readable lobes.

#### Moisture pockets

Protected cavities sit beneath lifted margins. They are lined with pale sponge-like tissue and can hold dew, dust, spores, or very small organisms for limited periods.

They must not become windows, terrariums, buildings, or obvious rooms.

#### Underside

The underside is pale gray-cream and densely fibrous, with broad holdfast fields rather than individual roots. It darkens where it is actively gripping wet stone.

### Materials and surface treatment

- Central crust: dry matte mineral-fungal composite.
- Foliose margins: flexible, leathery, and slightly velvety.
- Photosynthetic zones: soft granular tissue, never bright leaves.
- Moisture pockets: pale absorbent sponge texture.
- Underside: grouped fibrous holdfasts.
- Embedded material: fine stone, volcanic dust, bark particles, and soil grains.

Avoid turtle shell, rock armor, thick moss carpet, dripping slime, crystal growth, bark plates, or a miniature landscape on the back.

### Color strategy

- Central crust: slate gray and charcoal-green.
- Foliose margins: gray-sage with pale cream rims.
- Photosynthetic patches: muted mustard, lichen mint-gray, and dusty olive.
- Moisture pockets: warm pore cream.
- Embedded minerals: rust, copper-brown, chalk, or volcanic black.
- Route accents: moss olive from Mosscap or muted plum-gray from Plasmire.

The palette must remain broken and naturalistic without becoming camouflage so dense that the silhouette disappears in portraits.

### Face and emotional readability

Required states:

- Neutral: brow level, front margins slightly lifted, six feet evenly spread.
- Curious: one front anchor releases while the brow points toward a new surface.
- Content: photosynthetic patches expand slightly and margins rest open.
- Affectionate: opens one shoulder pocket near a trusted companion.
- Alert: foliose margins flatten and all holdfasts engage.
- Independent: turns the body toward a suitable surface before looking back.
- Frustrated: repeatedly tests the same crack without settling.
- Afraid: presses completely flat and closes every pocket.
- Overloaded: middle supports tremble and moisture pockets remain overfilled.
- Tired: central ridge lowers until most of the body contacts the ground.
- High-bond trust: detaches from an established resting spot when the player asks it to travel.

### Unique visual hook

Lichenback peels and settles its entire composite body across hostile mineral surfaces, visibly turning one living thallus into the first stable patch of habitat.

### Size and movement

Lichenback uses:

- slow six-beat walking;
- body-wide adhesion and release waves;
- sideways cliff crawling;
- careful peeling turns rather than pivoting on one point;
- low slides over loose gravel with margins spread;
- prolonged motionless basking;
- full-body flattening during storms.

It cannot sprint, withdraw into a shell, swim efficiently, or leap. Its movement should communicate deliberate commitment to every new surface.

## Care profile

- Preferred foods: mineral-rich fungal paste, small lichen-safe plant portions, fine bark meal, trace salts in balanced amounts, and slow-release nutrient slabs.
- Disliked foods: concentrated sugar, oily meals, excessive salt, and large wet portions left in pockets.
- Preferred training: adhesion control, endurance, controlled climbing, hazard stabilization, pocket opening, and slow terrain establishment.
- Rest preference: stable stone or compact mineral substrate with partial shade and moving air.
- Habitat preferences: mist cycles, sun-shade variation, rough stone, clean runoff, and undisturbed settling periods.
- Care risks: frequent relocation, scraping the thallus, stagnant saturation, polished synthetic flooring, intense heat, and forcing immediate social interaction.

Good care balances long stability with occasional meaningful travel. Never moving Lichenback can become as unhealthy as moving it constantly.

### High-bond behaviour

At high bond, Lichenback:

- permits the player to clean mineral grit from its moisture pockets;
- abandons a comfortable surface to accompany an expedition;
- opens a pocket for an injured Fresh or In-Training creature;
- remembers the player's preferred resting temperature;
- establishes a small stable patch near the player's common work area;
- signals unsafe stone with three slow front-foot taps.

### Stress behaviour

Stress appears as total flattening, refusal to detach, sealing every moisture pocket, scraping its own margins against stone, or remaining attached to unsuitable saturated surfaces.

Recovery requires gradual environmental stability, controlled mist, a clear light-dark cycle, and permission to settle without being moved repeatedly.

## Production notes

- Full illustration: three-quarter cliff-crawl with one margin lifted, one moisture pocket visible, and a thin pioneer layer behind.
- Turnaround: front, side, back, top, underside, all six foot pads, margins open, margins sealed, compact rest, and wall-cling pose.
- Portrait: small calm face beneath projecting thallus brow with one mustard or sage patch.
- Silhouette icon: flattened central ridge, six low limbs, and irregular foliose margin.
- Habitat animations: select surface, collect mist, flatten in wind, host small resident, peel free, stabilize rubble, bask, and deep rest.
- Battle animations: Pioneer Crust, Foliose Shelter, Stonefast, Mist Hold, forced relocation, scrape reaction, recovery, and defeat flattening.
- Route variants: deeper pockets and immediate shelter from Mosscap; exploratory settlement outlines and branching growth from Plasmire.
- VFX: mineral dust, fine mist, matte thallus spread, and tiny settling particles; no glowing ground field, map overlay, or magical plant explosion.
- Audio palette: dry stone brush, leathery fold, soft granular shift, damp sponge compression, and low six-beat foot release.
- Mobile-readability risks: body becoming an ordinary turtle shell, face disappearing, margins resembling leaves, and texture becoming visual noise.
- Complexity risks: miniature trees, visible cities, too many resident species, crystalline armor, or constantly moving surface patterns.
- Required grayscale test: Lichenback must read as one flattened six-limbed thallus rather than a turtle, rock, or moss-covered platform.

### Signature technique

**Pioneer Crust** — Lichenback spreads a thin living layer across one terrain zone, improving grip, reducing hazard damage, and beginning slow restoration for creatures standing upon it.

The layer should appear as matte thallus growth with irregular natural boundaries, never a glowing magic circle or tiled field.

### Rejected directions

- Tortoise with moss and mushrooms on a stone shell.
- Living island with trees, pond, and miniature animals.
- Four-limbed salamander covered in decorative lichen.
- Immobile rock with only eyes and mouth.
- Bright green plant armor.
- Glowing cracks marking explored terrain.
- Permanent colony visible as many tiny creatures crawling across it.
- Disease-like crust or decaying skin presentation.

### Approval criteria

The final design must:

1. read as an integrated lichen symbiosis rather than a host wearing growth;
2. preserve a clear six-limbed Champion silhouette;
3. communicate pioneer ecology through adhesion, mist collection, and terrain preparation;
4. remain emotionally readable despite a small face and slow movement;
5. distinguish Mosscap and Plasmire inheritance without fragmenting the species;
6. avoid turtle, mobile-island, rock-monster, and digital-map shortcuts.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Rhizohart

- Stable key: species.rhizohart
- Stage: Champion
- Canonical record: ../creatures/rhizohart.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A mobile Champion exchange system with a broad non-cervine head, six soil-contact pads, a flexible fungal-root crown, and visible transport channels that turn travel into community support.

### Silhouette and proportions

- Shoulder height: approximately 176 cm.
- Head height with crown relaxed: approximately 194 cm.
- Body length: approximately 258 cm.
- Approximate mass: 285 kg.
- Primary silhouette: long elevated torso on four slender but strong legs.
- Secondary silhouette: broad low head and one flexible root-fan crown sweeping backward.
- Tertiary silhouette: visible rib-side transport channels and split soil-contact feet.

The torso should read lighter than Bracketusk but not fragile. The chest is deep enough to support travel, while the abdomen narrows before widening at the hips.

### Anatomy

#### Head

The head is broad, flattened, and slightly shovel-shaped, with large lateral eyes and a blunt lower face. It does not have a deer muzzle.

Two short flexible facial lobes sample humidity near the mouth. A pair of leaflike side membranes regulate heat and turn toward distant water sounds; they are not animal ears.

#### Root-fan crown

The crown begins as two thick fungal-root bases behind the brow and divides into several soft branching fans.

It:

- bends rather than remaining antler-rigid;
- presses into soil, bark, water, or fungal mats;
- samples chemical and moisture gradients;
- releases fine contact filaments only while stationary;
- folds along the neck during running;
- spreads widely while resting or distributing resources.

The crown is cream and fibrous with muted jade nodal tissue. It must never look woody, ornamental, royal, or weaponized.

#### Rib-side transport channels

Three broad channels run along each side of the torso. Each is protected by a shallow bark-brown fold and visible as a soft root-ivory ridge.

They:

- swell gently as reserves increase;
- contract in sequence during release;
- remain asymmetrical when carrying different materials;
- have a strict safe-capacity limit;
- show fatigue through reduced elasticity rather than glow.

Small copper or clay mineral stains may appear according to recently carried material.

#### Limbs and feet

Rhizohart has four long legs, but each foot divides into three broad soil-contact pads rather than conventional hooves.

- Two front pads spread weight and press exchange filaments into ground.
- One rear pad provides braking and slope control.
- Soft pale filaments appear only when the foot is planted.
- Joints are protected by flexible folded fungal tissue rather than fur or armor.

The stride should feel efficient and slightly gliding, with low vertical bounce.

#### Tail

The tail is a medium-length flexible counterbalance ending in a compact fibrous brush. It marks dry ground with scent and wipes excess mineral residue from the feet.

### Materials and surface treatment

- Main body: short matte fibrous hide with faint longitudinal grain.
- Crown: flexible root-fungal tissue with soft velvety nodes.
- Channels: smooth contractile ridges beneath leathery folds.
- Inner limbs: warm cream porous tissue.
- Feet: clay-dark gripping pads and pale contact filaments.
- Tail brush: dense grouped fibers, not hair.

Avoid fur, wooden antlers, saddles, storage bags, transparent liquid tubes, glowing channels, or mechanical valves.

### Color strategy

- Main body: bark brown or warm umber.
- Underside and channel ridges: root ivory.
- Crown nodes: muted jade.
- Foot pads: clay red-brown.
- Mineral stains: copper, chalk, charcoal, or pale ochre.
- Route accent: walnut and jade from Rootkin or golden tan and dusty coral from Puffskip.

### Face and emotional readability

Required states:

- Neutral: crown folded halfway, head level, channels relaxed.
- Curious: one crown fan lowers to sample while the eyes track another site.
- Content: side membranes relax and channel rhythm becomes slow and even.
- Affectionate: presses one crown base or cheek membrane gently against a trusted partner.
- Focused: head lowers, crown folds back, stride becomes perfectly regular.
- Concerned: checks the weakest channel and looks toward the recipient.
- Overcommitted: all channels remain swollen while posture begins to sag.
- Frustrated: repeatedly shifts weight between feet without establishing contact.
- Afraid: crown wraps close to the neck and body angles for escape.
- Tired: front knees bend, head lowers, and crown rests on soil.
- High-bond trust: pauses its route when the player signals that rest is more important than finishing every delivery.

### Unique visual hook

Rhizohart visibly loads and unloads different ecological resources through asymmetrical rib channels while its soft crown samples where each reserve should go.

### Size and movement

Rhizohart uses:

- long low-bounce walking;
- steady endurance trot;
- careful three-pad braking on slopes;
- kneeling contact with roots and springs;
- crown-assisted sampling while stationary;
- broad turning arcs rather than sharp pivots;
- brief controlled bursts inherited from Puffskip routes;
- deliberate body lowering when unloading heavy reserves.

It should not bound like a deer, charge with antlers, fly, or teleport resources between targets.

## Care profile

- Preferred foods: mineral-rich leafy meals, prepared roots, water-heavy fruit, fungal protein, and trace clay or salt balanced for the species.
- Disliked foods: concentrated sugar before long travel, very dry meals, excessive salt, and unrestricted nutrient paste.
- Preferred training: endurance routes, load balancing, precision unloading, slope control, recipient prioritization, and safe network release.
- Rest preference: open shaded area with crown access to soil or a living root bed.
- Habitat preferences: connected planters, water points, varied elevation, woodland paths, and clear recovery zones.
- Care risks: chronic dehydration, overloading channels, forced sprinting with full reserves, social isolation, and praise only for self-sacrifice.

Healthy care teaches that retaining enough energy to return safely is part of completing the route.

### High-bond behaviour

At high bond, Rhizohart:

- waits for the player to prioritize destinations;
- accepts a half-finished route as a successful day;
- kneels so the player can inspect channel tension;
- reserves one small channel for emergency care rather than spending everything;
- returns to previously helped sites to evaluate results;
- allows trusted companions to guide its crown toward hidden roots.

### Stress behaviour

Stress appears as compulsive route repetition, emptying reserves below safe limits, refusing recovery days, attempting several links simultaneously, or becoming distressed by every dry planter.

Recovery requires clear priorities, visible alternative caregivers, mineral and moisture replenishment, and routes with intentional stopping points.

## Production notes

- Full illustration: three-quarter kneeling distribution pose with crown touching roots and asymmetrical channel loads visible.
- Turnaround: front, side, back, top, crown open, crown folded, channels empty, channels loaded, all foot pads, and kneeling contact pose.
- Portrait: broad face, one jade crown node, side membrane, and upper channel fold.
- Silhouette icon: long legs, broad low head, backward root fan, and narrow torso with three channel ridges.
- Habitat animations: route walk, sample planter, carry water, unload through feet, rest crown on soil, mark dry area, accept route priorities, and channel recovery.
- Battle animations: Root Exchange, Watershed Step, Reserve One, Burden Draw, network break, overload, recovery, and defeat kneel.
- Route variants: detailed link consent from Rootkin and wind-route selection from Puffskip.
- VFX: soil filaments, capillary darkening, mineral dust, and moving droplets at contact points; no beams, glowing network map, or liquid tubes.
- Audio palette: fibrous crown brush, three-pad soil press, soft channel contraction, water movement, and long wooden hoofless cadence.
- Mobile-readability risks: crown reading as antlers, channels looking like equipment, head becoming a deer muzzle, and legs becoming too thin.
- Complexity risks: too many branches, transparent reservoirs, floral decoration, saddle-like folds, or several bright resource colors.
- Required grayscale test: Rhizohart must read as a broad-headed transport organism, not a deer, horse, or forest deity.

### Signature technique

**Root Exchange** — Rhizohart plants its feet and crown, creates a temporary living network among selected nearby allies or terrain points, redistributes healing and energy according to need, and draws a bounded amount of harmful excess toward its own protected channels.

The network appears as physical contact filaments through soil and nearby roots, not beams, interface links, or glowing lines across open air.

### Rejected directions

- Deer or elk with wooden root antlers.
- Plant-covered riding mount.
- Transparent water tanks along the ribs.
- Infinite healing network or telepathic forest internet.
- Glowing green channels.
- Floral crown and sacred guardian styling.
- Conventional hooves and long deer muzzle.
- Self-sacrificing personality treated as automatically virtuous.

### Approval criteria

The final design must:

1. communicate transport and controlled exchange before deer imagery;
2. keep crown, channels, feet, and route behavior as one coherent system;
3. preserve clear Rootkin and Puffskip inheritance variants;
4. show support limits and recovery as strengths rather than failures;
5. remain practical, partner-readable, and capable of long travel;
6. avoid antlered forest-guardian, pipeline, and magical-network shortcuts.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.
## Orchidwisp

- Stable key: species.orchidwisp
- Stage: Champion
- Canonical record: ../creatures/orchidwisp.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A six-limbed arboreal symbiosis with grasping feet, translucent fungal side membranes, a protected orchid cradle, and three visibly independent systems that coordinate movement, care, and sensing.

### Silhouette and proportions

- Body length excluding tail-like mantle taper: approximately 112 cm.
- Standing height on four main limbs: approximately 54 cm.
- Full membrane span: approximately 238 cm.
- Approximate mass: 24 kg.
- Primary silhouette: slender horizontal body with four long grasping limbs.
- Secondary silhouette: two smaller stabilizing limbs and one broad folded side mantle.
- Tertiary silhouette: asymmetrical protected orchid cradle above one shoulder.

The creature must remain compact enough to perch on branches. Its silhouette should not become humanoid, fairy-like, birdlike, or dragonlike.

### Three-part anatomy

#### Mobile host

The host body is a slender continuous form with:

- broad low head;
- large attentive lateral eyes;
- four primary grasping limbs;
- two smaller stabilizing limbs near the ribs;
- a flexible torso capable of wrapping partly around branches;
- a short balancing rear taper integrated with the mantle.

The host is informed by salamander and small arboreal-mammal mechanics but has matte fungal skin rather than scales or fur.

#### Fungal mantle

The mantle grows from the flanks, shoulder bridge, and rear body as one continuous translucent membrane. It:

- folds tightly along the sides at rest;
- stretches between fore and hind limbs during gliding;
- channels moisture toward the orchid cradle;
- changes tension to steer;
- contains pale branching support ribs;
- protects the host and flower from sudden drying wind.

It must not resemble fairy wings, insect wings, cloth, a cape, leaves, or holographic panels.

#### Orchid partner

The orchid partner grows from a protected living cradle above the left or right shoulder, with placement varying by individual.

It includes:

- one main flower with restrained asymmetrical petals;
- two thick photosynthetic leaves hugging the cradle;
- a short flexible stem able to turn independently;
- rootlike contact tissue embedded in the fungal mantle;
- a small nectar or scent chamber used for communication and pollination.

The orchid has no face. Its posture, petal opening, stem direction, and scent release communicate state.

#### Cradle

The cradle is a cupped fungal structure integrated into the shoulder and upper membrane. It controls moisture, protects roots, and allows limited independent movement.

It must not look like a pot, saddle, backpack, nest, or accessory mount.

#### Limbs and feet

The four main limbs end in three broad gripping digits with porous pads. The two smaller stabilizers have two digits and help adjust membrane tension or handle delicate flowers.

No limb pair is vestigial decoration. The smaller pair should remain readable without making the creature insect-like.

### Materials and surface treatment

- Host body: matte ivory or warm beige fungal skin with soft granular texture.
- Mantle: translucent cream-gray membrane with leathery edges.
- Support ribs: pale fibrous cords visible through the membrane.
- Orchid: velvety petals in muted purple, cream, dusty rose, or pale green.
- Cradle: soft cork-like fungal tissue.
- Feet: porous gripping pads with subtle bark or pollen staining.

Avoid feathers, scales, shiny insect chitin, fabric wings, flower clothing, vines wrapped around the body, or bioluminescent fairy effects.

### Color strategy

- Host: warm ivory and leaf-shadow beige.
- Mantle: translucent gray-cream with pale gold or muted green tint near support ribs.
- Orchid: one restrained accent family, usually muted violet, dusty rose, pale yellow, or green-white.
- Cradle: bark beige and root ivory.
- Eyes: deep brown with warm amber reflection.
- Route accent: jade from Rootkin, coral-gold from Puffskip, or amber-plum from Plasmire.

The flower is the strongest accent but must not dominate the entire composition.

### Face and emotional readability

Three channels of expression must remain distinguishable:

#### Host expression

- eye direction;
- head tilt;
- grip tension;
- body curl;
- approach or withdrawal.

#### Mantle expression

- fold tightness;
- membrane tension;
- moisture distribution;
- edge curling;
- steering posture.

#### Orchid expression

- stem orientation;
- petal opening;
- scent or pollen release;
- leaf angle;
- response to light.

Required combined states:

- Neutral consensus: host steady, mantle relaxed, flower half-open.
- Curiosity: flower and host orient toward different details before aligning.
- Affection: mantle forms a warm fold while the flower turns toward the trusted partner.
- Disagreement: host pauses, mantle tension becomes uneven, flower turns away.
- Alert: membrane folds close, stabilizers grip, flower seals.
- Joy: short glide-hop, mantle ripples, flower opens fully.
- Fear: host wraps around support, mantle encloses the cradle, flower closes.
- Fatigue: membrane loses tension and flower droops slightly without looking wilted or diseased.
- High-bond trust: waits until all three parts settle before following the player's request.

### Unique visual hook

Orchidwisp visibly negotiates movement and support through three independent posture systems: the host looks, the mantle prepares, and the orchid confirms or redirects.

### Size and movement

Orchidwisp uses:

- four-limbed climbing with alternating stabilizer adjustments;
- body wrapping around narrow branches;
- short controlled glides rather than powered flight;
- membrane braking and side-slipping;
- upside-down hanging during flower care;
- precise branch-to-branch leaps;
- slow three-part settling before sleep.

It cannot hover, fly indefinitely, beat its membranes like wings, or move as a humanoid fairy.

## Care profile

- Preferred foods: light fruit, nectar preparations, pollen-rich fungal paste, soft leaves, and small balanced mineral portions.
- Disliked foods: heavy oily meals before gliding, excessive sugar, very dry feed, and any diet serving only one partner.
- Preferred training: canopy navigation, careful gliding, flower care, three-part targeting, gentle grip exercises, and scent identification.
- Rest preference: secure elevated perch with indirect morning light, stable humidity, and space for the mantle to loosen.
- Habitat preferences: branches, hanging roots, flowering plants, layered perches, moving but not harsh airflow, and calm social zones.
- Care risks: rough handling, prolonged isolation from plants, forcing glides, overwatering the cradle, direct hot light, and treating the orchid as decoration.

Care quality must consider host condition, mantle hydration, and flower health separately.

### High-bond behaviour

At high bond, Orchidwisp:

- allows the player to touch the outer cradle without disturbing roots;
- waits for all three partners to signal readiness before a difficult action;
- chooses a perch where both player and flower are comfortable;
- uses the smaller limbs to groom pollen from the player's clothing;
- guides the player along a safe canopy route;
- tolerates temporary disagreement without becoming distressed.

### Stress behaviour

Stress appears as contradictory movement, over-tight membrane tension, flower closure, missed grips, one partner dominating every decision, or refusal to leave a single perch.

Recovery requires calm light, stable humidity, gentle plant care, low-risk coordinated movement, and time for each partner's needs to be addressed separately.

## Production notes

- Full illustration: three-quarter canopy perch with host looking one way, flower another, and membrane beginning to align them.
- Turnaround: front, side, back, top, underside, membranes folded, membranes extended, cradle close-up, all six feet, flower closed, and flower open.
- Portrait: host face, one folded membrane edge, and orchid cradle; all three systems must remain visible.
- Silhouette icon: slender body, four main limbs, two small stabilizers, one broad side membrane, and asymmetric flower cradle.
- Habitat animations: flower-light orientation, membrane grooming, branch wrap, glide, disagreement pause, fragile-plant care, shelter fold, and three-part sleep.
- Battle animations: Threefold Bloom, Canopy Fold, Cradle Mist, Third Opinion, Gentle Descent, Discord, Accord recovery, and defeat cling.
- Route variants: precise root exchange from Rootkin, wind-led glide from Puffskip, and route probing from Plasmire.
- VFX: physical pollen grains, condensed mist, membrane motion, displaced leaves, and scent drift; no fairy sparkles, target icons, or colored support beams.
- Audio palette: soft membrane tension, branch grip, petal brush, three-note organic call, and quiet pollen puff.
- Mobile-readability risks: flower disappearing, stabilizer limbs merging, membrane reading as wings, and body becoming an ordinary salamander.
- Complexity risks: several flowers, humanoid pose, costume-like petals, glowing runes, over-detailed veins, or every component using a different bright palette.
- Required grayscale test: host, mantle, and orchid cradle must remain distinguishable without relying on flower color.

### Signature technique

**Threefold Bloom** — Orchidwisp assigns the host, mantle, and flower to one or more compatible targets. The host grants movement access, the mantle grants protection or moisture, and the bloom grants restoration or sensory clarity. When all three choices support one coherent plan, their effects strengthen each other.

The technique is communicated through coordinated posture and physical pollen, moisture, or movement—not three colored icons or digital targeting beams.

### Rejected directions

- Humanoid fairy with orchid dress.
- Orchid mantis copy.
- Salamander with flower growing from its back.
- Conventional wings or powered flight.
- Flower controlling the host as a parasite.
- Three faces representing the three partners.
- Bright magical pollen and glowing support symbols.
- Perfect constant harmony without disagreement.

### Approval criteria

The final design must:

1. show host, mantle, and orchid as distinct but inseparable living systems;
2. communicate coordination through posture and behavior rather than magical effects;
3. remain a capable Champion partner rather than a fragile decorative fairy;
4. preserve Rootkin, Puffskip, and Plasmire route variants within one species;
5. support clear climbing and gliding animation without conventional wings;
6. avoid humanoid, parasitic, floral-costume, and digital-interface shortcuts.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Sporehorn

- Stable key: species.sporehorn
- Stage: Champion
- Canonical record: ../creatures/sporehorn.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A narrow Champion runner with an elastic spine, paired pressure sacs, a blunt living funnel above the face, and tail-mounted wind cups that turn speed into deliberate dispersal rather than raw collision.

### Silhouette and proportions

- Shoulder height: approximately 132 cm.
- Body length excluding tail cups: approximately 208 cm.
- Full length with tail structures extended: approximately 242 cm.
- Approximate mass: 148 kg.
- Primary silhouette: narrow chest, arched elastic back, and long folded hind limbs.
- Secondary silhouette: one forward blunt funnel horn and two rounded shoulder bellows.
- Tertiary silhouette: three dry wind cups distributed along a flexible tail.

The creature should read faster and lighter than Rhizohart but more durable and grounded than Puffskip. Its stance is slightly rear-loaded, with the front limbs used for steering and controlled braking.

### Anatomy

#### Head and funnel horn

The head is short and wedge-shaped with large forward-side eyes. A broad porous funnel grows from the forehead and upper nasal bridge.

The horn:

- is hollow but soft-edged;
- widens toward the opening rather than tapering to a point;
- can rotate a small amount through flexible base tissue;
- samples wind while inhaling;
- shapes spore release while exhaling;
- folds slightly backward during close contact or rest.

The opening contains layered cream pores rather than a dark barrel. It must not resemble a drill, cannon, trumpet weapon, unicorn horn, or mechanical nozzle.

#### Shoulder bellows

One rounded pressure sac sits behind each shoulder. They alternate:

- left compresses while right refills;
- both flatten during sleep;
- both expand evenly during slow recovery breathing;
- asymmetric swelling indicates strain or poor rhythm.

The sacs are integrated into the torso and covered by papery golden-ochre fungal tissue with cream pore fields near the underside.

#### Spine and torso

The spine forms one elastic curve from shoulders to hips. Flexible rib bands allow the torso to lengthen during a stride and compact before a turn.

The abdomen remains narrow and firm. It must not look starved or insect-like.

#### Limbs

Sporehorn has:

- two long powerful hind limbs with three broad contact pads;
- two shorter front limbs with flexible braking pads;
- a low dewclaw-like root fold on each foot for unstable soil;
- dry fibrous joint guards rather than fur or hard armor.

The hind limbs combine spring and endurance rather than the exaggerated single-jump mechanics of Puffskip.

#### Tail wind cups

The tail is long, flexible, and divided by three shallow dry cups:

- a small cup near the base senses body wake;
- a middle cup senses crosswind;
- a larger terminal cup helps correct sharp turns.

They are thin, papery, and fold flat at high speed. They must not look like flowers, turbines, radar dishes, or decorative bells.

#### Spore storage

Spores are held in distributed porous tissue beneath the shoulder sacs and along the upper ribs. There is no single bomb-like chamber.

### Materials and surface treatment

- Main body: short dry-velvet fungal hide.
- Shoulder sacs: papery but resilient tissue with shallow dimples.
- Horn: pale porous fungal composite with flexible rim.
- Joint guards: fibrous ochre folds.
- Foot pads: dark soil-brown and rubbery.
- Tail cups: thin dry parchment texture.
- Spore wake: matte cream, ochre, or route-inherited pale olive.

Avoid fur, feathers, shiny skin, metallic horn, transparent air tanks, smoke exhaust, flames, or glowing propulsion effects.

### Color strategy

- Main body: golden ochre or warm tan.
- Spine and limb folds: brick coral and rust brown.
- Pore fields and horn: warm cream.
- Feet: dark soil brown.
- Tail cups: dry beige.
- Route accent: moss olive from Mosscap or dusty coral from Puffskip.
- Spore wake: cream with small natural mineral or pollen variation.

### Face and emotional readability

Required states:

- Neutral: horn tilted slightly upward, bellows moving evenly, tail cups relaxed.
- Curious: horn rotates toward airflow and one front foot lifts.
- Playful: rapid alternating sac pulses and a short circling run.
- Focused: horn aligns, tail cups flatten, eyes lock on the route.
- Affectionate: folds the horn back and rests its forehead beside a trusted partner.
- Proud: returns through its own corridor and pauses at the starting point.
- Concerned: checks the wake behind rather than looking only forward.
- Overexcited: bellows inflate too quickly and front pads scrape during braking.
- Afraid: horn folds back, body lowers, and tail cups close.
- Tired: shoulder sacs remain flat and the creature curls around them.
- High-bond trust: slows voluntarily when the player or a smaller ally falls behind.

### Unique visual hook

Sporehorn's left and right shoulder bellows visibly alternate through each running stride while the blunt funnel horn bends and steers a continuous curved spore corridor.

### Size and movement

Sporehorn uses:

- long elastic running strides;
- low-bounce sprinting;
- sharp banked turns assisted by tail cups;
- front-pad braking slides;
- short gap-clearing leaps rather than repeated high jumps;
- circular wind-testing runs;
- compressed crouch before a high-output pass;
- slow side-on walking while cooling down.

It cannot fly, fire while standing without airflow preparation, maintain maximum speed indefinitely, or ram repeatedly without injury.

## Care profile

- Preferred foods: light high-energy fruit, seed meals, dry fungal cakes, mineral greens, and water offered in small frequent portions.
- Disliked foods: heavy meals before running, excessive oil, unrestricted sugar, and dry powder without water.
- Preferred training: interval running, curve control, wind reading, braking, wake placement, and safe return routes.
- Rest preference: open sheltered ground with moving air and space to stretch the spine.
- Habitat preferences: long clear lanes, gentle slopes, varied wind exposure, soft landing areas, and designated spore gardens.
- Care risks: confinement, chronic overfeeding, repeated maximum-speed runs, hard impacts, clogged horn pores, and skipped cooldown.

Sporehorn needs rest days in which it performs low-speed route marking, garden delivery, or social pacing rather than no activity at all.

### High-bond behaviour

At high bond, Sporehorn:

- matches the player's pace before accelerating;
- circles back for slower companions;
- lowers the horn for safe inspection;
- waits for a clear destination signal;
- chooses a route that protects fragile plants from the strongest wake;
- rests without frustration when weather is unsuitable.

### Stress behaviour

Stress appears as repeated sprint starts, running beyond the safe corridor, overinflating one bellows, refusing cooldown, scattering spores indiscriminately, or measuring self-worth only through speed.

Recovery requires structured routes, soft ground, bellows massage, quiet open-air rest, and activities where precision matters more than record time.

## Production notes

- Full illustration: three-quarter banked run with alternating sacs, bent funnel horn, folded tail cups, and a curved physical spore corridor.
- Turnaround: front, side, back, top, horn opening, horn folded, sacs full, sacs flat, all foot pads, tail cups open, and compact sleep.
- Portrait: focused face, porous horn opening, one shoulder sac, and coral or olive route accent.
- Silhouette icon: narrow chest, arched back, long hind legs, blunt funnel, and cup-ended tail.
- Habitat animations: wind test, perimeter run, horn clearing, targeted dispersal, guide companion, cooldown walk, sac stretching, and sleep curl.
- Battle animations: Bellowsprint, Funnel Feint, Crosswind Cut, Pore Brake, collision, sac strain, recovery, and defeat rest.
- Route variants: cooling shelf-bellows from Mosscap and extended spring movement from Puffskip.
- VFX: matte spores, leaf drift, soil kick, sac deformation, and wind-bent dust; no exhaust fire, speed lines made of light, or target reticles.
- Audio palette: alternating papery bellows, dry cup rattle, low foot rhythm, hollow pore exhale, and soft granular wake.
- Mobile-readability risks: horn looking sharp, sacs looking like a backpack, tail cups resembling flowers, and body becoming a generic gazelle.
- Complexity risks: extra horns, antlers, turbine structures, visible internal tanks, too many tail cups, or permanent spore clouds.
- Required grayscale test: Sporehorn must read as a bellows-driven fungal runner rather than a horned mammal or rocket creature.

### Signature technique

**Bellowsprint** — Sporehorn establishes a running line, alternates the shoulder sacs to build controlled pressure, bends the funnel horn with the wind, and leaves a curved spore corridor that grants concealment and movement support to allies traveling in the same direction.

The corridor is physical dust and scent shaped by airflow. It must not look like a glowing racetrack.

### Rejected directions

- Gazelle with a mushroom horn.
- Rabbit with a spore cannon.
- Mechanical turbine or exhaust sacs.
- Explosive powder chamber.
- Unicorn silhouette.
- Permanent racing posture and competitive personality only.
- Bright colored speed lane.
- Weaponized piercing horn.

### Approval criteria

The final design must:

1. communicate alternating biological pressure and directional dispersal;
2. remain distinct from Puffskip through endurance, funnel control, and route responsibility;
3. preserve Mosscap and Puffskip inheritance without splitting the species;
4. show safe braking, return, and cooldown as core competence;
5. keep the horn blunt, porous, flexible, and non-weaponized;
6. avoid gazelle, cannon, rocket, and digital-racing shortcuts.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Stinkmaw

- Stable key: species.stinkmaw
- Stage: Champion
- Canonical record: ../creatures/stinkmaw.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A low six-limbed Champion with a contained amber scent chamber, four dull-red cage-like facial ribs, dry leaf plates, and precise chemical control that makes unpleasant work dignified rather than grotesque.

### Silhouette and proportions

- Height at the shoulder: approximately 84 cm.
- Body length: approximately 176 cm.
- Width with facial lattice open: approximately 98 cm.
- Approximate mass: 168 kg.
- Primary silhouette: low six-limbed body with a broad sealed head chamber.
- Secondary silhouette: four curved facial ribs forming a partly open cage.
- Tertiary silhouette: layered dry back plates and one short venting tail.

The body should appear sturdy and cleanly organized, not swollen, diseased, skeletal, or corpse-like.

### Anatomy

#### Head chamber

The head is a broad oval fungal chamber protected by dry cream and burgundy outer tissue. Two dark attentive eyes sit on the upper sides, separate from the scent aperture.

The chamber contains several small internal scent glands arranged around a central mixing cavity. They are never visible at rest.

#### Lattice hood

Four dull-red to burgundy ribs curve forward around the scent aperture.

They:

- remain partly closed during ordinary social contact;
- open asymmetrically to direct release;
- protect the chamber from debris;
- collect airflow information through small sensory pits;
- fold beside the cheeks while sleeping;
- never function as jaws for biting.

The shape should reference cage stinkhorns without becoming a horror mouth, flower petals, mandibles, or a steel cage.

#### Feeding mouth

A separate small horizontal feeding slit sits beneath the chamber. It handles soft fermented fruit and prepared organic matter. It is not the source of combat scent and should remain visually discreet.

#### Gleba tongue

A dark flexible dispersal pad sits inside the lattice, visible only during strong scent techniques. It resembles dense matte fungal tissue rather than a wet animal tongue.

It:

- holds selected scent compounds;
- retracts completely;
- is cleaned through dry scraping plates;
- remains contained to avoid constant odor.

#### Six limbs

The front pair are precise sorting limbs with broad spatulate pads. The middle pair support the chamber and help pivot. The rear pair are strongest and drive short low movement.

Each foot has dry fibrous edges that resist spoiled material without appearing armored.

#### Back plates

Three broad rows of dry leaflike fungal plates overlap across the back. They:

- protect glands and respiratory folds;
- direct rain away from the chamber;
- produce a quiet rustle used for communication;
- lift during bathing and ventilation.

They are not dead leaves attached as camouflage.

#### Tail vent

A short flattened tail contains a directional vent fold. It helps create airflow through the body while moving and points away from allies during recovery release.

### Materials and surface treatment

- Main body: matte dry fungal skin with leathery flexibility.
- Chamber: sealed velvety tissue with small breathable pores.
- Lattice ribs: rubbery dull-red fungal composite.
- Gleba pad: dark matte granular tissue, never glossy slime.
- Back plates: dry papery folds with bark-dark undersides.
- Feet: dense absorbent-resistant pads.

Avoid exposed rot, pus, wounds, mucus, dripping fluids, wet tongue emphasis, flies permanently surrounding the body, bones, stitches, or diseased skin.

### Color strategy

- Main body: bark brown, muted cream, or warm gray.
- Lattice ribs: burgundy and dull brick red.
- Chamber accents: amber-gold glands beneath opaque tissue.
- Gleba pad: charcoal-plum.
- Back plates: dry leaf brown and peat black.
- Route accent: dusty coral from Puffskip or smoky amber-plum from Plasmire.
- Scent effects: translucent distortion, drifting dust, and behavior of nearby particles rather than bright color clouds.

### Face and emotional readability

Required states:

- Neutral: lattice mostly closed, eyes relaxed, tail vent angled downwind.
- Curious: one rib opens and front sorting pads test the material.
- Content: back plates settle and chamber breathing becomes slow.
- Affectionate: approaches from downwind and keeps the lattice fully sealed.
- Professional focus: eyes narrow slightly, ribs align, body positions around the target zone.
- Self-conscious: lowers the head and checks whether others are moving away.
- Reassured: resumes work after a trusted partner remains nearby.
- Defensive: lattice opens toward a threat while body shields smaller recyclers.
- Overwhelmed: all ribs tense and the chamber swells unevenly.
- Afraid: chamber seals, back plates flatten, and the creature retreats sideways.
- Tired: lies with the head chamber elevated for ventilation.
- High-bond trust: signals before release and waits for the player to move to a safe side.

### Unique visual hook

Stinkmaw directs several different scent functions by opening individual ribs of a sealed four-part lattice toward separate targets or wind directions.

### Size and movement

Stinkmaw uses:

- low six-beat walking;
- careful downwind circling;
- side-stepping around work zones;
- front-pad sorting and lifting;
- short rear-driven bursts away from threats;
- full-body ventilation stretches;
- slow backward movement while keeping the chamber aimed outward.

It cannot sprint for long periods, attack by biting with the lattice, vomit scent, or spread constant passive odor everywhere it travels.

## Care profile

- Preferred foods: fermented fruit, prepared dead organic material, fibrous fungal cakes, mineral-rich vegetables, and controlled protein portions.
- Disliked foods: fresh healthy tissue, heavily perfumed artificial food, excessive grease, and spoiled material beyond safe decomposition stages.
- Preferred training: scent discrimination, wind direction, selective lure, compost sorting, threat repulsion, and release restraint.
- Rest preference: dry ventilated area with clear downwind space and easy bathing access.
- Habitat preferences: compost stations, material-sorting zones, moving air, shade, washable stone, and social areas at a respectful distance.
- Care risks: isolation, punishment for unavoidable scent, sealed stagnant rooms, indiscriminate feeding, forced public display, and using maximum-strength scent for entertainment.

Care should distinguish cleanliness from fragrance. Stinkmaw can be clean while still producing a strong natural signal when needed.

### High-bond behaviour

At high bond, Stinkmaw:

- approaches the player from downwind;
- signals release with two plate rustles;
- allows the chamber exterior and lattice to be cleaned;
- chooses low-intensity scents around young creatures;
- remains nearby during rest without assuming its presence is unwanted;
- trusts the player to explain when another creature's avoidance is sensory rather than personal.

### Stress behaviour

Stress appears as defensive over-release, complete chamber sealing, isolation in refuse zones, compulsive bathing, refusal to eat, or indiscriminate attraction of every scavenger.

Recovery requires neutral social contact, clear ventilation, respectful grooming, controlled scent exercises, and work that demonstrates usefulness without treating the creature as disposable.

## Production notes

- Full illustration: three-quarter work pose with one lattice rib open toward debris, one closed toward an ally, and small recyclers responding in the background.
- Turnaround: front, side, back, top, underside, lattice closed, each rib direction, chamber profile, gleba pad contained, all six feet, and tail vent.
- Portrait: eyes, two lattice ribs, sealed chamber surface, and one dry back plate.
- Silhouette icon: low six-limbed body, broad oval chamber, four curved facial ribs, and short vent tail.
- Habitat animations: compost sorting, airflow test, chamber seal, downwind approach, bath, plate lift, recycler invitation, and social rest.
- Battle animations: Carrion Beacon, Bitter Boundary, Gleba Decoy, Clean Chamber, Saturation, plume disruption, recovery, and defeat seal.
- Route variants: moving wind-guided plume from Puffskip and remembered chemical boundaries from Plasmire.
- VFX: subtle particulate drift, dust movement, air distortion, selected organism reactions, and matte scent residue; no cartoon stink lines, green fog, hazard icons, or flies as permanent effect.
- Audio palette: papery plate rustle, rubbery lattice flex, low chamber pulse, dry scrape, and controlled breathy release.
- Mobile-readability risks: lattice reading as jaws, dark pad looking like a tongue, six limbs becoming clutter, and burgundy palette becoming horror-coded.
- Complexity risks: exposed organs, constant insects, dripping material, skull motifs, excessive teeth, or several bright plume colors.
- Required grayscale test: Stinkmaw must read as a sealed chemical specialist rather than a monster with an open cage mouth.

### Signature technique

**Carrion Beacon** — Stinkmaw opens selected lattice ribs and releases a layered composition that lures chosen targets toward one marked zone, repels incompatible threats, and identifies damaged material for later recycling.

The technique should be shown through airflow distortion, dust motion, animal reactions, and subtle colored particulate traces—not cartoon stink lines or a giant green cloud.

### Rejected directions

- Constantly dripping or rotting body.
- Giant mouth surrounded by cage teeth.
- Comic green stink cloud.
- Permanent swarm of flies.
- Diseased, infected, or zombie presentation.
- Trash-eating joke personality.
- Flower monster using attractive perfume only.
- Uncontrolled scent that harms every nearby creature.

### Approval criteria

The final design must:

1. communicate sealed, selective chemical ecology rather than uncontrolled smell;
2. preserve dignity, social sensitivity, and practical competence;
3. make the lattice clearly directional and non-masticatory;
4. preserve Puffskip and Plasmire inheritance variants;
5. support readable scent control without cartoon or digital effects;
6. avoid horror, disease, joke-monster, and indiscriminate-poison shortcuts.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Mazeplasmod

- Stable key: species.mazeplasmod
- Stage: Champion
- Canonical record: ../creatures/mazeplasmod.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A broad living network with no fixed head, three to five mobile sensory crests, thick amber-plum transport veins, climbing fingers, and selective external memory that turns exploration into shared guidance.

### Silhouette and proportions

- Typical compact travel length: approximately 146 cm.
- Typical active spread: approximately 248 cm long and 182 cm wide.
- Maximum healthy exploration spread: approximately 330 cm across several narrow fronts.
- Height at a sensory crest: approximately 54 cm.
- Approximate mass: 118 kg, redistributed rather than changing substantially.
- Primary silhouette: one broad low central body with two or three major advancing lobes.
- Secondary silhouette: three to five raised sensory crests positioned along the active perimeter.
- Tertiary silhouette: thick visible internal routes and several blunt climbing fingers.

The design must preserve one recognizable core mass even when several fronts extend. It cannot dissolve into a thin map covering an entire floor.

### Anatomy

#### Central reservoir

The middle body is the densest region, holding reserve moisture, nutrients, and inactive tissue. It has a low domed profile with a matte smoky-amber surface.

The reservoir:

- remains bounded during ordinary movement;
- shifts slowly toward the most important route;
- contains one pale protected underside zone;
- thickens during sleep;
- never becomes a brain, heart core, or glowing command center.

#### Advancing fronts

Two to five broad fronts extend from the reservoir. Each ends in:

- several blunt contact fingers;
- a pale cream sensory edge;
- one or more temporary adhesion pads;
- local branching veins;
- a different exploration behavior.

One front may test moisture, another slope stability, and another available width. Fronts can be reabsorbed if their route proves unsafe or redundant.

#### Sensory crests

Three to five raised folds emerge near active fronts. Each crest contains:

- one dark oval sensory node;
- a small field of vibration-sensitive pores;
- a flexible amber hood;
- no permanent face or mouth.

Two or three crests may gather together to create a readable social face. Their grouping, height, and direction carry expression.

#### Transport veins

Several bold plum-brown and rust channels connect the reservoir to active fronts. Their thickness shows where material is being moved.

They:

- widen on successful routes;
- narrow on abandoned routes;
- pulse slowly rather than flash;
- cross only through soft junctions;
- never form geometric circuit patterns.

#### Climbing fingers

Some contact lobes can rise into short broad fingers for walls, roots, rubble, and ledges. They remain rounded and temporary rather than becoming permanent legs or tentacles.

#### Trail film

Mazeplasmod leaves three trail types:

- exploratory contact film that fades quickly;
- warning film with an unpleasant but harmless texture;
- guidance film stable enough for allies to follow for a limited time.

All trails are matte, thin, and environmentally bounded. They are not glowing paths, arrows, minimap lines, or sticky slime traps by default.

### Materials and surface treatment

- Main body: dense matte translucent amber membrane.
- Internal veins: muted plum, rust, walnut, or smoky brown.
- Sensory edges: pale cream with velvety finish.
- Crests: slightly firmer leather-like folds.
- Trail: thin matte film that darkens dust or soil rather than shining.
- Embedded particles: small mineral, bark, and pollen traces from recent routes.

Avoid wet gelatin, glass, neon slime, transparent organs, bubble effects, glossy toy plastic, or a brain-like wrinkled surface.

### Color strategy

- Main body: smoky amber and warm ochre.
- Veins: muted plum-brown and rust.
- Sensory edges: warm cream.
- Nodes: dark seed brown.
- Embedded material: charcoal gray, damp soil brown, and occasional muted jade.
- Trail: faded taupe, clay-darkened soil, or pale dry contact mark.
- Route accent: stronger plum from Plasmire or root ivory and jade from Rootkin.

### Face and emotional readability

Expression comes from crest grouping and flow:

- Neutral: three crests form a loose forward arc.
- Curious: one crest advances while the others remain near the reservoir.
- Pleased: crests lower and transport veins settle into a broad even rhythm.
- Affectionate: two crests gather near the player while one guidance trail remains connected to the resting body.
- Focused: all crests orient toward different route questions.
- Conflicted: two fronts widen while the reservoir oscillates between them.
- Concerned: guidance film thickens near an ally and novel-route exploration slows.
- Afraid: fronts retract and crests gather tightly above the reservoir.
- Overextended: too many narrow fronts appear and vein rhythm becomes uneven.
- Tired: reservoir thickens, crests flatten, and trails are reabsorbed.
- High-bond trust: accepts the player's chosen route even when another is marginally shorter.

### Unique visual hook

Mazeplasmod thinks visibly by sending several crested fronts through different passages, thickening the successful route and reabsorbing the rest while leaving selected physical memory for companions.

### Size and movement

Mazeplasmod uses:

- slow flowing advance through two or three fronts;
- compact rolling-crawl for long travel;
- wall climbing through temporary broad fingers;
- narrow-passage compression;
- obstacle encirclement;
- deliberate branch retraction;
- reservoir transfer toward a chosen route;
- full trail reabsorption before deep rest.

It cannot teleport between fronts, split into independent permanent creatures, become an unlimited puddle, or move every front at full speed simultaneously.

## Care profile

- Preferred foods: soft grains, fungal gels, mineral pulp, fruit mash, and moisture-rich plant matter in distributed small portions.
- Disliked foods: concentrated salt, very dry powder, oily meals, and large food piles encouraging one-front overgrowth.
- Preferred training: maze solving, route comparison, obstacle mapping, compact travel, trail selection, and guiding differently sized allies.
- Rest preference: dim moist ground with one compact sheltered center and room to reabsorb trails.
- Habitat preferences: modular obstacles, roots, caves, mixed surfaces, safe vertical edges, and changing but not chaotic layouts.
- Care risks: drying light, salt-like irritants, limitless open spread, repetitive identical mazes, constant relocation before reabsorption, and forcing instant decisions.

Good care values route quality and learning rather than total floor coverage.

### High-bond behaviour

At high bond, Mazeplasmod:

- leaves a short guidance path from the player to a safe resting place;
- waits for the player to choose between equally safe routes;
- tests routes according to the player's body size and movement limits;
- revisits a previously inefficient path to assist another creature;
- gathers its crests near the player's hand during rest;
- preserves shared expedition mistakes as warning trails rather than erasing them.

### Stress behaviour

Stress appears as excessive branching, inability to commit, repeatedly surrounding the same obstacle, leaving too many permanent-seeming trails, refusing compact travel, or treating every deviation as failure.

Recovery requires clear bounded tasks, trail-cleaning rest, hydration, a limited number of meaningful alternatives, and reassurance that incomplete exploration still has value.

## Production notes

- Full illustration: three-quarter expedition scene with one compact reservoir, three active fronts, several crests, and one selected guidance trail.
- Turnaround: compact form, active spread from top, side reservoir profile, underside, crest close-up, contact fingers, maximum healthy spread, and trail types.
- Portrait: grouped sensory crests above a cream active edge with one bold plum transport vein.
- Silhouette icon: low central dome with three unequal extending fronts and several small raised crests.
- Habitat animations: map object, surround obstacle, compare routes, create detour, reabsorb trail, compact travel, climb root, and clustered sleep.
- Battle animations: Memory Trail, Third Passage, Junction Hold, Front Without Center, trail destruction, overbranching, recovery, and defeat compaction.
- Route variants: rapid novel exploration from Plasmire and resource-junction testing from Rootkin.
- VFX: physical film, displaced dust, dampened soil, fine mineral pickup, and slow vein redistribution; no grids, arrows, icons, or neon lines.
- Audio palette: soft membrane drag, damp brush, low internal pulse, several quiet contact taps, and reabsorption suction without wet comedy.
- Mobile-readability risks: fronts becoming visual clutter, crests reading as eyes everywhere, body looking like a generic slime, and trails resembling UI paths.
- Complexity risks: too many branches, unlimited spread, brain folds, bright channels, microscopic network detail, or multiple independent faces.
- Required grayscale test: Mazeplasmod must retain one core mass, several active fronts, and raised crests without becoming an abstract floor stain.

### Signature technique

**Memory Trail** — Mazeplasmod records movement through selected terrain. Repeated enemy use thickens a resistant warning film that slows or exposes them, while an unused allied alternative receives a thin guidance layer that improves initiative and stability.

The technique must appear as physical contact film, displaced dust, and changed traction—not a tactical grid or glowing map.

### Rejected directions

- Neon slime drawing a map on the floor.
- Brain-shaped body with circuit veins.
- Unlimited swarm splitting into copies.
- Permanent face on every advancing front.
- Tactical arrows or symbols in its trail.
- Instant knowledge of an unexplored region.
- Wet comedic goo behavior.
- Humanoid cartographer emerging from the reservoir.

### Approval criteria

The final design must:

1. preserve one bounded organism despite several active fronts;
2. communicate external memory physically without digital-map shorthand;
3. remain emotionally readable through crest grouping and flow;
4. preserve Plasmire and Rootkin inheritance variants;
5. show uncertainty, testing, revision, and accessibility as competence;
6. avoid generic slime, brain, circuit, and omniscient-pathfinder shortcuts.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Rotward

- Stable key: species.rotward
- Stage: Champion
- Canonical record: ../creatures/rotward.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A low powerful quadruped with dry deadwood-fungal plates, pale flexible repair cords, a protected ventral sorting fold, broad scoop tail, and predecessor-specific surviving anatomy that makes recovery visible without turning damage into horror.

### Silhouette and proportions

- Shoulder height: approximately 88 cm.
- Body length excluding tail: approximately 168 cm.
- Full length with scoop tail extended: approximately 214 cm.
- Approximate mass: 238 kg.
- Primary silhouette: low strong quadruped with an arched segmented back.
- Secondary silhouette: broad shovel-like tail and deep protective chest.
- Tertiary silhouette: pale repair cords crossing selected plate seams and one protected ventral sorting fold.

The body should feel compact and dependable. It must not resemble a hunched sick animal or a walking pile of debris.

### Anatomy

#### Structural body

Rotward has a dense fungal-muscular core protected by several broad dorsal plates. The torso is widest at the shoulders and narrows slightly toward the pelvis.

The underside remains soft but protected by folding chest and abdominal margins.

#### Weathered plates

Five to seven major plates run from neck to hips. Each plate is grown from:

- dry deadwood-like outer tissue;
- living fungal composite beneath;
- cream porous inner surface;
- one flexible growth margin;
- occasional embedded mineral or chitin fragments.

Plates may differ in age, color, and edge shape. They are not pieces of trash strapped to the body.

Healthy plates show wear such as scratches, polished contact zones, repaired cracks, and replacement margins. They must not show exposed bones, rotten holes, gore, or necrotic flesh.

#### Repair cords

Pale cords emerge from protected grooves and cross only where reinforcement is needed. They:

- tighten damaged plate seams;
- bind reclaimed material during curing;
- transfer moisture and nutrients;
- loosen after repair stabilizes;
- can be offered to repair external structures in limited lengths.

They are living mycelial tissues, not stitches, cables, bandages, or glowing seams.

#### Head and face

The head is broad, low, and wedge-shaped with two steady dark eyes beneath a dry brow plate. The snout ends in a tough sorting pad rather than an animal nose.

The mouth has broad flat grinding surfaces suitable for prepared leftovers and fibrous material. It remains closed in the default portrait.

#### Forelimbs and chest

The forelimbs are heavy and end in three broad sorting claws. A reinforced chest pad helps push, brace, and compress material without exposing the underside.

The claws are tools for separating and digging, not weapons designed for slashing.

#### Ventral sorting fold

A protected fold beneath the abdomen opens only during material work. It contains several shallow textured chambers used to:

- separate dry, wet, fibrous, mineral, and unsafe material;
- hold small amounts during transport;
- inoculate usable material with repair fungus;
- reject contaminants.

It must not resemble an exposed stomach, pouch full of trash, industrial sorter, or body-horror cavity.

#### Scoop tail

The broad flattened tail has a cream underside and dark weathered top. It:

- gathers loose debris;
- smooths soil;
- braces the body while lifting;
- forms one side of a temporary shelter;
- carries cured material over short distances.

### Materials and surface treatment

- Main body: dense matte fungal hide.
- Plates: dry wood-like fungal composite with living cream underside.
- Repair cords: flexible pale mycelial rope.
- Chest and feet: clay-dark tough pads.
- Sorting fold: soft layered cream, ochre, and gray tissue kept mostly concealed.
- Reclaimed inclusions: limited chitin, bark, mineral, or woven fiber integrated into new growth.

Avoid metal scraps, plastic, garbage labels, visible nails, stitched skin, wet rot, exposed organs, bone armor, or random object collage.

### Color strategy

- Main body: charcoal brown and warm umber.
- Plates: weathered walnut, rust brown, gray bark, and blackened but healthy dry edges.
- Repair cords and undersides: pale cream and root ivory.
- New growth margins: muted ochre or lichen gray.
- Feet and chest: dark clay brown.
- Predecessor accent: olive, jade, coral, or plum-amber in restrained areas.

No plate should glow. New repair is identified by freshness, moisture, and texture rather than brightness.

### Face and emotional readability

Required states:

- Neutral: head level, repair cords relaxed, tail beside the body.
- Attentive: sorting pad lowers and one foreclaw turns material.
- Content: plates settle evenly and tail curves into a resting barrier.
- Affectionate: offers one cleaned useful fragment or allows inspection of a repaired seam.
- Protective: body angles around a damaged ally or structure.
- Embarrassed: closes the sorting fold quickly after dropping a fragment.
- Determined: chest lowers, claws spread, and cords tighten across working plates.
- Overburdened: too many materials sit beneath raised plates and gait becomes uneven.
- Afraid: tail covers the sorting fold and head withdraws under the front plate.
- Tired: rests on the sternum and leaves some work visibly unfinished.
- High-bond trust: accepts repair from another creature without immediately trying to repay it.

### Unique visual hook

Rotward visibly sorts damaged material beneath a protected fold, binds selected pieces with living cords, and grows them into coherent new plate margins rather than wearing found debris.

### Size and movement

Rotward uses:

- steady low walking;
- broad foreclaw digging;
- tail-assisted scooping;
- chest bracing;
- careful material carrying beneath one plate edge;
- short defensive curls without becoming a ball;
- slow plate-lifting inspection;
- asymmetrical but stable gait reflecting individual repair history.

It cannot roll like an armadillo, consume entire machines, instantly rebuild itself, or fight by throwing random trash.

## Care profile

- Preferred foods: mixed prepared leftovers, fibrous roots, fungal protein, mineral mash, tough vegetable matter, and small fermented portions.
- Disliked foods: unsafe spoiled material, random inedible objects, excessive grease, and diets made only from leftovers.
- Preferred training: sorting, controlled lifting, repair binding, shelter reinforcement, compost preparation, and status conversion.
- Rest preference: dry covered area with organized material storage and a soft underside pad.
- Habitat preferences: repair bench equivalents made from natural materials, compost zones, loose soil, deadwood, washable stone, and quiet recovery spaces.
- Care risks: constant crisis work, public shame, forced exposure of repaired areas, unsafe salvage, lack of discard options, and rewarding only self-sacrifice.

Healthy care includes fresh purpose, recreation, and relationships that do not depend on Rotward always being the one who fixes damage.

### High-bond behaviour

At high bond, Rotward:

- allows the player to inspect and clean plate seams;
- leaves a repair unfinished when rest is needed;
- shares stored material without demanding immediate repayment;
- accepts another creature's repair cord or shelter;
- gives the player a cured fragment associated with a shared recovery;
- sleeps with the sorting fold unguarded near trusted companions.

### Stress behaviour

Stress appears as hoarding every fragment, refusing rest, sealing damaged plates without cleaning them, hiding the sorting fold, working alone in dangerous zones, or treating all material as potentially useful.

Recovery requires predictable rest, permission to discard unsafe material, supportive repair from others, tasks with clear completion, and recognition unrelated to suffering.

## Production notes

- Full illustration: three-quarter restoration scene with sorting claws, one open protected fold, pale cords binding a new plate margin, and scoop tail supporting material.
- Turnaround: front, side, back, top, underside with fold closed, fold working state, all major plates, cord close-up, scoop tail, and compact shelter pose.
- Portrait: steady face beneath one weathered brow plate with a pale repaired seam.
- Silhouette icon: low arched plate body, heavy forelimbs, broad scoop tail, and visible cord break in the plate rhythm.
- Habitat animations: sort piles, discard hazard, bind material, repair shelter, compost, smooth soil, accept help, and relaxed sleep.
- Battle animations: Salvage Mantle, Discard Safely, Cord Mend, Scoop Shelter, Burden, contamination, recovery, and defeat guarded rest.
- Predecessor variants: dew-shelf repair, root-bed restoration, rapid salvage route, or hazard-map sorting.
- VFX: wood dust, fiber tightening, soil movement, matte compost particles, and slow new-growth edge; no inventory icons, digital recycling symbols, glowing stitches, or junk explosions.
- Audio palette: dry plate knock, fibrous cord tension, broad soil scoop, low chest brace, and soft repair creak.
- Mobile-readability risks: plates becoming armadillo armor, cords reading as stitches, sorting fold appearing grotesque, and embedded material becoming clutter.
- Complexity risks: many tiny scraps, visible organs, metal inclusions, excessive asymmetry, permanent damage pose, or comedy-trash behavior.
- Required grayscale test: Rotward must read as a coherent repaired organism rather than an armored armadillo, zombie, or walking junk pile.

### Signature technique

**Salvage Mantle** — Rotward selects one valid negative status, broken object, or terrain hazard, separates unsafe material, binds the usable remainder with repair cords, and grows a temporary protective mantle or support reserve.

The effect must show sorting, binding, and integration. The material should not instantly disappear into a magical inventory or emerge as random armor pieces.

### Rejected directions

- Zombie or diseased body.
- Trash pile with eyes.
- Stitched skin and exposed wounds.
- Armor made from metal scraps.
- Punishment evolution caused by generic neglect.
- Constant sadness or shameful posture.
- Infinite conversion of any object into equipment.
- Recovery portrayed as returning to an untouched perfect body.

### Approval criteria

The final design must:

1. communicate competence, recovery, and reuse rather than failure;
2. show repaired living material without stitches, gore, or junk collage;
3. preserve readable inheritance from all four Rookie predecessors;
4. make safe discarding and accepted help part of its strength;
5. support respectful, partner-friendly emotional readability;
6. avoid zombie, armadillo, trash-monster, and digital-recycling shortcuts.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.
## Canopyweaver

- Stable key: species.canopyweaver
- Stage: Ultimate
- Canonical record: ../creatures/canopyweaver.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

An Ultimate ecosystem manager that turns Bracketusk's protection, Rhizohart's transport, or Mazeplasmod's route memory into a fair, visible network of shade, water, nourishment, and safe passage.

### Silhouette and proportions

- Standing height at shoulder arches: approximately 365 cm.
- Head height at a relaxed stance: approximately 420 cm.
- Body length from face to rear anchor fan: approximately 510 cm.
- Sail span when fully deployed: approximately 620 cm.
- Approximate mass: 1,150 kg.
- Primary silhouette: tall central body supported by four long weight-bearing limbs.
- Secondary silhouette: two folding attachment limbs and three broad suspended fungal sails.
- Head silhouette: narrow vertical wedge with no antlers, horns, or leafy crown.

The body should read as a mobile exchange frame rather than a conventional large herbivore. The chest is deep but narrow. The abdomen hangs between the front and rear leg pairs, leaving room for the folded attachment limbs to reach trunks, roots, and elevated structures.

### Anatomy

#### Head and sensory face

The head is long, flattened, and leaf-shaped without resembling a deer or giraffe muzzle. It contains:

- two large lateral eyes protected by soft shelf brows;
- rows of shallow humidity pits along the jaw edges;
- a flexible lower tasting pad used against bark and soil;
- two short paired airflow folds behind the eyes;
- a small mouth adapted to soft plant matter, fungi, and mineral gels.

The face should appear attentive and contemplative. No branch horns, crown, mane, or humanoid expression is permitted.

#### Shoulder arches

Two broad living arches rise from the shoulders. They are reinforced fungal connective tissue with bark-like upper ridges and porous undersides.

They:

- support the main sails;
- distribute tension between the front and rear body;
- store limited moisture in crescent chambers;
- flex visibly when the creature changes network priority;
- lower during rest to remove tension from the sails.

The arches are anatomical structures, not scaffolding, antennae, or worn harnesses.

#### Fungal sails

Canopyweaver carries three primary sails:

1. **Dorsal shade sail** — adjusts light and catches mist.
2. **Left exchange sail** — favors water and mineral movement.
3. **Right exchange sail** — favors warmth, sugars, and recovery compounds.

Each sail is:

- grown from layered bracket-like tissue;
- broad but not wing-shaped;
- supported by fibrous ribs rather than bones or poles;
- matte sage or muted amber on top;
- pale and porous underneath;
- capable of folding into thick pleats against the flanks.

They must not look like fabric clothing, solar panels, butterfly wings, or mechanical fins.

#### Weight-bearing limbs

The four main legs are long but broad at the joints. Each foot ends in three spreading soil pads and a retractable central root brush.

The limbs:

- maintain slow, stable movement over roots and uneven ground;
- kneel independently so the torso can remain level;
- transmit changes in ground moisture;
- anchor exchange cords during active management;
- brace against wind while sails are open.

#### Attachment limbs

Two smaller limbs fold beneath the chest. They are longer than forearms but lighter than the main legs.

Each ends in:

- two broad gripping lobes;
- one soft sampling pad;
- a bundle of retractable exchange cords;
- a protective hood that closes over the cords when not in use.

These limbs place temporary contacts on trunks, large roots, stone channels, or living structures. They do not permanently fuse Canopyweaver to the environment.

#### Exchange cords

The cords are grouped into a few readable pale bundles. They never resemble cables.

Their states are shown through:

- thickness;
- visible moisture;
- tension;
- slow contraction waves;
- pigment moving through translucent outer tissue.

No glowing network, interface icons, or remote wireless effect should appear.

#### Moisture and nutrient chambers

Three bounded chamber pairs sit inside the lower rib area. They are visible only as shallow changes in body volume and muted color.

The chambers cannot create resources. They temporarily store:

- clean water;
- mineral-rich solution;
- carbon-rich nutritional compounds;
- filtered restorative secretions.

#### Rear anchor fan

The tail region ends in a low spreading fan of thick rootlike lobes. It stabilizes the creature during wide network deployment and protects young plants from trampling while it turns.

### Materials and surface treatment

- Main body: bark-umber fungal hide with a fine longitudinal grain.
- Inner limbs: root-ivory flexible tissue.
- Sails: velvety upper membranes, porous cream undersides, leathery edges.
- Shoulder arches: dense cork-like fungal composite.
- Cords: translucent pale fibers with muted internal pigment.
- Feet: dark loam pads and damp-resistant root brushes.
- Chambers: soft tissue visible through restrained changes in volume.

Avoid wooden branch anatomy, dangling decorative vines, excessive foliage, metallic braces, woven cloth, literal pipes, or transparent tanks.

### Color strategy

- Main body: bark umber and warm walnut.
- Inner surfaces: root cream and muted bone.
- Sails: sage green with pale gray-green edges.
- Exchange accents: muted amber and limited jade.
- Route inheritance: rust from Bracketusk, jade from Rhizohart, plum-brown from Mazeplasmod.
- Feet and ground-contact structures: charcoal loam.
- No neon, cyan, or permanent bioluminescent linework.

### Face and emotional readability

Required states:

- Neutral: sails half-folded, head level, attachment limbs resting beneath the chest.
- Attentive: airflow folds open and the lower tasting pad extends slightly.
- Content: one sail loosens while the head lowers near allied residents.
- Concerned: chambers contract and attachment limbs prepare to sample.
- Decisive: sails divide into clear directional planes.
- Diplomatic: head alternates attention between two competing recipients.
- Overloaded: all cords remain tense and the body refuses to disengage.
- Frustrated: rear anchor fan repeatedly adjusts without committing.
- Afraid: sails close around the torso and the head withdraws between the arches.
- Tired: arches lower, cords retract, and the chest settles near the ground.
- High-bond trust: leaves one region under another creature's care and visibly relaxes the corresponding sail.

### Unique visual hook

Three living fungal sails continuously change angle and tension as bounded resources move through a tall six-limbed body, making ecosystem management readable through posture rather than glowing interfaces.

### Size and movement

Canopyweaver moves with:

- a deliberate four-beat walking rhythm;
- independent kneeling of each main leg;
- careful placement of attachment limbs;
- slow full-body pivots around the rear anchor fan;
- sail folding before passing beneath low structures;
- brief elevated reaches to connect canopy contacts;
- controlled bracing during wind and storms.

It does not gallop, fly, swing through trees, rear dramatically, or move like a crane or construction vehicle.

## Care profile

- Preferred foods: varied leafy plants, soft fruit, cultured fungi, mineral water, root vegetables, and balanced protein-rich detritivore feed.
- Disliked foods: repetitive single-source diets, high stimulants, and meals that demand immediate heavy redistribution.
- Preferred training: multi-target support, terrain prioritization, controlled cord placement, storm bracing, water-routing puzzles, and delegation drills.
- Rest preference: tall quiet space with sails fully supported and no active contacts.
- Habitat preferences: mixed-height plants, roots, water channels, shaded and open zones, elevated perches for smaller residents, and multiple alternative routes.
- Care risks: constant emergency tasks, chronic dehydration, all-sails-open sleeping, excessive recipient count, and praise only for self-sacrifice.

A healthy recovery day includes complete cord retraction, low-light sail care, slow feeding, and another resident managing at least one routine Habitat task.

### High-bond behaviour

At high bond, Canopyweaver:

- asks the player to choose which network region may remain imperfect;
- permits another resident to place one attachment cord;
- folds a sail over a communal rest area;
- reports resource shortage through repeated gentle contact rather than urgent blocking;
- schedules its own disengagement period;
- accepts that an ally may decline redistribution;
- revisits decisions without treating revision as failure.

### Stress behaviour

Stress appears as excessive sampling, constant cord placement, refusal to fold sails, repeatedly changing shade patterns, draining its own chambers below safe reserve, or preventing local residents from making minor decisions.

Recovery requires bounded responsibilities, visible delegation, stable schedules, open resting space, and confirmation that imperfect local conditions are not automatically emergencies.

### Signature technique

**Commons Canopy** — Canopyweaver opens its sails and establishes a bounded zone. At regular intervals the zone directs available moisture, healing, protection, and movement assistance toward participants currently below a declared threshold, while preserving the creature's own minimum reserve.

The effect should look like sail angle changes, cord contractions, droplets, pollen, and shifting shade. It must not resemble a tactical interface or glowing grid.

### Required animation set

- slow six-limbed walk;
- independent kneeling;
- sail opening and folding;
- cord placement, contraction, and retraction;
- moisture sampling;
- delegation gesture;
- overload and safe disengagement;
- storm brace;
- high-bond communal rest.

### Rejected directions

- giraffe with root antlers;
- tree giant carrying hanging gardens;
- walking communications mast;
- winged forest guardian;
- six-legged deer with glowing veins;
- humanoid druid fused to a fungal cape.

### Approval criteria

The final design passes when:

- its silhouette reads as tall, six-limbed, and sail-supported without reading as a known animal with decorations;
- all three Champion origins remain visible only as restrained inheritance variants;
- sails, cords, and chambers have clear biological limits;
- face and posture remain emotionally readable at gameplay scale;
- support actions appear fair, deliberate, and non-magical;
- the design remains coherent after removing every overt digital effect.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Lichen Citadel

- Stable key: species.lichen_citadel
- Stage: Ultimate
- Canonical record: ../creatures/lichen-citadel.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

An Ultimate living refuge built from crust, foliose terraces, water clefts, and eight load-sharing limbs, functioning as defensible pioneer habitat without becoming a literal building.

### Silhouette and proportions

- Resting height: approximately 245 cm.
- Body length: approximately 690 cm.
- Maximum width: approximately 520 cm.
- Approximate mass: 8,400 kg when hydrated.
- Primary silhouette: broad low hill supported by eight short radial limbs.
- Secondary silhouette: four major terraces rising toward an off-center crown.
- Head silhouette: low projecting shelf with a small calm face beneath it.

The body should be wider than tall and asymmetrical enough to feel grown rather than constructed. One side may carry broader moisture terraces while the opposite side contains stronger load-bearing crust.

### Anatomy

#### Head and shelf brow

The head projects from the lowest front terrace. It has:

- two recessed eyes beneath a thick foliose brow;
- a broad mineral-sampling mouth close to the ground;
- paired moisture pits near the jaw hinge;
- short tactile lichen fringes instead of ears;
- no muzzle, beak, horns, or conventional neck.

The face remains small relative to the body but must be readable in portraits through eye movement, brow lift, and head angle.

#### Central thallus core

The internal core is dense, elastic, and layered. It:

- distributes body mass between all eight limbs;
- stores reserve moisture;
- grows replacement crust beneath damaged terraces;
- anchors resident microhabitats without exposing a hollow chamber;
- contracts slowly when the creature prepares to move.

#### Terraces

Four primary terrace bands wrap around the body:

1. **Ground-binding skirt** — seals loose soil and stone beneath the creature.
2. **Shelter terrace** — contains low protected recesses for small residents.
3. **Moisture terrace** — holds shallow clefts and foliose catchment folds.
4. **Crown terrace** — senses weather and controls larger body movement.

The bands must remain organic and irregular. Do not use stairs, walls, battlements, windows, roads, doors, or roof-like symmetry.

#### Water clefts

Shallow depressions between terraces collect mist and rain. They are lined with pale absorbent tissue and can close during movement.

Water clefts:

- never appear as artificial reservoirs;
- remain small relative to the body;
- drain through slow capillary channels;
- support tiny organisms only when the creature is settled;
- close before combat impacts.

#### Shelter recesses

Recesses form where foliose margins overlap. They provide:

- temporary dry refuge;
- reduced wind exposure;
- controlled warmth;
- safe observation openings;
- no ownership or trapping mechanism.

They are not rooms. The creature cannot fully close a resident inside without leaving ventilation and an exit.

#### Eight anchoring limbs

The limbs form four paired stations around the body. Each has:

- a broad mineral-gripping palm;
- three short climbing digits;
- absorbent lichen pads;
- a flexible joint hidden beneath the skirt;
- limited independent vertical movement.

The many limbs let Lichen Citadel bridge cracks, stabilize slopes, and move without collapsing the habitats on its back.

#### Rear balance ridge

The rear terrace narrows into a heavy ridge that drags lightly across the ground during turns. It distributes pressure and smooths unstable substrate after the creature passes.

### Materials and surface treatment

- Core: dense flexible gray-brown fungal tissue with mineral inclusions.
- Crustose center: matte slate and pale mint-gray living crust.
- Foliose margins: leathery sage folds with cream undersides.
- Apothecia accents: limited mustard and rust-orange cups.
- Moisture clefts: dark wet stone-gray lining.
- Limbs: rough mineral-gripping tissue with lichen cushions.
- Shelter interiors: dry cream and muted moss gray.

Avoid literal boulders, masonry, carved architecture, bright green moss blankets, crystal formations, metallic reinforcement, or miniature decorative buildings.

### Color strategy

- Dominant: slate gray and muted sage.
- Secondary: pale mint-gray and cream.
- Accents: mustard lichen, rust-orange apothecia, wet charcoal clefts.
- Lichenback inheritance: broader pale-green variation.
- Bracketusk inheritance: chestnut and rust shelf accents.
- Resident organisms should never add permanent rainbow clutter.

### Face and emotional readability

Required states:

- Neutral: brow low, terrace margins relaxed, limbs evenly spread.
- Attentive: head extends beyond the shelf brow and crown cups lift.
- Welcoming: one shelter margin raises and the nearest path flattens.
- Protective: ground skirt expands and lower terraces close.
- Patient: face nearly disappears while the body remains visibly breathing.
- Concerned: moisture clefts close and resident recesses orient inward.
- Reluctant to move: rear ridge anchors and all limb palms flatten.
- Trusting: opens a continuous safe path across two terraces.
- Overprotective: closes useful routes after the hazard has passed.
- Tired: upper terraces settle and the face rests against the ground.
- Injured: one terrace loses synchronized lift and exposes pale repair tissue.
- High-bond freedom: allows residents to leave while remaining settled.

### Unique visual hook

An eight-limbed living lichen outcrop changes from defensive ridge to habitable terrace through slow integrated body movement, without using any literal architecture.

### Size and movement

Lichen Citadel uses:

- extremely slow eight-limb stepping;
- wave-like lifting from front to rear;
- independent bridging across cracks;
- terrace compression before steep movement;
- broad stationary braces during hazards;
- careful settling that avoids resident recesses;
- long dormant-looking rest periods.

It does not roll, gallop, burrow like a mole, stand upright, swim as an island, or leap.

## Care profile

- Preferred foods: mineral licks, cultured lichen mats, tough fungal crusts, moss gel, clean water, and fibrous plant detritus.
- Disliked foods: sugary concentrates, acidic waste, contaminated mineral feed, and sudden large meals before movement.
- Preferred training: endurance bracing, slope stabilization, careful stepping, controlled terrace opening, hazard absorption, and safe relocation.
- Rest preference: broad stable ground with part of the body exposed to mist and part kept dry.
- Habitat preferences: stone slabs, uneven slopes, shallow water channels, high airflow, small resident shelters, and sufficient turning radius.
- Care risks: forced speed, constant relocation, overcrowded recesses, stagnant water, abrasive cleaning, and damage to living crust.

Healthy care includes long inactive periods, resident-count limits, inspection of hidden undersides, and deliberate migration practice before an emergency.

### High-bond behaviour

At high bond, Lichen Citadel:

- signals before changing terrace angle;
- creates a clear route for residents choosing to leave;
- accepts relocation after another organism can maintain the site;
- allows the player to inspect moisture clefts;
- lowers its face close enough for gentle contact;
- trusts another defender to guard one side;
- recognizes that exposed ground may need sunlight instead of permanent cover.

### Stress behaviour

Stress appears as sealing all shelter recesses, refusing necessary relocation, overbinding soil, holding excess water, repeatedly flattening every nearby surface, or interpreting ordinary resident movement as danger.

Recovery requires a stable relocation plan, visible resident consent, gradual unloading, long rest, and evidence that the previous site will remain viable.

### Signature technique

**Pioneer Rampart** — Lichen Citadel raises one living ridge from its ground-binding skirt, blocks a route or environmental effect, then gradually changes the ridge into safe lichen terrain if it remains undisturbed.

The ridge should grow through tissue spreading, crust binding, and foliose lift. It must not appear as a stone wall summoned from the ground.

### Required animation set

- eight-limb walk;
- wave-like body lift;
- terrace brace, shelter, and establishment;
- water-cleft closure;
- resident-safe movement;
- slope stabilization;
- long still rest;
- deliberate migration start;
- high-bond path opening.

### Rejected directions

- mountain tortoise;
- castle carried on an animal;
- lichen-covered dinosaur;
- floating island guardian;
- stone golem with moss;
- literal mobile village.

### Approval criteria

The final design passes when:

- it reads as a living lichen outcrop rather than architecture or a decorated animal;
- all eight limbs and four terraces serve clear body functions;
- shelter remains voluntary and ecologically bounded;
- Lichenback and Bracketusk origins produce restrained variants rather than separate designs;
- portrait readability survives without showing the entire body;
- the design remains coherent with no digital or magical surface language.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Orchid Pact

- Stable key: species.orchid_pact
- Stage: Ultimate
- Canonical record: ../creatures/orchid-pact.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

An Ultimate covenant whose three living participants negotiate every major action, proving that deep cooperation can increase identity rather than erase it.

### Silhouette and proportions

- Host body length: approximately 290 cm.
- Maximum mantle span: approximately 520 cm.
- Standing height: approximately 150 cm.
- Flower-crown height above the back: approximately 80 cm.
- Approximate combined mass: 260 kg.
- Primary silhouette: low elongated six-limbed glider enclosed by a crescent fungal mantle.
- Secondary silhouette: one asymmetrical flowering crown rising from the left or right shoulder line.
- Head silhouette: broad wedge with two host eyes and no horns, ears, or mammalian muzzle.

The silhouette must remain balanced despite deliberate asymmetry. The flower crown should alter the center of mass and resting posture, not simply decorate one side.

### Triune anatomy

#### Host body

The host is a low arboreal quadruped with an additional stabilizing limb pair.

It has:

- four long grasping limbs used for climbing, landing, and carrying body weight;
- two shorter rear stabilizers that adjust mantle tension;
- a broad chest fused to the inner mantle base;
- a flexible tail-like abdominal keel used during gliding;
- a short face with paired eyes and a tactile lower lip.

The host is warm ivory with subtle brown pore fields and leaf-shadow markings. It should not resemble a cat, dragon, lemur, or salamander with wings.

#### Fungal mantle

The mantle forms a broad crescent around the torso. It is a living partner with its own response rhythm.

It contains:

- two large lateral glide lobes;
- one dorsal moisture fold;
- a pale porous underside;
- muted lavender transport veins;
- small defensive closing ridges;
- sensory pores that react to humidity and airborne compounds.

The mantle can partially refuse deployment by remaining folded. It must not look like fabric, a cape, bat wings, or a detachable glider.

#### Flowering partner

The flowering partner grows from a protected cradle integrated into one shoulder and the mantle base.

It consists of:

- a short flexible stem network;
- three to five broad leaves;
- one primary flower and several dormant buds;
- rootlike contact tissue entering the fungal cradle;
- scent and light-sensing surfaces;
- a retractable pollen chamber.

The flower is not the creature's head. It turns independently, closes during disagreement, and may orient opposite the host's gaze.

#### Three sensory systems

Independent agency is shown through three distinct systems:

- host eyes and head direction;
- mantle pore opening and tension;
- flower orientation, petal spread, and scent release.

No speech bubbles, floating icons, or glowing triad symbol should be required.

#### Shared cradle

The cradle is a deep folded region where host tissue, mantle, and flower roots meet. It:

- exchanges water and compounds;
- cushions movement;
- prevents one partner from drawing unrestricted resources;
- contains soft closure valves controlled by all three systems;
- becomes visibly tense when consensus fails.

#### Limbs and landing anatomy

The four main limbs end in broad grasping hands with two long digits and one opposing pad. The stabilizers end in hooked fungal pads rather than claws.

Landings require:

- host limb extension;
- mantle flare;
- flower closure;
- abdominal keel rotation.

### Materials and surface treatment

- Host skin: warm matte ivory with fine pores and flexible brown pads.
- Mantle top: moss-shadow green and soft brown fungal velvet.
- Mantle underside: pale cream with lavender-gray veins.
- Flower petals: muted plum, lilac, or dusty violet with restrained gold pollen.
- Cradle: soft rootwood brown and pale mycelial lining.
- Limbs: leathery grip tissue with limited moss near protected joints.

Avoid jeweled petals, humanoid ornaments, bright fairy colors, feathered wings, decorative vines, glowing veins, or polished armor.

### Color strategy

- Dominant: warm ivory and deep leaf-shadow green.
- Secondary: pale fungal cream and rootwood brown.
- Flower accent: muted orchid purple.
- Functional accent: pale gold pollen used only during active technique or pollination.
- Rhizohart lineage: muted jade and copper mineral traces.
- Orchidwisp lineage: lavender membrane markings and softer moss green.

### Face and emotional readability

Required states:

- Neutral agreement: host looks forward, mantle relaxed, flower half-open.
- Curiosity: host leans, mantle pores open, flower turns toward the stimulus.
- Affection: host lowers near the player while the flower opens and mantle softens.
- Disagreement: all three systems orient in different directions.
- Deliberation: host stills, mantle pulses slowly, flower closes halfway.
- Consensus: flower opens, mantle tension equalizes, host shifts into motion.
- Coercion stress: one system remains rigid while the others overcompensate.
- Fear: mantle encloses the cradle and flower retracts.
- Exhaustion: host rests, mantle lies flat, flower closes completely.
- High-bond inclusion: all three orient toward the player before a decision.
- High-bond independence: one partner declines an interaction without the others becoming distressed.

### Unique visual hook

Three visibly independent living systems continuously negotiate posture inside one asymmetrical gliding body, making consent and cooperation readable without humanoid dialogue.

### Size and movement

Orchid Pact uses:

- deliberate six-limb canopy climbing;
- long low glides rather than powered flight;
- coordinated mantle flares for landing;
- careful body rolls to protect the flower crown;
- short ground runs when the mantle remains folded;
- three-part pauses before major movement;
- controlled pollen release after stable landing.

It does not hover, flap like a bird, fly indefinitely, rear upright, cast spells through the flower, or use the mantle as clothing.

## Care profile

- Preferred foods: nectar, soft fruit, cultured fungi, mineral water, pollen gels, tender leaves, and balanced protein feed.
- Disliked foods: harsh stimulants, excessive sugar, dry fibrous meals before gliding, and food offered only to one participant.
- Preferred training: cooperative target selection, gentle gliding, three-stage timing, plant care, controlled linking, and consent-response exercises.
- Rest preference: elevated cradle with stable humidity, morning light, and enough room for the mantle to open partially.
- Habitat preferences: canopy modules, flowering plants, quiet routes, soft landing zones, humidity gradients, and multiple resting choices.
- Care risks: forced commands, repeated rough combat, removing access to flowers, treating the flower as decoration, and rewarding only perfect agreement.

Healthy care acknowledges separate signals. A refusal by one partner should trigger reassessment rather than punishment.

### High-bond behaviour

At high bond, Orchid Pact:

- includes the player in its decision ritual;
- allows each partner to greet separately;
- refuses a command without damaging the relationship;
- asks the player to choose between two acceptable priorities;
- permits inspection of the shared cradle;
- accepts temporary separation of a dormant bud when ecologically necessary;
- rests with one partner still alert while the others recover.

### Stress behaviour

Stress appears as the host moving before the mantle is ready, the mantle closing against necessary action, the flower withholding pollen, uneven resource withdrawal, repeated aborted glides, or one partner dominating every decision.

Recovery requires low-pressure choices, separate care for each partner, safe light and humidity, no forced deployment, and opportunities for the three systems to complete a decision without urgency.

### Signature technique

**Reciprocal Bloom** — Orchid Pact invites up to three participants into a temporary covenant. Each declares one priority among protection, healing, movement, or energy. The pact then redistributes bounded benefits and burdens according to those priorities, ending automatically if any participant crosses its safety limit.

The technique should be shown through host posture, mantle opening, flower orientation, physical contact, pollen, and changing movement. No glowing triangle or abstract link beam is required.

### Required animation set

- six-limb walk and climb;
- long glide and landing;
- mantle refusal and deployment;
- flower orientation and closure;
- host deliberation;
- consensus ritual;
- pact invitation and voluntary release;
- Discord stress;
- high-bond communal rest.

### Rejected directions

- humanoid flower priestess;
- dragon with orchid antlers;
- butterfly fairy with plant companion;
- animal wearing a flower saddle;
- three fused heads;
- glowing symbiosis emblem on the chest.

### Approval criteria

The final design passes when:

- host, mantle, and flower are all visually necessary and behaviorally independent;
- the body remains one coherent silhouette;
- consent and disagreement are readable at gameplay scale;
- Rhizohart and Orchidwisp routes produce restrained variants;
- the form remains capable in combat without becoming a caster or humanoid;
- no digital, angelic, fairy, or mechanical language is needed.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Spore Tempest

- Stable key: species.spore_tempest
- Stage: Ultimate
- Canonical record: ../creatures/spore-tempest.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

An Ultimate atmospheric controller that transforms Sporehorn's directional momentum or Stinkmaw's chemical signaling into a carefully timed migrating weather system.

### Silhouette and proportions

- Mantle span: approximately 1,180 cm.
- Body length including streamers: approximately 860 cm.
- Central body length: approximately 250 cm.
- Mantle depth at rest: approximately 85 cm.
- Approximate mass: 720 kg.
- Primary silhouette: broad layered crescent resembling a moving front rather than two wings.
- Secondary silhouette: small suspended central body and four long trailing humidity streamers.
- Head silhouette: low wedge beneath the leading mantle edge with no beak or conventional neck.

The front edge should be irregular and layered. The silhouette must not become a perfect manta, bird, kite, or aircraft.

### Anatomy

#### Central body

The central body hangs beneath the mantle and contains:

- two lateral eyes protected by downward shelf brows;
- a short sampling mouth;
- paired pressure chambers;
- attachment muscles for mantle folds;
- compact grasping limbs used only during landing and rest;
- a ventral ballast fold that shifts weight during turns.

The body remains visibly alive and muscular, not merely a payload beneath a sail.

#### Layered fruiting mantle

The mantle contains five major functional bands:

1. **Leading sampler band** — reads airflow and collects environmental particles.
2. **Lift band** — broadest structural tissue.
3. **Spore band** — stores dry directional spores.
4. **Scent band** — carries bounded chemical compounds.
5. **Seed-capsule band** — protects heavier propagules for controlled release.

Each band can fold independently but remains connected to the same living core. No band is a feather, wing panel, engine flap, or detachable membrane.

#### Ventral pore fields

The underside carries broad patterns of pores grouped into readable zones. They:

- release warm humid air;
- shape particle flow;
- maintain lift during gradual turns;
- close against contamination;
- darken when overpressurized.

The pore pattern must remain organic and asymmetrical, never geometric like vents or circuitry.

#### Pressure chambers

Two major chambers sit beside the central body. They compress alternately.

They:

- store limited pressure from gliding and thermal gradients;
- cannot produce explosive force;
- require cooldown and rehydration;
- change body volume visibly;
- inherit structure from Sporehorn when relevant.

#### Scent reservoirs

Small sealed reservoirs sit inside the posterior mantle band. They store distinct compounds without mixing.

The creature can release:

- invitation scent;
- repellent scent;
- navigation scent;
- decomposition marker;
- calming settlement cue.

Reservoirs are more developed in Stinkmaw-derived individuals.

#### Humidity streamers

Four long dry streamers trail behind the mantle. They are flattened cup-and-ribbon fungal tissues that:

- twist with turbulence;
- absorb small amounts of moisture;
- indicate unsafe crosswinds;
- close during storms;
- assist landing alignment.

#### Landing limbs

Six compact limbs fold beneath the central body. Four take weight; two manipulate branches, stone, or anchor roots during rest.

### Materials and surface treatment

- Mantle tops: dry velvety ochre, coral, and storm-gray fungal tissue.
- Mantle undersides: pale porous cream.
- Central body: matte brown and warm beige flexible hide.
- Scent bands: dull burgundy, never bright red or toxic green.
- Pressure chambers: soft dimpled puffball tissue.
- Streamers: papery tan with darker humidity stains.
- Seed capsules: dry fibrous pods integrated beneath the rear band.

Avoid feathers, transparent synthetic membranes, metal, exhaust ports, jet-like nozzles, glowing clouds, lightning patterns, or fantasy storm armor.

### Color strategy

- Dominant: dusty coral, golden ochre, and pore cream.
- Secondary: storm gray and dry tan.
- Scent accent: muted burgundy and amber.
- Sporehorn lineage: brighter ochre and brick-coral pressure chambers.
- Stinkmaw lineage: darker bark-black edges and layered scent bands.
- Clouds should remain cream, gray, tan, pale gold, or muted scent colors.

### Face and emotional readability

Required states:

- Neutral glide: mantle bands evenly spread and streamers stable.
- Alert: sampler band angles down and eyes widen.
- Curious: one streamer curls toward an airflow source.
- Confident: pressure chambers alternate smoothly.
- Concerned: seed band closes and scent reservoirs seal.
- Restrained: all release pores close despite full chambers.
- Restless: mantle ripples and central limbs repeatedly reposition.
- Overextended: front edge sags and streamers tangle.
- Afraid: mantle folds around the central body.
- Tired: lands with pressure chambers deflated and bands layered flat.
- High-bond trust: delays release after the player's warning despite ideal wind.

### Unique visual hook

A single airborne organism visibly changes the order and angle of five living mantle bands to create different ecological phases within one moving atmospheric front.

### Size and movement

Spore Tempest uses:

- long gliding migrations;
- broad banking turns;
- pressure-assisted altitude corrections;
- slow mantle-wave steering;
- streamer-guided landing spirals;
- compact six-limb crawling while grounded;
- full mantle closure during severe weather.

It does not flap like a bird, hover like a machine, fire explosive bursts, summon supernatural wind, or remain airborne without rest and weather support.

## Care profile

- Preferred foods: light energy-rich fruit, soft fungi, nectar, seed pulp, mineral gels, and small frequent protein portions.
- Disliked foods: heavy meals before flight, contaminated spores, excessive stimulants, and repetitive dry feed.
- Preferred training: front shaping, crosswind reading, controlled release, destination targeting, landing spirals, scent separation, and restraint drills.
- Rest preference: large elevated dry platform with mantle support and stable airflow.
- Habitat preferences: open vertical space, wind corridors, multiple landing zones, seasonal plants, and isolated release practice areas.
- Care risks: confinement, constant flight, poor ventilation, mixed propagules, release without destination, and praise based only on distance traveled.

Healthy care includes grounded days, cleaning of pore fields, separate reservoir checks, and post-release monitoring.

### High-bond behaviour

At high bond, Spore Tempest:

- waits for a complete release check;
- circles back to verify the front's edge;
- allows the player to close one release band;
- lands before pressure fatigue becomes dangerous;
- distinguishes a useful distant destination from the urge to keep moving;
- folds into a grounded shelter during harmful weather;
- accepts that some isolated habitats should remain isolated.

### Stress behaviour

Stress appears as premature release, refusal to land, mixing scent reservoirs, excessive circling, dispersing without viable destination, keeping all bands open in poor weather, or using movement to avoid local responsibilities.

Recovery requires open but bounded flight space, explicit destination planning, full mantle cleaning, pressure cooldown, quiet grounded rest, and opportunities to observe successful local succession.

### Signature technique

**Succession Front** — Spore Tempest deploys a broad moving zone. The zone first samples the field, then carries spores and scent, then settles to modify visibility and traction, and finally leaves one selected bounded terrain effect if the creature maintains control through the full sequence.

The front should remain physical: layered particles, humidity, scent behavior, leaves, seeds, and changing ground. It must not appear as a magical storm wall.

### Required animation set

- takeoff and pressure-assisted rise;
- long glide;
- layered banking turn;
- band-specific release;
- streamer turbulence response;
- front cancellation;
- grounded six-limb crawl;
- full mantle fold;
- high-bond delayed release.

### Rejected directions

- manta ray with mushrooms;
- jet-powered fungus;
- winged storm deity;
- cloud whale;
- mushroom airship;
- glowing weather satellite organism.

### Approval criteria

The final design passes when:

- its silhouette reads as an airborne layered fruiting front rather than a known flying animal;
- all five bands have clear functions without visual overload;
- Sporehorn and Stinkmaw routes remain visible as restrained variants;
- grounded, resting, and stressed states remain emotionally readable;
- atmospheric effects are physical, bounded, and ecologically consequential;
- no digital, mechanical, or supernatural storm language is required.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Labyrinth Sage

- Stable key: species.labyrinth_sage
- Stage: Ultimate
- Canonical record: ../creatures/labyrinth-sage.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

An Ultimate guidance organism with no permanent head, several temporary observation cups, and a folded central mantle that values accessibility, memory, and compassionate detours over simple efficiency.

### Silhouette and proportions

- Compact central mantle length: approximately 210 cm.
- Typical active spread: approximately 620 cm.
- Maximum healthy expedition spread: approximately 1,180 cm.
- Raised sensory-cup height: approximately 95 cm.
- Approximate mass: 480 kg when compact and up to 620 kg when fully hydrated.
- Primary silhouette: broad folded central mantle surrounded by three to seven mobile corridor lobes.
- Secondary silhouette: temporary sensory cups rising from active fronts.
- No permanent front, head, tail, or fixed limb count.

The central mantle must remain visible in every healthy configuration. It prevents the creature from reading as an unbounded puddle or flat texture covering the environment.

### Anatomy

#### Central folded mantle

The mantle is a dense layered reserve body. It contains:

- stored nutrients and moisture;
- the oldest retained route memories;
- protected contractile tissue;
- dormant sensory cups;
- pale separator membranes between active route bundles.

It resembles a folded jelly fungus or layered plasmodial cushion rather than a brain, shell, or backpack.

#### Mobile corridors

Three to seven broad lobes extend from the mantle. Each corridor has:

- a thick plum-brown flow channel;
- a smoky amber outer membrane;
- a cream contact edge;
- several blunt climbing fingers;
- one return channel for reabsorption.

Corridors may branch once or twice near obstacles, but dense fractal complexity is prohibited at gameplay scale.

#### Sensory cups

Temporary cups rise at important junctions. They are shallow fungal bowls containing:

- chemical receptors;
- pressure-sensitive membranes;
- two or three dark visual nodes;
- airflow fringes;
- a flexible base allowing orientation.

The cups act like observation points, not separate heads. They may flatten and reappear elsewhere.

#### External trail classes

Labyrinth Sage leaves three physically distinct trail types:

1. **Open trail** — pale thin contact film marking a recently viable route.
2. **Weighted trail** — darker dry ribbon marking repeated cost, danger, or congestion.
3. **Shelter trail** — soft fibrous edge indicating a slower accessible path.

Trails fade, peel away, or are reabsorbed. They are not permanent slime, paint, light, symbols, or map lines.

#### Choice membranes

At route forks, small folded membranes rise from the central mantle or corridor junction. Their angle shows the creature's current recommendation.

The membranes:

- can display more than one viable route;
- lower if the recommendation becomes obsolete;
- remain physically connected to sampled paths;
- never display arrows, words, icons, or geometric signs.

#### Compact travel form

For narrow passages, the mantle gathers corridors into a low oval body. Sensory cups flatten, trails are reabsorbed, and the front forms from whichever edge contacts the new space first.

### Materials and surface treatment

- Central mantle: smoky amber translucent tissue with matte outer haze.
- Flow channels: broad plum-brown and rust organic veins.
- Contact edges: pale cream, soft, and lightly fibrous.
- Sensory cups: thin pearl-gray membranes with dark organic nodes.
- Trails: removable matte ribbons, contact films, and pale fibers.
- Climbing fingers: denser amber tissue with mineral-gray gripping surfaces.

Avoid wet glossy slime, luminous veins, perfect maze patterns, map graphics, data-like lines, stone tablets, robes, or sage accessories.

### Color strategy

- Dominant: smoky amber and muted plum-brown.
- Secondary: cream contact edges and fog gray.
- Mineral accents: restrained charcoal and dull silver-gray.
- Mazeplasmod lineage: warmer amber and clearer plum channels.
- Orchidwisp lineage: lighter membrane cream, moss-gray, and faint muted violet.
- Trail differences must remain readable without bright colors.

### Face and emotional readability

Required states:

- Neutral: two cups raised near the same corridor and mantle loosely folded.
- Curious: several short fronts test different textures.
- Confident: one recommended membrane rises while alternatives remain open.
- Concerned: weighted trails darken and cups turn toward a traveler.
- Patient: corridors remain still while another chooses.
- Uncertain: cups divide among several routes and the recommendation membrane stays low.
- Overthinking: excessive short branches form without committing.
- Trusting: lowers its preferred membrane after the player chooses another viable route.
- Afraid: corridors retract rapidly and cups flatten.
- Tired: compact form with only one low cup active.
- Injured: one return channel fails to reabsorb evenly.
- High-bond compassion: preserves a slower shelter trail even after the fastest route becomes safe.

### Unique visual hook

A large folded reserve body sends out several temporary sensory corridors and writes three kinds of removable physical memory into the terrain, making guidance visible without a fixed face or digital map.

### Size and movement

Labyrinth Sage uses:

- slow radial spreading;
- sequential corridor extension and retraction;
- temporary bridging over gaps;
- compact rolling-glide through narrow spaces;
- cup raising and flattening;
- trail peeling and reabsorption;
- whole-body weight transfer between several fronts.

It does not teleport between trails, draw instant maps, flow as unrestricted liquid, levitate, or transform into a humanoid sage.

## Care profile

- Preferred foods: soft grains, fungal gels, mineral-rich moisture, decayed fruit, plant sugars, and small detritivore protein portions.
- Disliked foods: heavy dry meals, high salt, strong irritants, and feeding during maximum spread.
- Preferred training: route variety, changing mazes, evacuation planning, accessibility challenges, repeated-action analysis, and safe trail removal.
- Rest preference: dim moist chamber with smooth ground and enough room to compact fully.
- Habitat preferences: several route types, movable obstacles, vertical and horizontal passages, soft substrates, and clearly marked rest zones.
- Care risks: repetitive layouts, constant urgency, forced maximum spread, trail contamination, salt exposure, and treating hesitation as failure.

Healthy care includes complete trail reabsorption, low-stimulation rest, and occasional tasks with no single optimal answer.

### High-bond behaviour

At high bond, Labyrinth Sage:

- asks the player to choose which cost matters most;
- preserves the player's successful unconventional routes;
- allows another traveler to erase one outdated recommendation;
- creates an accessible path even when no current ally needs it;
- trusts verbal or gestural reports enough to investigate them physically;
- retracts from a solved area instead of optimizing it indefinitely;
- remains beside an uncertain traveler without moving ahead.

### Stress behaviour

Stress appears as excessive branching, refusal to commit, treating every unfamiliar action as dangerous, preserving obsolete weighted trails, repeatedly rechecking safe ground, or surrounding a traveler with too many choices.

Recovery requires bounded puzzles, clear stopping conditions, compact rest, trusted external observations, and low-stakes routes where imperfect decisions remain recoverable.

### Signature technique

**The Way Already Tried** — Labyrinth Sage records a completed hostile action or route. Repeating it accumulates physical and tactical cost, while affected allies receive one safer alternative route, target, or timing window based on terrain the creature has actually sampled.

The effect is shown through weighted dry trails, raised choice membranes, and altered movement. It must not appear as a prediction interface or time magic.

### Required animation set

- radial corridor spread;
- compact travel;
- cup raise, orientation, and flattening;
- trail placement, drying, peeling, and reabsorption;
- recommendation membrane gesture;
- excessive-branch stress;
- compassionate detour;
- high-bond waiting behavior.

### Rejected directions

- robed slime sage;
- glowing maze creature;
- liquid computer network;
- giant psychic brain;
- many-eyed prophecy blob;
- map projected from the body.

### Approval criteria

The final design passes when:

- the central mantle remains recognizable in every state;
- guidance is readable without a fixed humanoid face;
- trails appear physical and removable rather than digital;
- both Champion routes produce restrained, coherent variants;
- the creature offers choices instead of controlling travelers;
- no supernatural prophecy or technology is needed.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.
## Molder Regent

- Stable key: species.molder_regent
- Stage: Ultimate
- Canonical record: ../creatures/molder-regent.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

An Ultimate ecological steward that turns Stinkmaw's chemical sorting or Rotward's reclamation into precise, reversible governance of decomposition.

### Silhouette and proportions

- Shoulder height: approximately 270 cm.
- Body length: approximately 560 cm.
- Maximum width: approximately 320 cm.
- Approximate mass: 4,600 kg.
- Primary silhouette: heavy low quadruped with four pillar limbs.
- Secondary silhouette: two smaller sorting arms beneath the chest and five sealed dorsal chambers.
- Head silhouette: broad low wedge with sampling crown and no humanoid face.

The body should feel deliberate and stable rather than predatory. Dorsal chambers form an irregular functional cluster, never a crown, throne, mushroom hat, or castle silhouette.

### Anatomy

#### Sampling head

The head remains close to the ground and includes:

- two small recessed eyes;
- a broad sealed mouth used for intake only after sampling;
- four short chemical feelers around the jaw;
- a pale sampling plate beneath the nose;
- paired airflow folds protecting the mouth from concentrated fumes.

The face should communicate caution and judgment through pauses, feeler position, and boundary placement rather than menace.

#### Sorting arms

Two smaller arms fold beneath the chest between the front pillar limbs. Each ends in:

- a broad sampling palm;
- two blunt separating digits;
- absorbent test pads;
- a retractable pale boundary ribbon;
- one small sealed pouch for collected samples.

They are not humanoid hands. Their movement is slow, low, and close to the material being tested.

#### Dorsal chamber set

Five major chambers grow along the back:

1. **Dry chamber** — handles wood, fiber, and brittle plant matter.
2. **Wet chamber** — handles soft biomass and saturated residue.
3. **Mineral-binding chamber** — separates useful mineral inclusions.
4. **Containment chamber** — seals dangerous or unknown material.
5. **Return chamber** — cultures safe decomposers and restorative compounds.

The chambers resemble sealed cups, fingers, or layered fungal vessels. They are organic and asymmetrical, with no lids, labels, lights, tubes, or mechanical valves.

#### Pale boundary bands

Broad cream bands wrap the lower neck, torso, and sorting arms. They produce temporary physical boundary ribbons that:

- mark the edge of treatment;
- absorb excess compounds;
- prevent spread into living tissue;
- dry and peel away after use;
- visibly discolor when classification is uncertain.

#### Four pillar limbs

Each limb has a wide four-lobed foot capable of isolating ground pressure. The creature can anchor around a work site without stepping onto it.

#### Ventilation skirt

A layered skirt beneath the flanks controls airflow under the body. It opens during compost work, closes during contamination, and prevents heat buildup.

#### Mouth and digestion

Only material approved after sampling enters the mouth. Digestion occurs in several stages and produces:

- nutrient paste;
- dry structural fiber;
- mineral residue;
- safe decomposer cultures;
- unusable sealed waste.

No gore, exposed stomach, leaking decay, or horror anatomy is permitted.

### Materials and surface treatment

- Main body: matte black-brown fungal hide with dense cork texture.
- Chamber surfaces: burgundy, olive-gray, and muted gold leathery tissue.
- Boundary bands: pale cream, smooth, and slightly absorbent.
- Sorting arms: dark flexible tissue with pale test pads.
- Ventilation skirt: layered dry fungal folds.
- Feet: compact soil-dark pads resistant to contamination.
- Internal products: restrained earth colors, never luminous fluids.

Avoid crowns, robes, exposed rot, maggots as permanent decoration, green poison mist, bones, skull motifs, metallic containers, or laboratory aesthetics.

### Color strategy

- Dominant: black-brown and charcoal bark.
- Secondary: dull burgundy and olive-gray.
- Boundary tissue: bone cream.
- Functional accents: muted gold and amber glands.
- Stinkmaw lineage: deeper burgundy and amber scent points.
- Rotward lineage: weathered gray-brown plates and pale repair cords.

### Face and emotional readability

Required states:

- Neutral: feelers folded, chambers sealed, boundary bands pale.
- Sampling: head low, feelers spread, one sorting palm touching material.
- Approval: selected chamber opens slightly and the boundary remains clear.
- Rejection: containment chamber closes and repellent folds lift.
- Concern: boundary band darkens near living tissue.
- Authority: pillar stance widens and sorting arms place a precise treatment edge.
- Doubt: all chambers remain closed while samples are compared.
- Overcontrol: boundaries expand beyond the actual hazard.
- Fear: containment chamber dominates posture and ventilation skirt seals.
- Tired: chamber cluster lowers and sorting arms rest beneath the chest.
- High-bond review: pauses treatment and offers a sample to the player or another expert.

### Unique visual hook

Five sealed fungal chambers and pale physical boundary ribbons make classification and restraint readable before any decomposition effect occurs.

### Size and movement

Molder Regent uses:

- slow four-limb walking;
- careful stance placement around treatment sites;
- low sorting-arm sweeps;
- chamber-specific opening sequences;
- ventilation-skirt pulses;
- short heavy pushes to separate material;
- long motionless sampling pauses.

It does not rear upright, cast decay beams, spread passive rot, charge like a predator, or command undead organisms.

## Care profile

- Preferred foods: decomposed wood, fermented plant matter, mineral-rich fungi, fibrous detritus, cultured decomposer feed, and small clean protein portions.
- Disliked foods: fresh living tissue, highly processed sugar, unknown contaminated material, and meals mixed without classification.
- Preferred training: material sorting, boundary accuracy, selective barrier removal, ventilation timing, safe refusal, and restoration review.
- Rest preference: dry ventilated shelter away from active compost and resident sleeping zones.
- Habitat preferences: separate sorting areas, deadwood, compost modules, clean sample trays, open airflow, and protected living plants for boundary practice.
- Care risks: constant crisis work, ambiguous mixed waste, poor airflow, praise only for removal speed, and social rejection.

Healthy care includes regular tasks where the correct decision is to leave material unchanged.

### High-bond behaviour

At high bond, Molder Regent:

- presents uncertain samples before acting;
- accepts a second opinion without interpreting it as defiance;
- leaves culturally or emotionally important material untouched;
- allows safe natural decay instead of processing everything;
- schedules rest before opening the next chamber;
- teaches others to read boundary discoloration;
- closes a treatment zone when the player identifies living recovery.

### Stress behaviour

Stress appears as refusing all decomposition, expanding containment too widely, repeatedly resampling harmless material, opening several chambers at once, treating uncertainty as contamination, or working without ventilation and rest.

Recovery requires clear categories, peer review, isolated low-risk tasks, safe ventilation, scheduled inactivity, and visible examples of healthy natural decay.

### Signature technique

**Measured Rot** — Molder Regent samples one target or terrain feature, establishes a pale boundary, then selectively decomposes approved armor, barrier, residue, or dead material while preserving living tissue and recoverable components.

The visual sequence must be sample, boundary, chamber selection, localized breakdown, and closure. There is no instant disintegration wave.

### Required animation set

- heavy quadrupedal walk;
- material sampling;
- sorting-arm classification;
- boundary placement and peeling;
- chamber-specific opening;
- ventilation skirt pulse;
- treatment cancellation;
- second-opinion offer;
- high-bond rest.

### Rejected directions

- crowned fungus bear;
- necromancer with mushroom throne;
- plague beetle;
- rotting corpse creature;
- poison gas tank;
- compost factory animal.

### Approval criteria

The final design passes when:

- it reads as controlled ecological stewardship rather than disease or horror;
- chamber functions remain understandable without labels on the body;
- boundaries visibly protect living tissue;
- Stinkmaw and Rotward routes produce restrained variants;
- the form appears authoritative but reviewable and non-humanoid;
- no digital, industrial, or necromantic language is required.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Mycoforger

- Stable key: species.mycoforger
- Stage: Ultimate
- Canonical record: ../creatures/mycoforger.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

An Ultimate maker whose broad compression jaw, reusable texture plates, and resin glands transform Bracketusk's defense, Sporehorn's pressure, or Rotward's salvage into practical biological craft.

### Silhouette and proportions

- Shoulder height: approximately 235 cm.
- Body length excluding rear mold tail: approximately 470 cm.
- Maximum width across forearm plates: approximately 285 cm.
- Approximate mass: 3,100 kg.
- Primary silhouette: long low six-limbed body supported by two rear weight-bearing pairs.
- Secondary silhouette: broad forward compression jaw and enlarged dexterous forelimbs.
- Rear silhouette: flattened mold tail with layered texture ridges.

The body should read as a living press and careful craft organism, not as a beetle with tools attached. Weight is concentrated low and behind the forelimbs so the jaw can compress material without tipping the creature forward.

### Anatomy

#### Head and compression jaw

The head is broad and wedge-shaped. A split lower jaw opens into two large curved compression plates.

The jaw:

- grips bundles without piercing them;
- presses material against the upper palate mold;
- changes curvature through flexible fungal cartilage;
- contains drainage grooves for excess water or resin;
- closes asymmetrically for tapered shapes;
- never resembles a sword, vice, industrial clamp, or metal tool.

The mouth used for feeding sits deeper behind the compression plates and remains small.

#### Sensory face

The face includes:

- two forward-lateral eyes;
- four short fiber-testing feelers;
- paired moisture pits;
- a broad scent pad for detecting contamination;
- no horns, antennae, visor, or humanoid brow.

#### Six-limbed arrangement

The body has:

- one dexterous front pair;
- one central load-bearing pair;
- one rear stabilizing pair.

The front pair manipulates and textures material. The central pair bears most body mass. The rear pair anchors during compression and controls the mold tail.

#### Forearm texture plates

Each forearm carries three reusable living texture surfaces:

1. **Ribbed plate** — aligns long fibers.
2. **Dimpled plate** — creates impact-absorbing voids.
3. **Smooth plate** — seals moisture and forms splints.

The surfaces grow from the arm and regenerate after use. They do not detach as tools or rotate mechanically.

#### Resin glands

Paired amber glands sit behind the front shoulders. They secrete limited compounds for:

- temporary bonding;
- waterproofing;
- flexible wound-safe lining;
- controlled curing;
- later biological breakdown.

Resin is warm amber or muted gold and never glows.

#### Mycelial inoculation fringes

Short cream fringes around the jaw, forearms, and tail introduce selected fungal threads into prepared material. They remain grouped and readable rather than becoming dense hair.

#### Mold tail

The broad flattened tail contains four reusable relief zones. It supports curved pieces, arches, broad plates, and hollow tubes while they cure.

The tail is:

- flexible enough to release finished material;
- strong enough to brace a temporary structure;
- protected by bark-brown composite ridges;
- never a hammer, saw, shield, or workbench.

#### Material panniers

Two shallow body folds above the central limbs carry small amounts of sorted material. They are open biological cradles, not bags or containers, and cannot hold large inventories.

### Materials and surface treatment

- Main body: warm bark-brown fungal hide with black-chitin reinforcement at high-load joints.
- Compression jaw: cream mycelial composite with dark gripping margins.
- Forearm plates: matte cream, rust, and charcoal textures.
- Resin glands: translucent amber.
- Inoculation fringes: pale fibrous tissue.
- Tail molds: layered bark and leathery fungal undersides.
- Feet: dark loam pads with mineral-resistant rims.

Avoid metal tools, belts, aprons, backpacks, armor, rivets, glowing resin, industrial nozzles, or humanoid hands.

### Color strategy

- Dominant: warm bark brown and charcoal chitin.
- Secondary: cream mycelium and muted rust.
- Functional accent: restrained amber resin.
- Bracketusk lineage: chestnut and pore-cream shelves.
- Sporehorn lineage: golden ochre and brick-coral pressure tissue.
- Rotward lineage: weathered gray-brown and pale repair fibers.

### Face and emotional readability

Required states:

- Neutral: jaw plates partly open, forearms resting inward, resin glands calm.
- Curious: feelers spread across a new material.
- Focused: eyes narrow slightly and one texture plate presses forward.
- Satisfied: jaw relaxes and tail gently releases a cured piece.
- Concerned: scent pad withdraws and material is moved to isolation.
- Generous: offers a finished object without retaining contact.
- Overbuilding: keeps adding layers after the object is already functional.
- Frustrated: repeatedly reshapes the same edge.
- Afraid: jaw closes, front limbs cover the glands, tail curls beneath the body.
- Tired: resin flow slows and forearm plates remain folded.
- High-bond play: builds a harmless decorative or comforting object with the player.

### Unique visual hook

A six-limbed animal-fungus body uses a split living jaw, three forearm textures, and a flexible mold tail to shape visibly different temporary composites from local discarded material.

### Size and movement

Mycoforger uses:

- heavy but balanced six-limb walking;
- rear-pair anchoring during compression;
- precise front-limb material handling;
- jaw presses with visible whole-body load transfer;
- tail curling around curing pieces;
- short pushes and shoulder braces;
- slow inspection circuits around finished work.

It does not wield weapons, stand at an anvil, hammer rhythmically, operate machinery, or carry a permanent inventory of constructed objects.

## Care profile

- Preferred foods: fibrous roots, tough fungi, resin-rich fruit, chitin meal, mineral mash, and cultured mycelial feed.
- Disliked foods: excessive sugar, contaminated scrap, very soft diets, and large meals during curing work.
- Preferred training: material sorting, pressure control, efficient shaping, bridge testing, splint fitting, safe dismantling, and creative low-stakes construction.
- Rest preference: dry ventilated workshop shelter with no uncured material attached to the body.
- Habitat preferences: approved material piles, repairable objects, open floor space, water for cleaning, and distinct build and compost zones.
- Care risks: resin depletion, poor ventilation, constant maximum-force pressing, sharp contaminated materials, and praise only for output quantity.

Healthy care includes regular tool-free days, joint stretching, cleaning of texture plates, and returning old composites to decomposition.

### High-bond behaviour

At high bond, Mycoforger:

- asks who will use an object before choosing its form;
- stops when a simple repair is sufficient;
- allows another resident to alter a design;
- builds comfort objects, toys, or memorial pieces;
- dismantles its own obsolete work without resentment;
- teaches safe material preparation;
- accepts that some discarded material should return directly to soil.

### Stress behaviour

Stress appears as constant production, overreinforcement, hoarding sorted fibers, sealing every flexible structure, refusing to dismantle failed work, or treating emotional needs as construction problems.

Recovery requires empty-workshop periods, material limits, collaborative design, playful tasks, safe demolition, and visible examples of problems solved through rest or conversation rather than objects.

### Signature technique

**Living Laminate** — Mycoforger selects nearby approved organic material, aligns it with forearm plates, compresses it through the split jaw, inoculates it with mycelium, and forms one temporary shield, bridge, brace, edge, or splint appropriate to the current need.

The technique must show preparation and curing. It is not instant item summoning.

### Required animation set

- six-limb walk;
- material testing and sorting;
- jaw compression;
- forearm texturing;
- resin secretion;
- tail molding and release;
- construct placement;
- safe failure and dismantling;
- high-bond comfort craft.

### Rejected directions

- beetle holding a hammer;
- fungus blacksmith at an anvil;
- armored beaver engineer;
- mobile organic factory;
- creature with tool-belt anatomy;
- instant weapon printer.

### Approval criteria

The final design passes when:

- every fabrication structure grows naturally from the body and available material;
- the creature remains non-humanoid and non-mechanical;
- all three Champion origins produce restrained functional variants;
- temporary outputs have visible limits and safe failure;
- face and personality remain readable despite heavy craft anatomy;
- no digital, industrial, or blacksmith language is necessary.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Hollow Nursery

- Stable key: species.hollow_nursery
- Stage: Ultimate
- Canonical record: ../creatures/hollow-nursery.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

An Ultimate mobile recovery ecosystem that turns pioneer shelter, mutual care, or hard-won reclamation into warm bounded refuge with voluntary entry, clear capacity, and safe departure.

### Silhouette and proportions

- Shoulder height: approximately 245 cm.
- Body length: approximately 610 cm.
- Maximum width: approximately 360 cm.
- Internal primary chamber length: approximately 260 cm.
- Approximate mass: 4,200 kg unoccupied.
- Primary silhouette: large low quadruped with a broad layered dorsal enclosure.
- Secondary silhouette: overlapping side shelves forming several ventilated openings.
- Head silhouette: rounded low face extending from beneath the front shelter fold.

The creature should appear stable, warm, and capable of movement. The cavity must not make the body resemble a building, vehicle, shell, or giant mouth.

### Anatomy

#### Head and face

The head is broad and low with:

- two large calm lateral eyes;
- a short blunt face;
- paired airflow and scent folds;
- a broad lower chin pad used to test resting surfaces;
- small tactile fringes near the cheeks;
- no conventional ears, horns, beak, or long muzzle.

The default expression should be attentive and reassuring without becoming infantile.

#### Dorsal enclosure

The enclosure is formed from three major layers:

1. **Weather layer** — dry bark-brown fungal composite.
2. **Buffer layer** — moisture-regulating porous cream tissue.
3. **Inner lining** — soft pale mycelial mat with muted rose recovery tissue.

The layers remain connected to the torso. They are not a removable shell or structure carried on the back.

#### Primary cradle chamber

The main chamber sits above the abdomen and between the front and rear limb pairs. It includes:

- a soft adjustable floor;
- shallow moisture reservoirs;
- filtered ventilation pores;
- several body-contact support folds;
- two independent exits;
- a transparent-thin membrane region used only for checking the occupant's condition from outside.

The chamber can host one medium ally or several very small residents according to strict capacity. It cannot expand without cost.

#### Secondary niches

Two smaller side niches provide:

- short-term shelter;
- isolated rest for residents needing space;
- storage of clean bedding material;
- no permanent nesting rights or closure without exit.

#### Living shelf closures

Overlapping shelves close from several directions but never form a hard door. When fully protective they leave:

- ventilation slits;
- one emergency exit;
- tactile communication contact;
- room for an occupant to signal release.

#### Four main legs and anchoring folds

Four strong legs support movement. Along the lower body are eight smaller anchoring folds that spread during rest or treatment.

The folds:

- stabilize the chamber floor;
- reduce vibration;
- draw limited moisture from soil;
- prevent rolling on slopes;
- retract before walking.

#### Filter fan

A broad rear fan pulls air through layered fungal filters. It changes angle according to humidity, smoke, scent, and occupant need.

The fan is not a propeller, vent, or mechanical intake.

#### Recovery tissue

Muted rose tissue appears only inside the chamber and around active support folds. It:

- cushions wounds;
- holds cleansing moisture;
- transfers body warmth;
- cannot regenerate severe injury by itself;
- becomes pale and inactive when depleted.

### Materials and surface treatment

- Exterior: dry weathered brown fungal composite with limited lichen.
- Buffer tissue: pale porous cream.
- Interior lining: soft mycelial ivory and muted rose.
- Shelf undersides: warm beige with airflow pores.
- Feet and anchoring folds: dark loam and root-fiber texture.
- Filter fan: layered gray-green fungal membrane.
- Repair accents: pale fibers only in Rotward-derived individuals.

Avoid windows, doors, furniture, blankets as permanent anatomy, glowing medical symbols, metallic braces, vehicle features, or womb imagery.

### Color strategy

- Dominant: weathered bark brown.
- Secondary: warm cream and moss gray-green.
- Interior accent: muted rose and pale ivory.
- Lichenback lineage: slate, sage, and mustard details.
- Orchidwisp lineage: restrained orchid-gray and pale pollen gold.
- Rotward lineage: charcoal plates and pale repair cords.

### Face and emotional readability

Required states:

- Neutral: front shelves open slightly, head level, filter fan relaxed.
- Welcoming: one exit lowers into a ramp-like body fold.
- Attentive: airflow folds and eyes orient toward an occupant signal.
- Protective: outer shelves overlap and anchoring folds spread.
- Reassuring: head rests near an opening without blocking it.
- Concerned: rose tissue activates and filter fan increases.
- Overcaring: exits narrow despite the resident requesting release.
- Trusting: opens both exits and steps away.
- Afraid: shelters close around the creature's own body and fan seals.
- Tired: lining pales, head lowers, anchoring folds remain deployed.
- High-bond relief: rests while another defender watches the chamber.

### Unique visual hook

A large quadruped carries a clearly ventilated living refuge with two voluntary exits, adjustable support folds, and an interior whose material state reflects recovery capacity rather than architecture.

### Size and movement

Hollow Nursery uses:

- slow smooth four-limb walking;
- extremely careful starts and stops;
- body leveling through independent limb height;
- anchoring-fold deployment before opening the chamber;
- shelf-by-shelf closure;
- rear-fan breathing cycles;
- low kneeling to create accessible exits.

It does not swallow allies, run while occupied, roll into a shell, fly, rear upright, or carry residents as cargo without interaction.

## Care profile

- Preferred foods: varied soft plants, cultured fungi, root vegetables, mineral water, protein-rich recovery feed, and fiber for lining repair.
- Disliked foods: heavy stimulant meals, contaminated bedding material, excessive sugar, and large meals while carrying occupants.
- Preferred training: careful transport, accessible entry, shelter timing, cleansing, occupant signaling, capacity decisions, and shared caregiving.
- Rest preference: broad quiet floor with chamber empty or occupied only by a trusted low-needs resident.
- Habitat preferences: clean bedding materials, humidity controls, multiple exits, low ramps, play and recovery zones, and nearby caregivers.
- Care risks: overcrowding, chronic occupation, poor ventilation, carrying during combat practice, unclean lining, and praise only for self-sacrifice.

Healthy care includes empty-chamber days, lining renewal, social play outside the body, and another resident taking responsibility.

### High-bond behaviour

At high bond, Hollow Nursery:

- asks before opening the primary chamber;
- recognizes a resident's release signal immediately;
- accepts another caregiver's methods;
- rests while trusted allies monitor occupants;
- allows recovered residents to return only for social comfort;
- keeps one exit open during ordinary sleep;
- declines new occupants when capacity would become unsafe.

### Stress behaviour

Stress appears as sealing exits, accepting too many residents, refusing to travel without every vulnerable creature, keeping recovered occupants inside, depleting its own recovery tissue, or interpreting independent movement as relapse.

Recovery requires capacity limits, shared watch duties, visible resident consent, periods with an empty chamber, and successful departures that are acknowledged as care rather than abandonment.

### Signature technique

**Cradle Chamber** — Hollow Nursery invites one consenting ally into the primary chamber. The ally becomes harder to target and is protected from most terrain damage while gradual cleansing and recovery occur. The technique ends on voluntary exit, capacity failure, or forced emergency opening.

The ally is shown entering through a body fold and remaining visibly connected to the outside. It is never swallowed, absorbed, or erased.

### Required animation set

- slow four-limb walk;
- independent body leveling;
- anchoring-fold deployment;
- shelf opening and closure;
- voluntary entry and exit;
- filter-fan response;
- chamber cleansing;
- capacity refusal;
- high-bond empty rest.

### Rejected directions

- giant mushroom house;
- womb-shaped monster;
- armored transport beast;
- healing capsule animal;
- walking hospital;
- creature with literal rooms and furniture.

### Approval criteria

The final design passes when:

- the refuge is clearly anatomical and living rather than architectural;
- occupants retain agency, visibility, and safe exit;
- all three Champion routes create restrained coherent variants;
- care is non-gendered, bounded, and shareable;
- the form remains capable in combat without swallowing or absorbing allies;
- no medical, digital, or vehicle language is needed.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Worldroot Concord

- Stable key: species.worldroot_concord
- Stage: Mega
- Canonical record: ../creatures/worldroot-concord.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A Mega conclusion where a community becomes resilient not by becoming one organism, but by repeatedly choosing what it will share and what must remain its own.

### Silhouette and proportions

- Body length: approximately 1,180 cm.
- Shoulder height: approximately 480 cm.
- Height to highest canopy fold: approximately 650 cm.
- Maximum root-arch width: approximately 920 cm.
- Approximate mass: 22 tonnes.
- Primary silhouette: broad low hexapod with three open root arches beneath the torso.
- Secondary silhouette: layered canopy crown carried close to the back rather than rising like antlers.
- Head silhouette: blunt leaf-shaped wedge with no trunk, muzzle, horns, or humanoid face.

The torso is wide enough to shelter circulation organs but remains visibly animal and mobile. The six legs are spaced in three pairs, producing stable open spaces beneath the body where temporary exchange roots can be placed without turning the creature into architecture.

### Anatomy

#### Head and negotiation face

The head contains:

- two large lateral eyes beneath soft shelf brows;
- six paired scent and humidity folds around the jawline;
- a broad tasting pad used against soil, bark, and offered materials;
- two retractable contact palps used to request a connection;
- a small feeding mouth separate from the contact organs.

Its neutral expression is calm and attentive. Agreement is shown through symmetrical palp extension; refusal through folding the palps inward without aggression.

#### Root arches

Three broad living arches run between the leg pairs. They are reinforced root-fungal tissue rather than ribs exposed outside the body.

Each arch:

- supports several temporary exchange roots;
- contains pressure valves limiting resource flow;
- can open on one side without activating the other;
- visibly relaxes when a participant leaves;
- folds close during travel and sleep.

The arches must not resemble gateways, cables, portals, or decorative loops.

#### Layered canopy crown

The crown is a low stack of overlapping fungal and leaflike tissues along the shoulders and spine.

It includes:

- broad shade plates;
- several shallow rain basins;
- independent flowering or lichen partners occupying protected niches;
- pale exchange undersides;
- open gaps preserving the identity of each resident partner.

No central sacred tree, antler shape, throne, halo, or crown symbol is permitted.

#### Consent nodes

Eight to twelve pale nodules sit along the lower flanks. They are temporary connection organs that:

- extend a short root bundle only after contact;
- pulse once while requesting participation;
- close if the recipient withdraws;
- limit the amount and category of shared resources;
- become dull and folded after safe disengagement.

The network must never look like luminous circuitry. Flow is shown through moisture, swelling, color warmth, and physical movement.

#### Limbs and ground contact

The six limbs have broad joints and four-part root pads. The front pair manipulates terrain and slows movement, the middle pair bears most mass, and the rear pair anchors during large exchanges.

Each foot contains:

- a central soil-sensing pad;
- four spreading root brushes;
- retractable hooks for rock or deadwood;
- small moisture channels returning excess water to the ground.

### Materials and surface treatment

- Main body: deep earth-brown fibrous hide with wide matte plates.
- Root arches: warm ivory with fine brown growth rings.
- Canopy upper surfaces: forest green, muted sage, peat brown, and small lichen-gray zones.
- Canopy undersides: pale cream with visible pores.
- Consent nodes: soft beige with limited pale gold warmth when active.
- Route-specific accents: muted amber sails, dusty violet flowers, or chalk memory ribbons.

Avoid polished wood, gold ornament, glowing runes, jewelry, sacred geometry, electronic pulses, and symmetrical royal decoration.

### Color strategy

- Dominant: deep earth and root ivory.
- Secondary: forest green and muted sage.
- Functional accent: pale gold only in active exchange tissue.
- Canopyweaver lineage: soft amber and water-darkened green.
- Orchid Pact lineage: restrained dusty violet and pollen cream.
- Labyrinth Sage lineage: plum-brown and chalk-white route tissue.

### Face and emotional readability

Required states:

- Neutral listening: palps relaxed, canopy partners facing different directions.
- Requesting consent: one palp pair extends while the corresponding node opens.
- Agreement: root arch lowers and contact tissue unfolds.
- Respectful refusal: node closes and head withdraws without tension.
- Concern: several humidity folds open while no connection is forced.
- Overextension: canopy droops, arches remain tense, and too many nodes stay open.
- Relief: unused nodes close and root pads release pressure.
- Affection: one front arch opens as a shaded resting space without initiating exchange.
- High-bond consultation: the creature looks to the player before proposing a network change.
- High-bond disagreement: it declines the player's choice but remains nearby and communicative.

### Unique visual hook

A monumental mobile creature whose three open root arches and independently occupied canopy visibly frame cooperation as many relationships rather than one merged body.

### Size and movement

Worldroot Concord moves with:

- slow six-beat walking cycles;
- low turns that preserve the balance of the crown;
- front-limb soil sampling before every major step;
- arch folding during narrow passage;
- rear-leg anchoring before broad exchanges;
- deliberate pauses allowing smaller participants to disconnect.

It does not charge like an elephant, rear like a stag, teleport linked organisms, or move while a participant remains unsafely attached.

## Care profile

- Preferred foods: diverse plant matter, cultured fungi, mineral water, soft fruit, root vegetables, and protein feed shared in separate portions.
- Preferred training: multi-target support, safe disengagement, resource triage, route negotiation, and defending participants without linking them.
- Rest preference: broad shaded ground with all nodes closed and canopy partners free to orient independently.
- Habitat preferences: several distinct microhabitats, separate feeding areas, shared water access, and routes wide enough for smaller residents to decline contact.
- Care risks: monoculture, forced linking, rewarding only maximum network size, treating refusal as failure, and permanent emergency duty.

### High-bond behaviour

At high bond, it:

- includes the player in consultation without granting absolute authority;
- shares incomplete information rather than pretending certainty;
- asks the player to represent a quiet or absent participant;
- willingly closes a beneficial network when consent changes;
- rests while trusted allies operate local branches;
- allows the player to stop an emergency redistribution if its social cost is too high.

### Stress behaviour

Stress appears as keeping too many nodes open, redistributing resources before asking, refusing to rest, repeatedly checking every participant, or treating every local imbalance as a regional emergency.

Recovery requires reducing network size, restoring individual routines, permitting refusal, delegating one responsibility, and spending time in a habitat where no exchange is requested.

### Signature technique

**Common Ground** — opens a temporary commons. Participating allies select what they contribute and what they may receive. The network then redistributes bounded healing, energy, protection, and route knowledge toward declared needs without averaging every participant into one state.

Visual phases:

1. Palps request participation.
2. Selected nodes unfold.
3. Short root bundles establish physical contact.
4. Resources visibly move in distinct directions.
5. Each node closes separately when its agreement ends.

### Required animations

- six-limb walk and careful turn;
- all nodes closed idle;
- consent request and respectful refusal;
- root-arch deployment and retraction;
- canopy partner independent motion;
- network overextension and recovery;
- shaded resting invitation;
- route-specific inherited idle.

### Final approval criteria

- The creature remains recognizable with every external participant removed.
- Consent and refusal are readable through anatomy.
- No connection resembles a cable, circuit, or magical tether.
- At least three route-specific inheritance features are supported.
- The canopy shows several independent partners rather than one fused plant mass.
- The Mega thesis remains cooperation without assimilation.

### Scale and readability risks

- canopy complexity may hide the head;
- root arches may be mistaken for architecture;
- exchange effects may resemble circuitry;
- partner organisms may become decorative clutter;
- battle UI must clearly show opt-in status and transfer limits.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Walking Biome

- Stable key: species.walking_biome
- Stage: Mega
- Canonical record: ../creatures/walking-biome.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A Mega conclusion where home becomes a maintained relationship that can move, change residents, and eventually leave a place able to sustain itself.

### Silhouette and proportions

- Body length: approximately 3,800 cm.
- Maximum terrace width: approximately 2,600 cm.
- Height to upper habitat ridge: approximately 1,450 cm.
- Head height: approximately 420 cm.
- Approximate mass: 1,100 tonnes depending on stored water and residents.
- Primary silhouette: extremely low oval body supported by twelve grouped limbs.
- Secondary silhouette: four broad ecological terraces rising gradually toward the center.
- Head silhouette: small broad wedge projecting from the lowest front terrace.

The creature should initially resemble a moving landform at distance, but medium and close views must reveal a deliberate animal body. The head remains small relative to the whole but has large eyes, humidity folds, and a clearly animated jawline.

### Anatomy

#### Central body and support frame

Walking Biome has a broad muscular core beneath all terraces. It contains:

- six paired load arches;
- twelve support limbs grouped into four movement units;
- flexible lateral folds that absorb terrain differences;
- deep but limited water reservoirs;
- central thermal tissue warming nursery and decomposition zones.

The support anatomy must be visible at the edges and during movement. It is not a mountain floating on hidden legs.

#### Ecological terraces

Four principal layers form the back:

1. **Pioneer rim** — lichen, crust fungi, and mineral-binding surfaces.
2. **Soil terrace** — low plants, decomposers, and shallow-root residents.
3. **Water terrace** — pools, filtration folds, and moisture-loving organisms.
4. **Shelter ridge** — shaded hollows, warm bedding, and protected nesting zones.

Terraces blend at their boundaries but remain functionally distinct. No houses, roads, fences, stairs, windows, or miniature architecture should appear.

#### Head and expression

The head sits beneath the front terrace and includes:

- two large low-set eyes;
- a broad mineral-tasting lower lip;
- paired airflow folds;
- a flexible brow shelf protecting the face from runoff;
- a short feeding mouth for soil, fungi, plant matter, and mineral gels.

Residents may shelter above the head, but it must not be mistaken for a cave entrance.

#### Resident access

Natural access is provided by:

- low sloped mantle edges;
- root-fiber grips;
- temporary soft ramps grown from living tissue;
- shallow transfer hollows;
- several emergency exits from the shelter ridge.

Access points open and close according to the residents' needs. They are not gates controlled for ownership.

#### Water and decomposition cycles

Water is collected through upper basins and moves downward through:

- filtration moss;
- porous fungal tissue;
- mineral-binding crust;
- shallow root channels;
- controlled release folds near the feet.

Dead matter moves into separate decomposition pockets that never share open air with nursery hollows.

### Materials and surface treatment

- Support body: dark loam-brown fibrous hide.
- Pioneer rim: slate, pale mint, mustard, and rust lichen.
- Soil terrace: rich brown humus with restrained plant green.
- Water terrace: wet stone gray, moss olive, and silver reflections.
- Shelter ridge: pale fungal cream and rose-beige interior tissue.
- Limbs: rootwood brown with mineral-gray pads.

Avoid literal buildings, decorative villages, paved routes, roofs, windows, smoke chimneys, banners, or miniature civilization props.

### Color strategy

- Dominant: dark soil brown and lichen gray-green.
- Secondary: fungal cream and wet stone.
- Seasonal accents: restrained flowering, dry gold, rust leaf, or winter gray.
- Lichen Citadel lineage: mustard and rust pioneer crust.
- Hollow Nursery lineage: pale cream, rose-beige, and soft amber shelter light.

### Face and emotional readability

Required states:

- Neutral travel: head low, eyes scanning, terrace edges stable.
- Welcoming: front mantle lowers into a gradual approach.
- Resident concern: head turns toward an internal disturbance and movement slows.
- Overcrowding stress: access folds remain tense and water basins overflow.
- Migration reluctance: limbs anchor even while conditions worsen.
- Readiness to move: residents gather near exits and front limbs sample the route.
- Pride: head watches local seedlings growing in ground left behind.
- Grief: one shelter hollow remains closed after a resident is lost.
- High-bond trust: permits the player to inspect a vulnerable cycle pocket.
- High-bond release: continues onward after a beloved resident chooses another home.

### Unique visual hook

A colossal low twelve-limbed creature whose four visible ecological terraces function as a complete moving habitat while a small expressive face remains readable beneath the front rim.

### Size and movement

Movement uses:

- four grouped stepping waves across twelve limbs;
- extremely slow weight transfer;
- terrace tilt compensation;
- temporary anchoring before crossing unstable ground;
- pauses for residents to relocate inside the body;
- seasonal long rests in which external plants root around it.

It does not roll like an island, swim as a continent, move at combat speed without preparation, or ignore residents while turning.

## Care profile

- Preferred foods: soil-rich feed, mineral blocks, cultured fungi, aquatic plants, leaf matter, woody fiber, and large volumes of clean water.
- Preferred training: endurance movement, terrain stabilization, resident evacuation, zone management, and defending without crushing surrounding habitat.
- Rest preference: open land with stable water access and room for all terraces to unfold.
- Habitat preferences: very large exterior modules, seasonal weather, separate resident populations, shallow pools, decomposer beds, and unobstructed exits.
- Care risks: overpopulation, treating residents as inventory, denying migration, constant combat, cycle contamination, and excessive decorative vegetation.

### High-bond behaviour

At high bond, it:

- asks the player to help evaluate overcrowding;
- opens its most protected cycle chambers for inspection;
- trusts external caretakers during seasonal dormancy;
- permits controlled pruning of excessive growth;
- moves despite personal reluctance when remaining would harm residents;
- celebrates departures instead of treating them as rejection.

### Stress behaviour

Stress appears as refusing migration, closing exits, retaining healed residents, allowing one terrace to consume another, overfilling water reserves, or remaining awake through seasonal rest.

Recovery requires reducing resident load, restoring separate cycle zones, opening exits, leaving depleted ground, and allowing a long period without new arrivals.

### Signature technique

**Migration of Worlds** — Walking Biome advances its complete beneficial terrain across the battlefield. Allies may travel within protected terraces, while the ground behind receives filtered water, pioneer crust, and recoverable cover.

The technique should unfold through:

1. resident warning and exit choice;
2. support limbs anchoring;
3. terraces compacting;
4. slow protected advance;
5. cycles reopening in the new position;
6. restored ground remaining behind.

### Required animations

- twelve-limb grouped locomotion;
- terrace compensation during turns;
- front access lowering;
- resident entry and voluntary departure;
- water and decomposition cycle idle loops;
- overcrowding stress;
- seasonal rest;
- route-specific terrace or nursery behavior.

### Final approval criteria

- The creature reads as alive before any resident animation begins.
- Four ecological terraces remain visually distinct.
- At least two routes of resident departure are visible.
- No structure resembles a house, castle, road, or vehicle.
- Route inheritance from both Ultimates is supported.
- The Mega thesis remains home as a maintained and mobile relationship.

### Scale and readability risks

- the creature may be mistaken for scenery;
- residents may create visual noise;
- literal architecture may appear during concept art;
- camera framing must preserve the head and front terrace;
- battle effects must communicate cycle state without covering the body.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.
## Thousandpath Oracle

- Stable key: species.thousandpath_oracle
- Stage: Mega
- Canonical record: ../creatures/thousandpath-oracle.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A Mega conclusion where wisdom is not knowing one perfect future, but understanding the cost, confidence, and missing information behind several viable paths.

### Silhouette and proportions

- Compact core diameter: approximately 310 cm.
- Normal deployed span: approximately 1,250 cm.
- Maximum short-duration search span: approximately 2,100 cm.
- Raised sensory height: approximately 280 cm.
- Approximate mass: 4.8 tonnes.
- Primary silhouette: dense folded central mantle surrounded by seven dominant route arms.
- Secondary silhouette: many thinner temporary branches extending from those seven arms.
- Head silhouette: no permanent head; three to five sensory cups gather near the currently active front.

The seven main arms keep the creature readable. Thousands of paths are represented by stored micro-traces and branching potential, not thousands of animated limbs.

### Anatomy

#### Central mantle

The central mantle is a layered dome of smoky amber and plum tissue. It contains:

- the largest nutrient reserve;
- folded route ribbons;
- seven permanent arm roots;
- protected memory nodules;
- a compact sleep cavity.

It must remain visible in every deployed form so the creature never becomes an unbounded ground effect.

#### Route arms

Seven broad arms can:

- split into temporary search fronts;
- arch into a passage;
- flatten into a terrain-reading sheet;
- withdraw and reabsorb unsuccessful branches;
- brace companions during evacuation.

Each arm has a different wear pattern from remembered environments. They are organic corridors, not tentacles covered in symbols.

#### Sensory cups

Three to five raised cups migrate to the active front. They sample:

- vibration;
- humidity;
- scent;
- temperature;
- soil chemistry;
- recent movement.

The cups can orient independently, providing expressive focus without becoming eyes on stalks.

#### Memory ribbons

Pale matte ribbons run inside the arms and occasionally appear at the surface. They retain:

- pressure patterns;
- scent associations;
- emotional intensity;
- route outcome;
- confidence and missing observations.

They must not display written text, diagrams, icons, or glowing code.

#### Uncertainty tissue

Soft gray translucent margins form where a prediction is weak. Greater uncertainty produces:

- wider soft margins;
- slower pulse rhythm;
- more exploratory branching;
- fewer reinforced route markings.

This makes uncertainty visually legible without UI graphics.

### Materials and surface treatment

- Central mantle: smoky amber membrane over plum-brown fibrous tissue.
- Route arms: pale taupe, root ivory, and damp earth.
- Memory ribbons: chalk cream with occasional clay-rust or moss emotional staining.
- Sensory cups: muted pearl-gray with dark soil centers.
- Uncertainty margins: soft translucent gray-beige.
- Contact trails: thin matte cream that fades naturally.

Avoid neon path lines, holographic maps, floating symbols, crystal orbs, circuitry, and perfectly geometric branching.

### Color strategy

- Dominant: smoky amber and plum-brown.
- Secondary: aged ivory and slate taupe.
- Memory accent: chalk white with restrained emotional lichen.
- Canopyweaver lineage: muted sage and soft amber resource fields.
- Labyrinth Sage lineage: clay rust, moss green, and deeper route wear.

### Face and emotional readability

Required states:

- Neutral observation: three cups raised at different angles.
- Curiosity: one arm branches while others remain still.
- Confidence: route margins narrow and one arm becomes firm.
- Uncertainty: gray margins widen and cups hesitate.
- Concern: several arms shield companions instead of exploring.
- Analysis paralysis: all seven arms branch without reinforcement.
- Decision: unused branches begin reabsorption.
- Affection: forms a short familiar path toward the player.
- High-bond honesty: presents an uncertain route without hiding weakness.
- High-bond trust: follows the player's choice after recording disagreement.

### Unique visual hook

Seven stable route arms continuously generate and reabsorb many smaller possibilities around one always-visible folded core, with uncertainty shown as soft unfinished tissue.

### Size and movement

Thousandpath Oracle moves by:

- sending one arm forward as an anchor;
- drawing the core toward it;
- rotating sensory cups to the next front;
- reabsorbing rear branches;
- compacting into a dense travel knot for narrow routes;
- briefly bridging hazards with two or three arms.

It does not teleport, phase through matter, know unseen terrain, or spread indefinitely across the world.

## Care profile

- Preferred foods: soft fungi, mineral gels, root vegetables, fruit, hydrated fiber, and small samples from varied environments.
- Preferred training: route puzzles, evacuation planning, consequence review, uncertainty tolerance, and guiding companions with different movement needs.
- Rest preference: quiet dim ground where all seven arms can fold around the core.
- Habitat preferences: branching paths, removable obstacles, moisture gradients, memory-rich objects, and several equally valid resting zones.
- Care risks: repetitive optimization, punishing uncertain answers, forcing instant decisions, treating predictions as commands, and never allowing trails to fade.

### High-bond behaviour

At high bond, it:

- shares incomplete predictions with visible confidence cues;
- asks the player which cost matters most;
- records emotional reasons behind a choice;
- follows a less likely route when the player accepts responsibility;
- admits when experience no longer applies;
- allows old routes to fade instead of preserving them forever.

### Stress behaviour

Stress appears as endless branching, refusal to select a route, repeatedly revisiting identical evidence, hiding uncertainty by making all arms rigid, or optimizing away the needs of slower travelers.

Recovery requires a limited decision window, one compassionate priority, physical rest, route pruning, and completing a journey without immediately evaluating every alternative.

### Signature technique

**Before the First Step** — samples current conditions and presents several likely action chains. The selected branch opens a viable response route, while unselected branches remain as partial information rather than guaranteed futures.

Phases:

1. sensory cups sample the field;
2. three to five temporary branches form;
3. uncertainty tissue reveals confidence;
4. one branch is reinforced by a decision;
5. others reabsorb while preserving lessons.

### Required animations

- compact knot idle;
- seven-arm deployment;
- temporary branching;
- uncertainty margin widening;
- branch reinforcement and reabsorption;
- corridor sheltering;
- analysis paralysis;
- lineage-specific forecast behavior.

### Final approval criteria

- The central mantle remains readable in every pose.
- Exactly a small number of primary arms define the silhouette.
- Uncertainty can be read without text or UI.
- No route resembles a circuit, hologram, or spell diagram.
- Both Ultimate inheritance packages are supported.
- The Mega thesis remains responsible action without false certainty.

### Scale and readability risks

- excessive branches may become visual noise;
- central core must remain visible;
- route effects may resemble tactical UI;
- nonfacial emotions require strong timing and cup orientation;
- compact and deployed forms must remain recognizably identical.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Pale Renewal

- Stable key: species.pale_renewal
- Stage: Mega
- Canonical record: ../creatures/pale-renewal.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A Mega conclusion where restoration does not erase loss, force immediate beauty, or pretend that every damaged place should return to what it was before.

### Silhouette and proportions

- Body length: approximately 720 cm.
- Standing shoulder height: approximately 310 cm.
- Height with mantles raised: approximately 540 cm.
- Maximum mantle span: approximately 1,120 cm.
- Approximate mass: 3.6 tonnes.
- Primary silhouette: slender low six-limbed core enclosed by four broad porous mantles.
- Secondary silhouette: two forward sensory cups and a low branching rear frill.
- Head silhouette: blunt narrow wedge without antlers, ears, beak, or humanoid features.

The four mantles must be clearly separate anatomical surfaces:

1. cleansing mantle;
2. moisture mantle;
3. pioneer mantle;
4. memorial mantle.

They fold around the body asymmetrically and never form angelic wings.

### Anatomy

#### Central body

The core is a pale six-limbed organism with:

- four long walking limbs;
- two shorter tending limbs near the chest;
- a narrow protected abdomen;
- shallow nutrient chambers along the flanks;
- flexible scar-colored joints;
- a low balancing tail-frill.

Its movement is quiet and deliberate. It should feel capable of standing in ruined terrain without appearing fragile.

#### Four restoration mantles

Each mantle has a distinct texture and function.

##### Cleansing mantle

- pale silver-gray upper surface;
- dense absorbent pores;
- binds ash, excess salts, and harmful residues;
- closes when saturated;
- cannot distinguish hazards without prior sampling.

##### Moisture mantle

- cream and faint rose-beige tissue;
- gathers fog and releases fine condensation;
- cools exposed ground;
- prevents early growth from drying out;
- remains folded in waterlogged environments.

##### Pioneer mantle

- ivory tissue with restrained green pores;
- contains selected spores, seeds, cysts, and microbial partners;
- opens only when temperature and substrate are suitable;
- releases in several small waves rather than one cloud.

##### Memorial mantle

- palest and least active mantle;
- carries dark ash-gray marks matching preserved scars;
- shades or circles remains that must not be disturbed;
- does not release growth directly;
- becomes visibly tense if ordered to cover a memorial site.

#### Sensory cups

Two broad layered cups sit beside the head. They sample:

- substrate chemistry;
- recent heat;
- living root activity;
- moisture;
- toxins;
- disturbance age.

They are not ears, horns, or flower petals.

#### Nutrient chambers

Four paired flank chambers store bounded nutrients recovered from dead matter and cleansed hazards. Each chamber has a distinct color warmth corresponding to mineral, carbon, moisture, or microbial reserve.

They cannot fill without material input. Empty chambers collapse visibly.

### Materials and surface treatment

- Central body: matte warm ivory with silver-gray weathering.
- Joints: faint peach and rose-beige flexible tissue.
- Mantle upper surfaces: pale cream, ash gray, and muted pearl.
- Mantle undersides: porous ivory with restrained capillary pink.
- Pioneer pores: very limited new-growth green.
- Memorial markings: charcoal gray, burnt umber, or mineral black.
- Nutrient chambers: soft amber, muted jade, clay gold, and smoky cream.

Avoid pure white, gold halos, feathers, glowing eyes, flowing robes, decorative flowers, and cleansing effects that erase all visual damage.

### Color strategy

- Dominant: warm ivory and silver-gray.
- Secondary: pale cream and faint peach.
- Functional accent: restrained new-growth green only during suitable succession.
- Orchid Pact lineage: muted violet and pollen gold.
- Spore Tempest lineage: storm beige and dusty ochre.
- Molder Regent lineage: ash gray and dull burgundy.
- Hollow Nursery lineage: rose-beige and soft amber.

### Face and emotional readability

Required states:

- Neutral assessment: sensory cups angled toward separate substrates.
- Readiness: cleansing and moisture mantles partially open.
- Restraint: pioneer mantle remains closed despite available stock.
- Grief: memorial mantle curves around an untouched scar.
- Concern: tending limbs test the ground repeatedly.
- Rushed stress: all mantles open before chambers are ready.
- Exhaustion: empty chambers collapse and mantles drag low.
- Affection: one warm underside folds near the player without releasing material.
- High-bond consultation: waits for the player beside a prepared site.
- High-bond disagreement: preserves a scar even when the player requests full regrowth.

### Unique visual hook

Four functionally different pale mantles surround one narrow six-limbed body, with one mantle dedicated not to healing but to preserving the visible memory of loss.

### Size and movement

Pale Renewal moves with:

- long quiet steps;
- mantle counterbalancing in wind;
- low tending-limb sampling;
- careful circling around preserved remains;
- short gliding descents down damaged slopes;
- complete stillness during substrate assessment.

It does not fly continuously, radiate permanent light, resurrect organisms, instantly grow forests, or erase ruins behind it.

## Care profile

- Preferred foods: cultured fungi, mineral water, soft plant matter, nutrient gels, char-safe fiber, and balanced protein feed.
- Preferred training: staged cleansing, terrain assessment, delayed release, memorial interaction, shelter support, and withdrawal after successful recovery.
- Rest preference: quiet dim ground with all mantles separately supported and at least one unaltered natural object nearby.
- Habitat preferences: controlled burn patches, recovering soil, memorial stones, pioneer plants, moisture gradients, and zones where growth is deliberately restricted.
- Care risks: forced cheerfulness, repetitive destruction for training, rewarding maximum regrowth, removing memorial objects, and treating pale coloration as purity.

### High-bond behaviour

At high bond, it:

- asks the player which traces must remain untouched;
- shares restored nutrients without beginning growth;
- waits beside memorial spaces in silence;
- permits one mantle to remain inactive indefinitely;
- accepts that a restored habitat may support different species than before;
- trusts the player to end a restoration cycle before every reserve is used.

### Stress behaviour

Stress appears as opening all mantles, covering scars with premature growth, repeatedly cleansing harmless material, refusing to leave a recovering site, or exhausting nutrient chambers to produce immediate visible results.

Recovery requires an inactive memorial period, replenishing reserves, allowing natural succession to continue without intervention, and witnessing a place remain valuable while still visibly changed.

### Signature technique

**White Succession** — converts confirmed ruined terrain, expired effects, or cleansed hazards into a staged recovery sequence selected for current conditions.

Phases:

1. assess and classify;
2. preserve selected scars;
3. bind dangerous residue;
4. restore moisture and substrate;
5. introduce only suitable pioneer life;
6. withdraw before succession becomes dependent.

### Required animations

- four-mantle independent folding;
- substrate sampling;
- memorial circling;
- staged reserve release;
- premature overgrowth stress;
- empty chamber collapse;
- quiet high-bond waiting;
- four lineage-specific technique idles.

### Final approval criteria

- All four mantles are functionally and visually distinct.
- Memorial behavior remains visible in neutral and action poses.
- No pose resembles an angel, deer deity, or robed healer.
- Restoration does not erase all damage in VFX.
- Four predecessor inheritance packages are supported.
- The Mega thesis remains renewal that honors loss.

### Scale and readability risks

- pale surfaces may lose detail;
- four mantles may read as wings;
- healing effects may hide memorial features;
- route variants must remain subtle but visible;
- emotional stillness needs strong staging.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Storm of Seeds

- Stable key: species.storm_of_seeds
- Stage: Mega
- Canonical record: ../creatures/storm-of-seeds.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A Mega conclusion where survival depends on carrying many possible futures farther than one organism, habitat, or lifetime can travel alone.

### Silhouette and proportions

- Core body length: approximately 2,600 cm.
- Maximum sail span: approximately 6,800 cm.
- Folded travel width: approximately 1,100 cm.
- Height on landing limbs: approximately 720 cm.
- Approximate mass: 36 tonnes before maximum cargo.
- Primary silhouette: long low airborne body surrounded by five asymmetrical fruiting sails.
- Secondary silhouette: ventral rows of protected organic capsules and long humidity streamers.
- Head silhouette: blunt pressure-reading wedge with no beak, horns, or cockpit-like opening.

The five sails differ in size and shape according to aerodynamic function. Perfect bilateral wings would make the creature read as an aircraft or dragon.

### Anatomy

#### Core body

The central body contains:

- eight folded landing limbs;
- deep pressure muscles;
- moisture reservoirs;
- route-sensing organs;
- a protected cargo spine;
- a broad low head with scent and pressure pits.

The body remains clearly visible between sails. It is not only a cloud of membranes.

#### Five dispersal sails

The sails include:

1. **Lift sail** — largest dorsal surface for stable soaring.
2. **Weather sail** — narrow pressure-reading surface.
3. **Moisture sail** — capillary-rich membrane regulating humidity.
4. **Release sail** — contains staged pores for fine propagules.
5. **Return sail** — smaller reinforced surface aiding reverse routes and difficult landings.

Each sail is fungal-fruiting tissue with fibrous ribs, porous undersides, and worn seasonal edges. They are not feathers, canvas, fins, or machinery.

#### Cargo cradles

Protected cradles line the underside in several rows. Each cradle stores one compatible cargo package such as:

- dry seeds;
- hydrated spores;
- pollen;
- cysts;
- insect eggs;
- microbial consortia;
- fungal–plant starter partnerships.

Cradles have different humidity and temperature profiles. They must not look like missiles, barrels, pods, or mechanical racks.

#### Capsule construction

Capsules are living composites of:

- mycelial fiber;
- plant wax;
- resin;
- thin chitin;
- porous mineral dust;
- dormant living tissue.

They soften or open only under appropriate destination conditions. Failed capsules remain recoverable rather than exploding.

#### Weather-reading head

The head includes:

- broad pressure pits;
- two large lateral eyes;
- several scent vanes;
- a moisture-tasting lower pad;
- no mouth opening during flight.

Its emotional state is read through vane tension, eye focus, and sail posture.

#### Humidity streamers

Long narrow tissues trail behind the body. They:

- read turbulence;
- collect condensation;
- shade sensitive capsules;
- signal cargo stress through curl and color;
- fold into protected channels during storms.

### Materials and surface treatment

- Core body: storm gray-brown fibrous hide.
- Sails: ochre, fungal cream, dusty coral, and weathered beige.
- Sail ribs: dark seed brown and rootwood umber.
- Cargo cradles: layered cream, amber resin, and chitin tan.
- Humidity streamers: pale gray-green with silver moisture.
- Pressure pits: deep umber with restrained rust edges.

Avoid metal, straps, propellers, jet exhaust, cockpit anatomy, hard geometric racks, military markings, and glowing flight lines.

### Color strategy

- Dominant: storm gray and ochre beige.
- Secondary: fungal cream and seed brown.
- Functional accent: dusty coral and muted amber on viable cargo.
- Spore Tempest lineage: soft gray-green and windworn gold.
- Mycoforger lineage: resin amber, fiber tan, and old wood umber.

### Face and emotional readability

Required states:

- Neutral weather reading: head low, vanes spread, sails partially open.
- Departure readiness: return sail unfolds last after all cargo checks.
- Concern: streamers curl around one stressed cradle.
- Route doubt: weather sail changes angle repeatedly.
- Migration joy: lift sail expands while body remains controlled.
- Confinement stress: sails press against the body and landing limbs scrape ground.
- Reckless scattering: release pores open without destination alignment.
- Affection: lowers one cargo cradle for the player to inspect.
- High-bond return: folds sails on approach to a familiar Habitat.
- High-bond disagreement: refuses launch despite the player's readiness when cargo viability is poor.

### Unique visual hook

Five asymmetrical fungal sails surround a long airborne core whose underside carries visibly different living cradles rather than weapons or generic seed pods.

### Size and movement

Storm of Seeds moves through:

- long soaring migration;
- pressure-sail adjustments;
- brief muscular launches from elevated ground;
- eight-limb landing and cargo stabilization;
- low crawling during loading;
- suspended sleep with partially folded sails;
- seasonal routes rather than constant wandering.

It does not hover indefinitely, flap like a bird, fly with engines, dive-bomb targets, or release all cargo in one burst.

## Care profile

- Preferred foods: seed-rich plant matter, soft fruit, cultured fungi, mineral water, protein feed, waxy roots, and resin-safe fiber.
- Preferred training: weather reading, cargo sorting, capsule repair, controlled release, long glides, emergency landing, and return-route practice.
- Rest preference: elevated open space with gentle airflow, no cargo pressure, and support for all five folded sails.
- Habitat preferences: wind corridors, seasonal weather, cargo work zones, destination test beds, high perches, and wide landing areas.
- Care risks: confinement, purposeless migration, incompatible cargo, rewarding maximum dispersal, repeated storm exposure, and treating capsules as ammunition.

### High-bond behaviour

At high bond, it:

- allows the player to help select destination cargo;
- returns to the Habitat after long migrations;
- carries one sentimental but ecologically harmless capsule;
- cancels a journey when the player notices a viability risk;
- accepts that not every capsule will establish successfully;
- shares route memories without treating departure as abandonment.

### Stress behaviour

Stress appears as launching too early, opening release pores without destination cues, refusing to return, carrying incompatible cargo together, overpacking cradles, or remaining grounded until all risk disappears.

Recovery requires unloading, repairing one capsule, completing a short safe route, resting with sails fully folded, and revisiting a former destination to observe actual outcomes.

### Signature technique

**Continental Sowing** — releases a planned sequence of protected propagules. Early waves alter movement and visibility; later packages establish terrain, shelter, or recovery only if destination conditions remain suitable.

Phases:

1. read wind and terrain;
2. choose compatible cargo;
3. open one release channel;
4. escort the package through a controlled current;
5. verify landing;
6. delay establishment until conditions are met.

### Required animations

- five-sail independent deployment;
- eight-limb landing;
- cargo inspection and loading;
- stressed cradle response;
- controlled single-package release;
- suspended sleep;
- route return;
- two lineage-specific work loops.

### Final approval criteria

- The core body remains readable between sails.
- Cargo cannot be mistaken for ammunition.
- Five sail functions are visually distinct.
- At least two route inheritance packages are supported.
- Migration includes loading, release, return, and outcome review.
- The Mega thesis remains carrying possible futures responsibly.

### Scale and readability risks

- sails may resemble aircraft wings;
- cargo rows may resemble weapons;
- large weather effects can hide anatomy;
- asymmetry must remain intentional in all views;
- landing pose needs enough ground readability.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.

## Crown Beneath Soil

- Stable key: species.crown_beneath_soil
- Stage: Mega
- Canonical record: ../creatures/crown-beneath-soil.md
- Source revision: git:28707ed

Insert this block into CANONICAL CREATURE SPECIFICATION in the universal prompt.

~~~~text
## One-sentence pitch

A Mega conclusion where authority is earned through invisible maintenance, consultation, and the willingness to support a world without standing above it.

### Silhouette and proportions

- Main subterranean body length: approximately 4,600 cm.
- Body width: approximately 520 cm.
- Body height: approximately 310 cm.
- Number of functional digging limbs: 36 to 48 depending on age and injury.
- Surface crown height: approximately 760 cm when fully fruited.
- Approximate mass: 180 tonnes excluding supported soil.
- Primary silhouette below ground: long low segmented body with repeating short limb groups.
- Primary silhouette above ground: one asymmetrical radial fruiting crown and several low sensory folds.
- Head silhouette: blunt armored wedge integrated into the first body segment.

Most scenes should show only parts of the body through cutaways, tunnels, collapsing ground, or brief emergence. Full-body views are reserved for documentation and exceptional story moments.

### Anatomy

#### Head and first segment

The head contains:

- a broad mineral-tasting shield;
- two small protected eyes used mainly near the surface;
- vibration plates along the cheeks;
- six short sorting palps;
- a grinding mouth for compacted soil, wood fiber, fungi, and mineral matter.

The face is stern but not cruel. Expression relies on palp posture, vibration-plate tension, and head angle.

#### Limb waves

The body is divided into twelve major sections. Each section carries three or four short digging limbs that:

- excavate;
- compact;
- brace;
- pass material backward;
- maintain contact during load shifts.

Limbs move in coordinated waves rather than frantic insect motion. Several may be lost and regrown without changing species identity.

#### Load-bearing cords

Thick pale mycelial cords connect reinforced body plates to surrounding soil and root systems. They:

- spread weight;
- stabilize cracks;
- redirect water;
- transmit vibration;
- release safely when residents request structural changes.

The cords are irregular, fibrous, and soil-coated. They must not resemble cables or circuit lines.

#### Decay and nutrient chambers

Sealed chambers along the rear half process:

- dead roots;
- fallen wood buried by sediment;
- excess fungal tissue;
- contaminated soil after classification;
- structural biomaterial returned for recycling.

Each chamber has separate inlet, boundary tissue, and release route. Nothing is processed directly beneath active roots without assessment.

#### Surface crown

One asymmetrical radial fruiting body reaches the surface. It consists of:

- five to nine uneven shelf rays;
- a central humidity cup;
- vibration-sensitive undersides;
- seasonal spore pores;
- low protective folds around its base.

The crown acts as sensor, ventilation structure, and social contact point. It is not worn by the creature and never forms a symmetrical royal crown.

#### Water-routing anatomy

Porous lateral channels collect excess groundwater and release it through selected root zones. The system can reduce saturation or preserve moisture, but cannot create water.

### Materials and surface treatment

- Body plates: black soil, dark umber, and charred wood brown.
- Flexible joints: fungal cream and pale root ivory.
- Load-bearing cords: mycelial white stained by soil and minerals.
- Chamber tissue: dull burgundy, amber resin, and ash gray.
- Surface crown: mineral gold, mustard lichen, cream pores, and dark wet undersides.
- Limbs: deep loam with stone-gray digging pads.

Avoid metal, gemstones, royal gold, symmetrical crown shapes, glowing tunnels, carved runes, and machine-like segment repetition.

### Color strategy

- Dominant: black soil and deep umber.
- Secondary: root ivory and fungal cream.
- Functional accent: mineral gold in load-stressed tissue.
- Lichen Citadel lineage: sage, mustard, and rust lichen.
- Molder Regent lineage: dull burgundy and amber chamber tissue.
- Mycoforger lineage: resin amber, fiber tan, and layered rootwood.

### Face and emotional readability

Required states:

- Neutral work: head low, palps sorting, limb wave regular.
- Surface listening: crown rays lift one at a time.
- Concern: cords tense and vibration plates flatten.
- Consultation: one palp emerges beside the crown and waits.
- Isolation stress: body retreats deeper and crown closes completely.
- Control stress: too many cords remain attached after conditions stabilize.
- Relief: sections release load in sequence.
- Affection: opens a shallow safe hollow near the player rather than surfacing fully.
- High-bond trust: reveals a vulnerable maintenance chamber.
- High-bond humility: dismantles a support when residents choose a different foundation plan.

### Unique visual hook

Almost the entire immense many-limbed creature remains underground, while a single asymmetrical fungal crown acts as its visible face to the world above.

### Size and movement

Crown Beneath Soil moves through:

- coordinated waves across twelve limb sections;
- slow excavation and backfilling;
- body compression through narrow substrate;
- partial anchoring while rear sections advance;
- rare full emergence during flood, collapse, or relocation;
- long motionless periods while bearing load.

It does not burrow at high speed like a projectile, erupt dramatically without ecological cause, or control the entire region from one stationary point.

## Care profile

- Preferred foods: mineral blocks, woody fiber, cultured fungi, root vegetables, soil-rich feed, resin, and balanced protein.
- Preferred training: excavation, load distribution, safe collapse, water routing, material classification, and releasing supports on command.
- Rest preference: deep stable substrate with no active structural obligation and one open ventilation route.
- Habitat preferences: deep soil modules, stone layers, root networks, water gradients, maintenance shafts, and scheduled surface contact.
- Care risks: isolation, permanent underground duty, authority without consultation, overcompaction, unnecessary construction, and treating the crown as the whole creature.

### High-bond behaviour

At high bond, it:

- allows the player to inspect hidden work;
- surfaces more than the crown during important gatherings;
- asks before attaching to inhabited foundations;
- accepts surface plans it considers inefficient when they remain safe;
- releases control after a crisis;
- teaches others how to maintain supports without it.

### Stress behaviour

Stress appears as deep withdrawal, excessive reinforcement, attaching to every nearby root, refusing surface consultation, processing material without social context, or preserving obsolete foundations because they remain structurally sound.

Recovery requires safe surface contact, removing unnecessary cords, allowing residents to change the land, resting without load, and completing one maintenance task in full view of trusted companions.

### Signature technique

**Foundation Dominion** — establishes a bounded hidden support network beneath selected terrain. Allies gain anchoring and collapse resistance, hostile construction loses stable footing, and failing ground is redistributed across several supports.

Phases:

1. crown and vibration plates sample the area;
2. front sections excavate;
3. cords attach to approved anchors;
4. load shifts across the network;
5. unsafe structures loosen;
6. unnecessary cords release when the crisis ends.

### Required animations

- grouped many-limb wave locomotion;
- partial cutaway excavation;
- crown emergence and folding;
- cord attachment and safe release;
- water-routing pulse;
- chamber classification;
- rare full emergence;
- three lineage-specific maintenance loops.

### Final approval criteria

- Surface and underground views clearly belong to one organism.
- The crown remains asymmetrical and biological.
- Many limbs move in readable groups.
- No cord resembles a cable or circuit.
- Three predecessor inheritance packages are supported.
- The Mega thesis remains invisible authority earned through service and release.

### Scale and readability risks

- most of the body is hidden;
- many limbs can become noise;
- crown may be mistaken for a separate organism;
- underground VFX may resemble digital mapping;
- full emergence must remain rare enough to preserve identity.
~~~~

State adaptation:

- idle: use the neutral expression, resting silhouette, and smallest documented ambient motion;
- walking: use only canonical locomotion; the runtime name does not imply literal steps;
- sleeping: use the safe rest pose and care preferences, preserving ventilation, exits, residents, and anchoring;
- eating: use the documented diet and actual feeding anatomy; keep nutrients tiny and secondary;
- fighting: use the Signature technique with anticipation in Frames 1–2, execution in Frames 3–5, peak in Frame 6, and recovery in Frames 7–8;
- happy: use High-bond behaviour or Bond expression, reduced to a single-creature initiating gesture when needed;
- angry: translate Stress behaviour into warning, refusal, irritation, boundary-setting, or defensive tension without changing personality.
## Pack review checklist

- all 29 manifest nodes have exactly one adapter;
- stable keys, stages, and canonical paths match the manifest;
- every generated state is a separate `512x64` strip with eight native `64x64` cells;
- walking, feeding, fighting, happiness, and anger follow creature anatomy rather than generic mascot motion;
- large forms use a compact readable gameplay representation without losing signature structures;
- no prompt introduces visible digital motifs, scenery, text, borders, or franchise imitation;
- any canonical visual or production change returns the affected adapter to review.
