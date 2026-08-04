import { DomainInvariantError } from '../common/errors.js';

export const DUNGEON_CONTENT_RELEASE = 'dungeons-first-reach-1';
export const DUNGEON_RULESET_VERSION = 'dungeons-first-reach-1';

export type DungeonDifficulty = 'tutorial' | 'gentle' | 'standard' | 'demanding';
export type DungeonStatus = 'ready' | 'in_progress' | 'rebuilding' | 'locked';
export type DungeonBehaviorProfileKey =
  'balanced' | 'bruiser' | 'controller' | 'guardian' | 'skirmisher' | 'support';
export type DungeonTargetPreference = 'lowest_health' | 'highest_health' | 'lowest_id';

export type DungeonMaterialKind =
  | 'organic_matter'
  | 'mineral_fragments'
  | 'salvaged_components'
  | 'medicinal_samples'
  | 'living_cultures'
  | 'anomalous_residue';

export interface DungeonMaterialReward {
  readonly materialKind: DungeonMaterialKind;
  readonly amount: number;
}

export interface DungeonRewardDefinition {
  readonly currency: number;
  readonly partnerExperience: number;
  readonly materials: readonly DungeonMaterialReward[];
}

export interface DungeonEnemyDefinition {
  readonly speciesKey: string;
  readonly displayName: string;
  readonly fieldFauna: boolean;
  readonly boss: boolean;
  readonly maximumHealth: number;
  readonly attack: number;
  readonly defence: number;
  readonly speed: number;
  readonly massMilliUnits: number;
  readonly behaviorProfileKey: DungeonBehaviorProfileKey;
  readonly targetPreference: DungeonTargetPreference;
  readonly techniqueKeys: readonly string[];
}

export interface DungeonFloorDefinition {
  readonly ordinal: number;
  readonly displayName: string;
  readonly summary: string;
  readonly playerCombatantCount: 1 | 2 | 4;
  readonly enemies: readonly DungeonEnemyDefinition[];
}

export interface DungeonDefinition {
  readonly key: string;
  readonly regionKey: string;
  readonly displayName: string;
  readonly subtitle: string;
  readonly summary: string;
  readonly difficulty: DungeonDifficulty;
  readonly unlockDungeonKey: string | null;
  readonly rebuildSeconds: number;
  readonly firstClearReward: DungeonRewardDefinition;
  readonly repeatClearReward: DungeonRewardDefinition;
  readonly floors: readonly DungeonFloorDefinition[];
}

export interface DungeonAttemptSnapshot {
  readonly attemptNumber: number;
  readonly nextFloorOrdinal: number;
  readonly highestFloorCompleted: number;
  readonly clearCount: number;
  readonly firstClearCompleted: boolean;
}

export interface DungeonAttemptResolution {
  readonly won: boolean;
  readonly completed: boolean;
  readonly reset: boolean;
  readonly attemptNumber: number;
  readonly nextFloorOrdinal: number;
  readonly highestFloorCompleted: number;
  readonly clearCount: number;
  readonly firstClearCompleted: boolean;
}

interface EnemyArchetype extends Omit<
  DungeonEnemyDefinition,
  'maximumHealth' | 'attack' | 'defence' | 'speed' | 'massMilliUnits' | 'boss'
> {
  readonly maximumHealth: number;
  readonly attack: number;
  readonly defence: number;
  readonly speed: number;
  readonly massMilliUnits: number;
}

const TECHNIQUES = Object.freeze({
  tailSweep: 'technique.shared.body.tail_sweep',
  rallyingRoar: 'technique.shared.body.rallying_roar',
  cinderSpit: 'technique.shared.ember.cinder_spit',
  cinderFan: 'technique.shared.ember.cinder_fan',
  riptideArc: 'technique.shared.current.riptide_arc',
  coolingMist: 'technique.shared.current.cooling_mist',
  crosswindBarrage: 'technique.shared.gale.crosswind_barrage',
  tailwindPath: 'technique.shared.gale.tailwind_path',
  faultlineWave: 'technique.shared.stone.faultline_wave',
  unstableGround: 'technique.shared.stone.unstable_ground',
  resonantWave: 'technique.shared.resonance.resonant_wave',
  harmonicLattice: 'technique.shared.resonance.harmonic_lattice',
});

const ENEMY_ARCHETYPES: Readonly<Record<string, EnemyArchetype>> = Object.freeze({
  'fauna.lodge_sparrow': Object.freeze({
    speciesKey: 'fauna.lodge_sparrow',
    displayName: 'Lodge Sparrow',
    fieldFauna: true,
    maximumHealth: 980,
    attack: 610,
    defence: 135,
    speed: 310,
    massMilliUnits: 650,
    behaviorProfileKey: 'balanced',
    targetPreference: 'lowest_health',
    techniqueKeys: Object.freeze([TECHNIQUES.tailSweep]),
  }),
  'fauna.rootling_dummy': Object.freeze({
    speciesKey: 'fauna.rootling_dummy',
    displayName: 'Rootling Dummy',
    fieldFauna: false,
    maximumHealth: 1320,
    attack: 690,
    defence: 190,
    speed: 210,
    massMilliUnits: 1000,
    behaviorProfileKey: 'bruiser',
    targetPreference: 'lowest_health',
    techniqueKeys: Object.freeze([TECHNIQUES.tailSweep, TECHNIQUES.rallyingRoar]),
  }),
  'fauna.lodge_warden': Object.freeze({
    speciesKey: 'fauna.lodge_warden',
    displayName: 'Lodge Warden',
    fieldFauna: false,
    maximumHealth: 1720,
    attack: 780,
    defence: 250,
    speed: 205,
    massMilliUnits: 1300,
    behaviorProfileKey: 'guardian',
    targetPreference: 'highest_health',
    techniqueKeys: Object.freeze([TECHNIQUES.tailSweep, TECHNIQUES.faultlineWave]),
  }),
  'fauna.sedgekip': Object.freeze({
    speciesKey: 'fauna.sedgekip',
    displayName: 'Sedgekip',
    fieldFauna: true,
    maximumHealth: 1420,
    attack: 760,
    defence: 170,
    speed: 360,
    massMilliUnits: 720,
    behaviorProfileKey: 'skirmisher',
    targetPreference: 'lowest_health',
    techniqueKeys: Object.freeze([TECHNIQUES.riptideArc, TECHNIQUES.tailSweep]),
  }),
  'fauna.mireplate': Object.freeze({
    speciesKey: 'fauna.mireplate',
    displayName: 'Mireplate',
    fieldFauna: true,
    maximumHealth: 1940,
    attack: 705,
    defence: 330,
    speed: 150,
    massMilliUnits: 1650,
    behaviorProfileKey: 'guardian',
    targetPreference: 'highest_health',
    techniqueKeys: Object.freeze([TECHNIQUES.faultlineWave, TECHNIQUES.coolingMist]),
  }),
  'fauna.lumenleech': Object.freeze({
    speciesKey: 'fauna.lumenleech',
    displayName: 'Lumenleech',
    fieldFauna: true,
    maximumHealth: 1360,
    attack: 720,
    defence: 165,
    speed: 275,
    massMilliUnits: 620,
    behaviorProfileKey: 'controller',
    targetPreference: 'lowest_health',
    techniqueKeys: Object.freeze([TECHNIQUES.resonantWave, TECHNIQUES.coolingMist]),
  }),
  'fauna.oxbow_warden': Object.freeze({
    speciesKey: 'fauna.oxbow_warden',
    displayName: 'Oxbow Warden',
    fieldFauna: true,
    maximumHealth: 2520,
    attack: 945,
    defence: 355,
    speed: 215,
    massMilliUnits: 2350,
    behaviorProfileKey: 'guardian',
    targetPreference: 'highest_health',
    techniqueKeys: Object.freeze([
      TECHNIQUES.riptideArc,
      TECHNIQUES.coolingMist,
      TECHNIQUES.tailSweep,
    ]),
  }),
  'fauna.chimeclast': Object.freeze({
    speciesKey: 'fauna.chimeclast',
    displayName: 'Chimeclast',
    fieldFauna: true,
    maximumHealth: 1480,
    attack: 775,
    defence: 235,
    speed: 250,
    massMilliUnits: 1050,
    behaviorProfileKey: 'controller',
    targetPreference: 'lowest_id',
    techniqueKeys: Object.freeze([TECHNIQUES.resonantWave, TECHNIQUES.faultlineWave]),
  }),
  'fauna.shardback': Object.freeze({
    speciesKey: 'fauna.shardback',
    displayName: 'Shardback',
    fieldFauna: true,
    maximumHealth: 2150,
    attack: 835,
    defence: 390,
    speed: 165,
    massMilliUnits: 2100,
    behaviorProfileKey: 'bruiser',
    targetPreference: 'highest_health',
    techniqueKeys: Object.freeze([TECHNIQUES.faultlineWave, TECHNIQUES.unstableGround]),
  }),
  'fauna.ferrule_crab': Object.freeze({
    speciesKey: 'fauna.ferrule_crab',
    displayName: 'Ferrule Crab',
    fieldFauna: true,
    maximumHealth: 1820,
    attack: 700,
    defence: 345,
    speed: 185,
    massMilliUnits: 1500,
    behaviorProfileKey: 'support',
    targetPreference: 'highest_health',
    techniqueKeys: Object.freeze([TECHNIQUES.harmonicLattice, TECHNIQUES.rallyingRoar]),
  }),
  'fauna.prismjaw': Object.freeze({
    speciesKey: 'fauna.prismjaw',
    displayName: 'Prismjaw',
    fieldFauna: true,
    maximumHealth: 2840,
    attack: 1110,
    defence: 380,
    speed: 235,
    massMilliUnits: 2850,
    behaviorProfileKey: 'bruiser',
    targetPreference: 'highest_health',
    techniqueKeys: Object.freeze([
      TECHNIQUES.faultlineWave,
      TECHNIQUES.unstableGround,
      TECHNIQUES.tailSweep,
    ]),
  }),
  'fauna.threadwing': Object.freeze({
    speciesKey: 'fauna.threadwing',
    displayName: 'Threadwing',
    fieldFauna: true,
    maximumHealth: 1320,
    attack: 690,
    defence: 165,
    speed: 410,
    massMilliUnits: 520,
    behaviorProfileKey: 'support',
    targetPreference: 'lowest_health',
    techniqueKeys: Object.freeze([TECHNIQUES.tailwindPath, TECHNIQUES.harmonicLattice]),
  }),
  'fauna.kiteshell': Object.freeze({
    speciesKey: 'fauna.kiteshell',
    displayName: 'Kiteshell',
    fieldFauna: true,
    maximumHealth: 2050,
    attack: 740,
    defence: 365,
    speed: 225,
    massMilliUnits: 1750,
    behaviorProfileKey: 'guardian',
    targetPreference: 'highest_health',
    techniqueKeys: Object.freeze([TECHNIQUES.crosswindBarrage, TECHNIQUES.harmonicLattice]),
  }),
  'fauna.galehare': Object.freeze({
    speciesKey: 'fauna.galehare',
    displayName: 'Galehare',
    fieldFauna: true,
    maximumHealth: 1540,
    attack: 865,
    defence: 175,
    speed: 455,
    massMilliUnits: 760,
    behaviorProfileKey: 'skirmisher',
    targetPreference: 'lowest_health',
    techniqueKeys: Object.freeze([TECHNIQUES.crosswindBarrage, TECHNIQUES.tailSweep]),
  }),
  'fauna.crownbeak': Object.freeze({
    speciesKey: 'fauna.crownbeak',
    displayName: 'Crownbeak',
    fieldFauna: true,
    maximumHealth: 2760,
    attack: 1060,
    defence: 310,
    speed: 420,
    massMilliUnits: 2250,
    behaviorProfileKey: 'controller',
    targetPreference: 'lowest_health',
    techniqueKeys: Object.freeze([
      TECHNIQUES.crosswindBarrage,
      TECHNIQUES.tailwindPath,
      TECHNIQUES.resonantWave,
    ]),
  }),
});

function scaledEnemy(
  archetypeKey: keyof typeof ENEMY_ARCHETYPES,
  scalePermille = 1000,
  boss = false,
): DungeonEnemyDefinition {
  const source = ENEMY_ARCHETYPES[archetypeKey];
  if (!source) {
    throw new DomainInvariantError(
      'dungeon.enemy_unknown',
      'Dungeon enemy archetype is unavailable',
    );
  }
  const scale = (value: number) => Math.max(1, Math.round((value * scalePermille) / 1000));
  return Object.freeze({
    ...source,
    boss,
    maximumHealth: scale(source.maximumHealth),
    attack: scale(source.attack),
    defence: scale(source.defence),
    speed: scale(source.speed),
    massMilliUnits: Math.min(3000, Math.max(500, scale(source.massMilliUnits))),
  });
}

function repeatedEnemies(
  archetypeKey: keyof typeof ENEMY_ARCHETYPES,
  count: number,
  scalePermille = 1000,
): readonly DungeonEnemyDefinition[] {
  return Object.freeze(
    Array.from({ length: count }, () => scaledEnemy(archetypeKey, scalePermille, false)),
  );
}

function mixedEnemies(
  ...entries: readonly (readonly [keyof typeof ENEMY_ARCHETYPES, number, number?])[]
): readonly DungeonEnemyDefinition[] {
  return Object.freeze(
    entries.flatMap(([key, count, scalePermille = 1000]) =>
      repeatedEnemies(key, count, scalePermille),
    ),
  );
}

function reward(
  currency: number,
  partnerExperience: number,
  materials: readonly (readonly [DungeonMaterialKind, number])[],
): DungeonRewardDefinition {
  return Object.freeze({
    currency,
    partnerExperience,
    materials: Object.freeze(
      materials.map(([materialKind, amount]) => Object.freeze({ materialKind, amount })),
    ),
  });
}

function floor(
  ordinal: number,
  displayName: string,
  summary: string,
  playerCombatantCount: 1 | 2 | 4,
  enemies: readonly DungeonEnemyDefinition[],
): DungeonFloorDefinition {
  return Object.freeze({ ordinal, displayName, summary, playerCombatantCount, enemies });
}

export const DUNGEON_DEFINITIONS: readonly DungeonDefinition[] = Object.freeze([
  Object.freeze({
    key: 'dungeon.nova_nest.underlodge_trial',
    regionKey: 'region.nova_nest',
    displayName: 'Underlodge Trial',
    subtitle: 'Nova Nest tutorial dungeon',
    summary:
      'A short supervised route beneath the expedition lodge. It teaches formations, previews, checkpoints, and full-run failure without exposing a young partner to regional hazards.',
    difficulty: 'tutorial',
    unlockDungeonKey: null,
    rebuildSeconds: 8 * 60 * 60,
    firstClearReward: reward(60, 30, [['organic_matter', 1]]),
    repeatClearReward: reward(25, 8, [['organic_matter', 1]]),
    floors: Object.freeze([
      floor(1, 'The First Gate', 'A single mobile opponent on an open compact field.', 1, [
        scaledEnemy('fauna.lodge_sparrow', 260),
      ]),
      floor(2, 'Rootwork Hall', 'A sturdier training body introduces pressure around terrain.', 1, [
        scaledEnemy('fauna.rootling_dummy', 250),
      ]),
      floor(3, 'Warden Platform', 'The tutorial boss tests target pressure and positioning.', 1, [
        scaledEnemy('fauna.lodge_warden', 250, true),
      ]),
    ]),
  }),
  Object.freeze({
    key: 'dungeon.mosslight.rootwater_channels',
    regionKey: 'region.mosslight_shallows',
    displayName: 'Rootwater Channels',
    subtitle: 'Mosslight approach dungeon',
    summary:
      'A shallow route through soft banks, medicinal growth, and flooded roots. The encounters remain solo, but movement control becomes increasingly important.',
    difficulty: 'gentle',
    unlockDungeonKey: 'dungeon.nova_nest.underlodge_trial',
    rebuildSeconds: 20 * 60 * 60,
    firstClearReward: reward(120, 45, [
      ['organic_matter', 3],
      ['medicinal_samples', 2],
      ['living_cultures', 1],
    ]),
    repeatClearReward: reward(55, 12, [
      ['organic_matter', 2],
      ['medicinal_samples', 1],
    ]),
    floors: Object.freeze([
      floor(1, 'Softbank Crossing', 'A quick Sedgekip controls the first flooded lane.', 1, [
        scaledEnemy('fauna.sedgekip', 940),
      ]),
      floor(2, 'Moss Armour', 'A Mireplate turns the terrain into a defensive test.', 1, [
        scaledEnemy('fauna.mireplate', 930),
      ]),
      floor(3, 'Cold Lanterns', 'A Lumenleech applies control and recovery pressure.', 1, [
        scaledEnemy('fauna.lumenleech', 1020),
      ]),
      floor(4, 'Oxbow Threshold', 'A young Oxbow Warden closes the channel route.', 1, [
        scaledEnemy('fauna.oxbow_warden', 870, true),
      ]),
    ]),
  }),
  Object.freeze({
    key: 'dungeon.mosslight.sunken_root_memory',
    regionKey: 'region.mosslight_shallows',
    displayName: 'Sunken Root Memory',
    subtitle: 'Mosslight depth dungeon',
    summary:
      'Submerged root chambers repeat paths that no longer exist. The route grows from paired engagements into a four-partner regional boss battle.',
    difficulty: 'standard',
    unlockDungeonKey: 'dungeon.mosslight.rootwater_channels',
    rebuildSeconds: 36 * 60 * 60,
    firstClearReward: reward(300, 80, [
      ['organic_matter', 4],
      ['medicinal_samples', 2],
      ['living_cultures', 2],
    ]),
    repeatClearReward: reward(130, 25, [
      ['organic_matter', 3],
      ['living_cultures', 2],
    ]),
    floors: Object.freeze([
      floor(1, 'Remembered Ford', 'A paired patrol tests early team coordination.', 2, [
        scaledEnemy('fauna.sedgekip', 1040),
        scaledEnemy('fauna.lumenleech', 1020),
      ]),
      floor(
        2,
        'Breathing Roots',
        'Two Mireplates create a defensive wall.',
        2,
        repeatedEnemies('fauna.mireplate', 2, 1010),
      ),
      floor(
        3,
        'Lantern Drift',
        'Controllers shelter behind a mobile skirmisher.',
        2,
        mixedEnemies(['fauna.lumenleech', 2, 1060], ['fauna.sedgekip', 1, 1000]),
      ),
      floor(4, 'The Drowned Bend', 'A stronger Oxbow Warden fights beside a support creature.', 2, [
        scaledEnemy('fauna.oxbow_warden', 1010, true),
        scaledEnemy('fauna.lumenleech', 1070),
      ]),
      floor(
        5,
        'Root Choir',
        'A full formation combines guardians, control, and mobility.',
        4,
        mixedEnemies(
          ['fauna.mireplate', 2, 1080],
          ['fauna.lumenleech', 1, 1100],
          ['fauna.sedgekip', 1, 1080],
        ),
      ),
      floor(
        6,
        'Stillwater Sentinels',
        'Two elite wardens defend a pair of controllers.',
        4,
        mixedEnemies(['fauna.oxbow_warden', 2, 970], ['fauna.lumenleech', 2, 1120]),
      ),
      floor(
        7,
        'Memory Basin',
        'The elder Oxbow Warden leads a complete regional formation.',
        4,
        Object.freeze([
          scaledEnemy('fauna.oxbow_warden', 1210, true),
          scaledEnemy('fauna.mireplate', 1160),
          scaledEnemy('fauna.lumenleech', 1160),
          scaledEnemy('fauna.sedgekip', 1140),
        ]),
      ),
    ]),
  }),
  Object.freeze({
    key: 'dungeon.rootglass.fracture_galleries',
    regionKey: 'region.rootglass_ravine',
    displayName: 'Fracture Galleries',
    subtitle: 'Rootglass approach dungeon',
    summary:
      'A solo descent through mineral shelves and narrow sight lines. Each floor adds more structural pressure and forced movement.',
    difficulty: 'standard',
    unlockDungeonKey: 'dungeon.nova_nest.underlodge_trial',
    rebuildSeconds: 24 * 60 * 60,
    firstClearReward: reward(150, 55, [
      ['mineral_fragments', 4],
      ['salvaged_components', 2],
    ]),
    repeatClearReward: reward(70, 15, [
      ['mineral_fragments', 2],
      ['salvaged_components', 1],
    ]),
    floors: Object.freeze([
      floor(1, 'Echo Shelf', 'A Chimeclast opens the first mineral corridor.', 1, [
        scaledEnemy('fauna.chimeclast', 950),
      ]),
      floor(2, 'Shard Passage', 'A Shardback tests sustained damage against armour.', 1, [
        scaledEnemy('fauna.shardback', 940),
      ]),
      floor(3, 'Salvage Niche', 'A Ferrule Crab reinforces its own position.', 1, [
        scaledEnemy('fauna.ferrule_crab', 1020),
      ]),
      floor(4, 'Moving Fault', 'A stronger Chimeclast uses control around breakable cover.', 1, [
        scaledEnemy('fauna.chimeclast', 1140),
      ]),
      floor(5, 'Prism Den', 'A young Prismjaw closes the approach route.', 1, [
        scaledEnemy('fauna.prismjaw', 870, true),
      ]),
    ]),
  }),
  Object.freeze({
    key: 'dungeon.rootglass.faultglass_reliquary',
    regionKey: 'region.rootglass_ravine',
    displayName: 'Faultglass Reliquary',
    subtitle: 'Rootglass depth dungeon',
    summary:
      'A buried structure where mineral fauna repair, reinforce, and weaponize the surrounding faultglass.',
    difficulty: 'demanding',
    unlockDungeonKey: 'dungeon.rootglass.fracture_galleries',
    rebuildSeconds: 48 * 60 * 60,
    firstClearReward: reward(380, 100, [
      ['mineral_fragments', 6],
      ['salvaged_components', 4],
      ['anomalous_residue', 2],
    ]),
    repeatClearReward: reward(160, 30, [
      ['mineral_fragments', 4],
      ['salvaged_components', 2],
      ['anomalous_residue', 1],
    ]),
    floors: Object.freeze([
      floor(
        1,
        'Resonant Locks',
        'A two-creature control team guards the first chamber.',
        2,
        mixedEnemies(['fauna.chimeclast', 1, 1060], ['fauna.ferrule_crab', 1, 1040]),
      ),
      floor(
        2,
        'Weight of Glass',
        'Two Shardbacks control the central route.',
        2,
        repeatedEnemies('fauna.shardback', 2, 1010),
      ),
      floor(
        3,
        'Repair Choir',
        'Support fauna sustain a Chimeclast formation.',
        2,
        mixedEnemies(['fauna.ferrule_crab', 2, 1080], ['fauna.chimeclast', 1, 1090]),
      ),
      floor(4, 'Splinter Court', 'A Prismjaw fights beside a reinforced guardian.', 2, [
        scaledEnemy('fauna.prismjaw', 1010, true),
        scaledEnemy('fauna.shardback', 1110),
      ]),
      floor(
        5,
        'Buried Span',
        'A four-creature formation covers every lane.',
        4,
        mixedEnemies(
          ['fauna.chimeclast', 1, 1150],
          ['fauna.shardback', 2, 1120],
          ['fauna.ferrule_crab', 1, 1160],
        ),
      ),
      floor(
        6,
        'Faultglass Mill',
        'Two support units keep heavy attackers active.',
        4,
        mixedEnemies(
          ['fauna.ferrule_crab', 2, 1180],
          ['fauna.prismjaw', 1, 1030],
          ['fauna.shardback', 1, 1180],
        ),
      ),
      floor(
        7,
        'Reliquary Wardens',
        'Two elite Prismjaws defend the final seal.',
        4,
        mixedEnemies(
          ['fauna.prismjaw', 2, 1080],
          ['fauna.ferrule_crab', 1, 1200],
          ['fauna.chimeclast', 1, 1220],
        ),
      ),
      floor(
        8,
        'Heart of the Fault',
        'The elder Prismjaw commands a complete mineral formation.',
        4,
        Object.freeze([
          scaledEnemy('fauna.prismjaw', 1260, true),
          scaledEnemy('fauna.shardback', 1220),
          scaledEnemy('fauna.ferrule_crab', 1230),
          scaledEnemy('fauna.chimeclast', 1240),
        ]),
      ),
    ]),
  }),
  Object.freeze({
    key: 'dungeon.windscar.hanging_paths',
    regionKey: 'region.windscar_canopy',
    displayName: 'Hanging Paths',
    subtitle: 'Windscar approach dungeon',
    summary:
      'A solo route over unstable bridges and exposed branches. Speed, projectiles, and interruption become visible without requiring a full team.',
    difficulty: 'standard',
    unlockDungeonKey: 'dungeon.nova_nest.underlodge_trial',
    rebuildSeconds: 24 * 60 * 60,
    firstClearReward: reward(170, 60, [
      ['organic_matter', 4],
      ['mineral_fragments', 3],
      ['salvaged_components', 2],
    ]),
    repeatClearReward: reward(80, 16, [
      ['organic_matter', 2],
      ['mineral_fragments', 1],
      ['salvaged_components', 1],
    ]),
    floors: Object.freeze([
      floor(1, 'Seedline Bridge', 'A Threadwing introduces support-driven mobility.', 1, [
        scaledEnemy('fauna.threadwing', 980),
      ]),
      floor(2, 'Shell in the Wind', 'A Kiteshell tests ranged pressure against defence.', 1, [
        scaledEnemy('fauna.kiteshell', 950),
      ]),
      floor(3, 'Crosscurrent Run', 'A Galehare creates a fast pursuit encounter.', 1, [
        scaledEnemy('fauna.galehare', 1050),
      ]),
      floor(4, 'Broken Span', 'A stronger Threadwing uses support and open sight lines.', 1, [
        scaledEnemy('fauna.threadwing', 1190),
      ]),
      floor(5, 'Crown Approach', 'A young Crownbeak guards the highest bridge.', 1, [
        scaledEnemy('fauna.crownbeak', 900, true),
      ]),
    ]),
  }),
  Object.freeze({
    key: 'dungeon.windscar.stormsplit_crown',
    regionKey: 'region.windscar_canopy',
    displayName: 'Stormsplit Crown',
    subtitle: 'First Reach capstone dungeon',
    summary:
      'The northern canopy culminates in a multi-stage assault. The final floor uses the full supported 4v16 horde format without changing combat rules.',
    difficulty: 'demanding',
    unlockDungeonKey: 'dungeon.windscar.hanging_paths',
    rebuildSeconds: 60 * 60 * 60,
    firstClearReward: reward(480, 120, [
      ['organic_matter', 4],
      ['mineral_fragments', 3],
      ['salvaged_components', 3],
      ['anomalous_residue', 2],
    ]),
    repeatClearReward: reward(190, 35, [
      ['organic_matter', 3],
      ['mineral_fragments', 2],
      ['salvaged_components', 2],
      ['anomalous_residue', 1],
    ]),
    floors: Object.freeze([
      floor(
        1,
        'Lower Crown',
        'Two fast fauna probe the first approach.',
        2,
        mixedEnemies(['fauna.galehare', 1, 1080], ['fauna.threadwing', 1, 1060]),
      ),
      floor(
        2,
        'Suspended Bastion',
        'Kiteshells form a defensive crosswind.',
        2,
        repeatedEnemies('fauna.kiteshell', 2, 1040),
      ),
      floor(
        3,
        'Migration Cut',
        'A mixed three-creature formation pressures both lanes.',
        2,
        mixedEnemies(
          ['fauna.galehare', 1, 1120],
          ['fauna.threadwing', 1, 1120],
          ['fauna.kiteshell', 1, 1080],
        ),
      ),
      floor(4, 'Storm Perch', 'A Crownbeak miniboss coordinates a support partner.', 2, [
        scaledEnemy('fauna.crownbeak', 1050, true),
        scaledEnemy('fauna.threadwing', 1160),
      ]),
      floor(
        5,
        'Four Winds',
        'The route expands into a full four-partner formation.',
        4,
        mixedEnemies(
          ['fauna.galehare', 1, 1180],
          ['fauna.threadwing', 1, 1190],
          ['fauna.kiteshell', 2, 1150],
        ),
      ),
      floor(
        6,
        'Broken Migration',
        'Six opponents attack from a broad large battlefield.',
        4,
        mixedEnemies(
          ['fauna.galehare', 2, 1160],
          ['fauna.threadwing', 2, 1180],
          ['fauna.kiteshell', 2, 1160],
        ),
      ),
      floor(
        7,
        'Stormwall',
        'Eight coordinated fauna create the first true horde test.',
        4,
        mixedEnemies(
          ['fauna.galehare', 3, 1160],
          ['fauna.threadwing', 2, 1200],
          ['fauna.kiteshell', 3, 1180],
        ),
      ),
      floor(
        8,
        'Crown Guard',
        'Two Crownbeaks lead a ten-creature defensive screen.',
        4,
        Object.freeze([
          scaledEnemy('fauna.crownbeak', 1120, true),
          scaledEnemy('fauna.crownbeak', 1120, true),
          ...mixedEnemies(
            ['fauna.galehare', 3, 1180],
            ['fauna.threadwing', 2, 1220],
            ['fauna.kiteshell', 3, 1200],
          ),
        ]),
      ),
      floor(
        9,
        'Eye of the Crown',
        'The elder Crownbeak commands the maximum supported sixteen-unit horde.',
        4,
        Object.freeze([
          scaledEnemy('fauna.crownbeak', 1320, true),
          ...mixedEnemies(
            ['fauna.galehare', 5, 1120],
            ['fauna.threadwing', 5, 1160],
            ['fauna.kiteshell', 5, 1140],
          ),
        ]),
      ),
    ]),
  }),
]);

function validateDungeonDefinition(definition: DungeonDefinition): void {
  if (definition.floors.length === 0) {
    throw new DomainInvariantError('dungeon.floors_empty', 'A dungeon requires at least one floor');
  }
  definition.floors.forEach((candidate, index) => {
    if (candidate.ordinal !== index + 1) {
      throw new DomainInvariantError(
        'dungeon.floor_order_invalid',
        'Dungeon floor ordinals must be consecutive and one-based',
      );
    }
    if (candidate.enemies.length === 0 || candidate.enemies.length > 16) {
      throw new DomainInvariantError(
        'dungeon.enemy_count_invalid',
        'A dungeon floor supports between one and sixteen enemies',
      );
    }
    if (candidate.playerCombatantCount + candidate.enemies.length > 20) {
      throw new DomainInvariantError(
        'dungeon.total_combatants_invalid',
        'A dungeon floor cannot exceed twenty total combatants',
      );
    }
  });
}

for (const definition of DUNGEON_DEFINITIONS) validateDungeonDefinition(definition);

export function requireDungeonDefinition(dungeonKey: string): DungeonDefinition {
  const definition = DUNGEON_DEFINITIONS.find((candidate) => candidate.key === dungeonKey);
  if (!definition) {
    throw new DomainInvariantError('dungeon.unknown', 'The requested dungeon is unavailable');
  }
  return definition;
}

export function requireDungeonFloor(
  dungeonKey: string,
  floorOrdinal: number,
): DungeonFloorDefinition {
  if (!Number.isInteger(floorOrdinal) || floorOrdinal <= 0) {
    throw new DomainInvariantError('dungeon.floor_invalid', 'Dungeon floor must be positive');
  }
  const definition = requireDungeonDefinition(dungeonKey);
  const selected = definition.floors[floorOrdinal - 1];
  if (!selected || selected.ordinal !== floorOrdinal) {
    throw new DomainInvariantError(
      'dungeon.floor_unknown',
      'The requested dungeon floor is unavailable',
    );
  }
  return selected;
}

export function dungeonFormatLabel(floorDefinition: DungeonFloorDefinition): string {
  return `${floorDefinition.playerCombatantCount}v${floorDefinition.enemies.length}`;
}

export function resolveDungeonAttemptAfterFloor(
  dungeon: DungeonDefinition,
  before: DungeonAttemptSnapshot,
  floorOrdinal: number,
  won: boolean,
): DungeonAttemptResolution {
  if (!Number.isInteger(before.attemptNumber) || before.attemptNumber <= 0) {
    throw new DomainInvariantError(
      'dungeon.attempt_invalid',
      'Dungeon attempt number must be positive',
    );
  }
  if (floorOrdinal !== before.nextFloorOrdinal) {
    throw new DomainInvariantError(
      'dungeon.floor_out_of_sequence',
      'Only the currently saved dungeon floor can be resolved',
    );
  }
  requireDungeonFloor(dungeon.key, floorOrdinal);
  if (!won) {
    return Object.freeze({
      won: false,
      completed: false,
      reset: true,
      attemptNumber: before.attemptNumber + 1,
      nextFloorOrdinal: 1,
      highestFloorCompleted: 0,
      clearCount: before.clearCount,
      firstClearCompleted: before.firstClearCompleted,
    });
  }
  const completed = floorOrdinal === dungeon.floors.length;
  return Object.freeze({
    won: true,
    completed,
    reset: false,
    attemptNumber: before.attemptNumber,
    nextFloorOrdinal: completed ? 1 : floorOrdinal + 1,
    highestFloorCompleted: floorOrdinal,
    clearCount: before.clearCount + (completed ? 1 : 0),
    firstClearCompleted: before.firstClearCompleted || completed,
  });
}

export function dungeonRewardForClear(
  dungeon: DungeonDefinition,
  firstClearCompletedBeforeBattle: boolean,
): DungeonRewardDefinition {
  return firstClearCompletedBeforeBattle ? dungeon.repeatClearReward : dungeon.firstClearReward;
}
