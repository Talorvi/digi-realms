import type {
  BattleReplayArchetype,
  BattleReplayBarrierStyle,
  BattleReplayCameraCue,
  BattleReplayDurationClass,
  BattleReplayImpactStyle,
  BattleReplayMotion,
  BattleReplaySchool,
  BattleReplayScreenShake,
  BattleReplayTrajectory,
} from '../types';

export interface BattleTechniquePresentation {
  readonly school: BattleReplaySchool;
  readonly archetype: BattleReplayArchetype;
  readonly motion: BattleReplayMotion;
  readonly trajectory: BattleReplayTrajectory;
  readonly impactStyle: BattleReplayImpactStyle;
  readonly barrierStyle: BattleReplayBarrierStyle;
  readonly durationClass: BattleReplayDurationClass;
  readonly screenShake: BattleReplayScreenShake;
  readonly cameraCue: BattleReplayCameraCue;
}

const publicCatalog = new Map<string, BattleTechniquePresentation>();

function presentation(
  school: BattleReplaySchool,
  archetype: BattleReplayArchetype,
  motion: BattleReplayMotion,
  trajectory: BattleReplayTrajectory,
  options: Partial<
    Pick<
      BattleTechniquePresentation,
      'impactStyle' | 'barrierStyle' | 'durationClass' | 'screenShake' | 'cameraCue'
    >
  > = {},
): BattleTechniquePresentation {
  const defaultImpactStyle: BattleReplayImpactStyle = school === 'body' ? 'physical' : school;
  const impactStyle: BattleReplayImpactStyle = options.impactStyle ?? defaultImpactStyle;
  const barrierStyle: BattleReplayBarrierStyle =
    options.barrierStyle ??
    (school === 'stone'
      ? 'mineral'
      : school === 'current'
        ? 'current'
        : school === 'resonance'
          ? 'resonance'
          : school === 'bloom'
            ? 'bloom'
            : school === 'ember'
              ? 'thermal'
              : 'neutral');
  const cameraCue: BattleReplayCameraCue =
    options.cameraCue ??
    (motion === 'charge' || motion === 'pounce' || motion === 'slash' || motion === 'bite'
      ? 'tracking_contact'
      : motion === 'projectile' || motion === 'beam'
        ? 'tracking_projectile'
        : motion === 'wave' || motion === 'cloud' || motion === 'field' || motion === 'slam'
          ? 'area_overview'
          : motion === 'barrier' || motion === 'healing' || motion === 'status'
            ? 'actor_focus'
            : 'target_focus');

  return Object.freeze({
    school,
    archetype,
    motion,
    trajectory,
    impactStyle,
    barrierStyle,
    durationClass: options.durationClass ?? 'standard',
    screenShake: options.screenShake ?? 'subtle',
    cameraCue,
  });
}

function registerPublic(keys: readonly string[], value: BattleTechniquePresentation): void {
  for (const key of keys) {
    if (publicCatalog.has(key)) throw new Error(`Duplicate battle presentation for ${key}`);
    publicCatalog.set(key, value);
  }
}

registerPublic(
  ['technique.shared.body.quick_claw'],
  presentation('body', 'contact', 'slash', 'dash', {
    durationClass: 'quick',
    screenShake: 'subtle',
  }),
);
registerPublic(
  ['technique.shared.body.crushing_bite'],
  presentation('body', 'contact', 'bite', 'dash', {
    durationClass: 'heavy',
    screenShake: 'medium',
  }),
);
registerPublic(
  ['technique.shared.body.tail_sweep'],
  presentation('body', 'wave', 'wave', 'radial', { screenShake: 'medium' }),
);
registerPublic(
  ['technique.shared.body.rallying_roar'],
  presentation('body', 'status', 'wave', 'radial', {
    impactStyle: 'support',
    screenShake: 'none',
  }),
);
registerPublic(
  ['technique.shared.body.primal_challenge'],
  presentation('body', 'status', 'status', 'self', {
    impactStyle: 'support',
    screenShake: 'none',
  }),
);

registerPublic(
  ['technique.shared.ember.cinder_spit'],
  presentation('ember', 'projectile', 'projectile', 'straight', { durationClass: 'quick' }),
);
registerPublic(
  ['technique.shared.ember.cinder_fan'],
  presentation('ember', 'wave', 'wave', 'cone'),
);
registerPublic(
  ['technique.shared.ember.thermal_shell'],
  presentation('ember', 'barrier', 'barrier', 'self', {
    barrierStyle: 'thermal',
    impactStyle: 'support',
    screenShake: 'none',
  }),
);
registerPublic(
  ['technique.shared.ember.wildfire_front'],
  presentation('ember', 'field', 'field', 'ground', {
    durationClass: 'field',
    screenShake: 'medium',
  }),
);

registerPublic(
  ['technique.shared.current.pressure_jet'],
  presentation('current', 'projectile', 'beam', 'straight', { screenShake: 'medium' }),
);
registerPublic(
  ['technique.shared.current.riptide_arc'],
  presentation('current', 'wave', 'wave', 'arc'),
);
registerPublic(
  ['technique.shared.current.cooling_mist'],
  presentation('current', 'healing', 'cloud', 'self', {
    impactStyle: 'support',
    screenShake: 'none',
  }),
);
registerPublic(
  ['technique.shared.current.high_tide'],
  presentation('current', 'field', 'field', 'radial', {
    durationClass: 'field',
    screenShake: 'medium',
  }),
);

registerPublic(
  ['technique.shared.gale.dive_breaker'],
  presentation('gale', 'contact', 'charge', 'dash', {
    durationClass: 'heavy',
    screenShake: 'medium',
  }),
);
registerPublic(
  ['technique.shared.gale.crosswind_barrage'],
  presentation('gale', 'projectile', 'projectile', 'arc'),
);
registerPublic(
  ['technique.shared.gale.tailwind_path'],
  presentation('gale', 'status', 'status', 'self', {
    impactStyle: 'support',
    screenShake: 'none',
  }),
);
registerPublic(
  ['technique.shared.gale.stormfront'],
  presentation('gale', 'field', 'field', 'radial', {
    durationClass: 'field',
    screenShake: 'medium',
  }),
);

registerPublic(
  ['technique.shared.stone.quarry_slam'],
  presentation('stone', 'contact', 'slam', 'ground', {
    durationClass: 'heavy',
    screenShake: 'heavy',
  }),
);
registerPublic(
  ['technique.shared.stone.faultline_wave'],
  presentation('stone', 'wave', 'wave', 'ground', { screenShake: 'heavy' }),
);
registerPublic(
  ['technique.shared.stone.unstable_ground'],
  presentation('stone', 'field', 'field', 'ground', {
    durationClass: 'field',
    screenShake: 'heavy',
  }),
);

registerPublic(
  ['technique.shared.bloom.thorn_lash'],
  presentation('bloom', 'contact', 'slash', 'arc'),
);
registerPublic(
  ['technique.shared.bloom.spore_dart'],
  presentation('bloom', 'projectile', 'projectile', 'straight', { durationClass: 'quick' }),
);
registerPublic(
  ['technique.shared.bloom.pollen_cloud'],
  presentation('bloom', 'wave', 'cloud', 'cone'),
);
registerPublic(
  ['technique.shared.bloom.mending_sap'],
  presentation('bloom', 'healing', 'healing', 'self', {
    impactStyle: 'support',
    screenShake: 'none',
  }),
);
registerPublic(
  ['technique.shared.bloom.overgrowth'],
  presentation('bloom', 'field', 'field', 'ground', {
    durationClass: 'field',
    screenShake: 'medium',
  }),
);

registerPublic(
  ['technique.shared.venom.venom_fang'],
  presentation('venom', 'contact', 'bite', 'dash', { screenShake: 'medium' }),
);
registerPublic(
  ['technique.shared.venom.acid_spit'],
  presentation('venom', 'projectile', 'projectile', 'arc'),
);
registerPublic(
  ['technique.shared.venom.toxic_mist'],
  presentation('venom', 'wave', 'cloud', 'cone'),
);
registerPublic(
  ['technique.shared.venom.antidote_secretion'],
  presentation('venom', 'healing', 'healing', 'self', {
    impactStyle: 'support',
    screenShake: 'none',
  }),
);
registerPublic(
  ['technique.shared.venom.miasma_basin'],
  presentation('venom', 'field', 'field', 'ground', {
    durationClass: 'field',
    screenShake: 'medium',
  }),
);

registerPublic(
  ['technique.shared.resonance.echo_bolt'],
  presentation('resonance', 'projectile', 'projectile', 'straight'),
);
registerPublic(
  ['technique.shared.resonance.resonant_wave', 'technique.shared.resonance.overload_chorus'],
  presentation('resonance', 'wave', 'wave', 'radial', { screenShake: 'medium' }),
);
registerPublic(
  ['technique.shared.resonance.harmonic_lattice'],
  presentation('resonance', 'barrier', 'barrier', 'self', {
    barrierStyle: 'resonance',
    impactStyle: 'support',
    screenShake: 'none',
  }),
);

function inferSchool(techniqueKey: string): BattleReplaySchool {
  const normalized = techniqueKey.toLowerCase();
  const direct = ['body', 'ember', 'current', 'gale', 'stone', 'bloom', 'venom', 'resonance']
    .map((school) => `.${school}.`)
    .find((marker) => normalized.includes(marker));
  if (direct) return direct.slice(1, -1) as BattleReplaySchool;
  if (/(cinder|ember|furnace|kiln|heat|fire)/.test(normalized)) return 'ember';
  if (/(mirebit|tide|current|water|depth|mist|pressure|silt)/.test(normalized)) {
    return 'current';
  }
  if (/(veilwing|skyribbon|tailwind|crosswind|wind|gale|sky|storm|weather|wing)/.test(normalized)) {
    return 'gale';
  }
  if (/(rampart|gravemaw|mass|quarry|fault|stone|mineral|momentum)/.test(normalized)) {
    return 'stone';
  }
  if (/(patchmire|hearthloom|bloom|root|spore|pollen|sap|sanctuary|alcove)/.test(normalized)) {
    return 'bloom';
  }
  if (/(venom|toxic|acid|miasma|poison|corrosion)/.test(normalized)) return 'venom';
  if (
    /(bastiora|auralith|kinetarch|training_droid|signal|pulse|echo|resonan|harmonic|disson|lattice|judgment)/.test(
      normalized,
    )
  ) {
    return 'resonance';
  }
  return 'body';
}

function inferredBarrierStyle(
  normalized: string,
  school: BattleReplaySchool,
): BattleReplayBarrierStyle {
  if (/(eclipse|silent|veil)/.test(normalized)) return 'veil';
  if (/(silt|pressure|current|depth)/.test(normalized)) return 'current';
  if (/(bloom|sanctuary|alcove|hearth)/.test(normalized)) return 'bloom';
  if (/(thermal|heat|furnace|ember)/.test(normalized)) return 'thermal';
  if (/(harmonic|lattice|aegis|signal|pulse|counter)/.test(normalized)) return 'resonance';
  if (/(stone|quarry|rampart|citadel|bulwark|mass)/.test(normalized)) return 'mineral';
  return presentation(school, 'barrier', 'barrier', 'self').barrierStyle;
}

function semanticPresentation(techniqueKey: string): BattleTechniquePresentation {
  const normalized = techniqueKey.toLowerCase();
  const school = inferSchool(techniqueKey);

  if (
    /(barrier|guard|shell|stonehide|lattice|bulwark|aegis|perimeter|alcove|eclipse)/.test(
      normalized,
    )
  ) {
    return presentation(school, 'barrier', 'barrier', 'self', {
      barrierStyle: inferredBarrierStyle(normalized, school),
      impactStyle: 'support',
      screenShake: 'none',
    });
  }
  if (
    /(heal|mend|sap|cooling|renew|sanctuary|restore|antidote|secretion|scrap_bloom|weave)/.test(
      normalized,
    )
  ) {
    return presentation(
      school,
      'healing',
      /mist|bloom/.test(normalized) ? 'cloud' : 'healing',
      'self',
      {
        impactStyle: 'support',
        screenShake: 'none',
      },
    );
  }
  if (
    /(front|high_tide|stormfront|unstable_ground|overgrowth|basin|field|corridor|weather_glyph|levy)/.test(
      normalized,
    )
  ) {
    return presentation(
      school,
      'field',
      'field',
      /tide|chorus/.test(normalized) ? 'radial' : 'ground',
      {
        durationClass: 'field',
        screenShake: school === 'stone' ? 'heavy' : 'medium',
      },
    );
  }
  if (/(counter|intercept)/.test(normalized)) {
    return presentation(school, 'contact', 'counter', 'dash', {
      durationClass: 'heavy',
      screenShake: 'medium',
    });
  }
  if (
    /(driver|verdict|slam|release)/.test(normalized) &&
    /(mass|momentum|quarry)/.test(normalized)
  ) {
    return presentation(school, 'contact', 'slam', 'ground', {
      durationClass: 'heavy',
      screenShake: 'heavy',
    });
  }
  if (/(pounce|charge|dive_breaker|furnace_step|ember_relay)/.test(normalized)) {
    return presentation(
      school,
      'contact',
      /pounce/.test(normalized) ? 'pounce' : 'charge',
      'dash',
      {
        durationClass: 'heavy',
        screenShake: 'medium',
      },
    );
  }
  if (/(bite|fang)/.test(normalized)) {
    return presentation(school, 'contact', 'bite', 'dash', {
      durationClass: 'heavy',
      screenShake: 'medium',
    });
  }
  if (/(claw|slice|lash)/.test(normalized)) {
    return presentation(
      school,
      'contact',
      'slash',
      /slice/.test(normalized) ? 'straight' : 'dash',
      {
        durationClass: 'quick',
      },
    );
  }
  if (/(judgment_release|cadence_release|pressure_jet|beam)/.test(normalized)) {
    return presentation(school, 'projectile', 'beam', 'straight', {
      durationClass: 'heavy',
      screenShake: 'heavy',
    });
  }
  if (/(mist|cloud|miasma)/.test(normalized)) {
    return presentation(school, 'wave', 'cloud', 'cone');
  }
  if (/(fan|wave|sweep|chorus|roar|spiral|ripple|flash|fracture)/.test(normalized)) {
    return presentation(school, 'wave', 'wave', /fan/.test(normalized) ? 'cone' : 'radial', {
      screenShake: /fracture|flash/.test(normalized) ? 'medium' : 'subtle',
    });
  }
  if (/(focus|challenge|silence|stance|tailwind|windup|compression|lock|grip)/.test(normalized)) {
    return presentation(
      school,
      'status',
      'status',
      /lock|grip/.test(normalized) ? 'straight' : 'self',
      {
        impactStyle: 'support',
        screenShake: 'none',
      },
    );
  }
  return presentation(
    school,
    'projectile',
    'projectile',
    /dart|bolt|packet|pulse/.test(normalized) ? 'straight' : 'arc',
  );
}

export const PUBLIC_TECHNIQUE_PRESENTATION_KEYS = Object.freeze([...publicCatalog.keys()].sort());

export function hasPublicTechniquePresentation(techniqueKey: string): boolean {
  return publicCatalog.has(techniqueKey);
}

export function resolveTechniquePresentation(techniqueKey: string): BattleTechniquePresentation {
  return publicCatalog.get(techniqueKey) ?? semanticPresentation(techniqueKey);
}
