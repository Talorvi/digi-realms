import { describe, expect, it } from 'vitest';

import {
  pulseglassSharedRichStatusCatalog,
  pulseglassSharedTechniqueCatalog,
} from '@digital-realms/content/generated/server';
import {
  compileRichSharedTechniqueSlice,
  resolveRichTechnique,
  type RichCombatantState,
} from '@digital-realms/domain/combat';

const compiled = compileRichSharedTechniqueSlice({
  techniques: pulseglassSharedTechniqueCatalog.techniques,
  activatedTechniqueKeys: pulseglassSharedRichStatusCatalog.activatedTechniqueKeys,
  interpreterRules: pulseglassSharedRichStatusCatalog.interpreterRules,
  statuses: pulseglassSharedRichStatusCatalog.statuses,
});

function techniqueDefinition(techniqueKey: string) {
  const technique = compiled.techniques.find((candidate) => candidate.key === techniqueKey);
  if (!technique) throw new Error(`Missing compiled shared technique ${techniqueKey}`);
  return technique;
}

function combatant(combatantId: string): RichCombatantState {
  return {
    combatantId,
    maximumHealth: 1800,
    health: 1800,
    energy: 500,
    barrier: 0,
    attack: 520,
    defence: 160,
    speed: 240,
    statuses: [],
    modifiers: [],
  };
}

function resolveCanonicalHit(techniqueKey: string) {
  for (let seed = 20260726; seed < 20260826; seed += 1) {
    const result = resolveRichTechnique({
      seed,
      round: 1,
      rules: compiled.rules,
      technique: techniqueDefinition(techniqueKey),
      statuses: compiled.statuses,
      actor: combatant(`actor:${techniqueKey}`),
      opponent: combatant(`target:${techniqueKey}`),
    });
    if (result.events[0]?.kind === 'technique_used' && result.events[0].hit) return result;
  }
  throw new Error(`No deterministic hit seed found for ${techniqueKey}`);
}

describe('canonical rich shared-technique content', () => {
  it('resolves Quick Claw through the V2 interpreter without changing its stable key', () => {
    const technique = techniqueDefinition('technique.shared.body.quick_claw');
    const input = {
      seed: 20260726,
      round: 1,
      rules: compiled.rules,
      technique,
      statuses: compiled.statuses,
      actor: combatant('actor:cinderlyn'),
      opponent: combatant('target:droid'),
    } as const;

    const first = resolveRichTechnique(input);
    const replay = resolveRichTechnique(input);

    expect(first).toEqual(replay);
    expect(first.events[0]).toMatchObject({
      kind: 'technique_used',
      techniqueKey: 'technique.shared.body.quick_claw',
      hit: true,
    });
    expect(first.events).toContainEqual(
      expect.objectContaining({ kind: 'damage_applied', contact: true }),
    );
    expect(first.randomRollsConsumed).toBe(2);
  });

  it('resolves Thermal Shell as barrier plus Heat Guard with its contact reaction retained', () => {
    const result = resolveRichTechnique({
      seed: 20260726,
      round: 1,
      rules: compiled.rules,
      technique: techniqueDefinition('technique.shared.ember.thermal_shell'),
      statuses: compiled.statuses,
      actor: combatant('actor:kilnkin'),
      opponent: combatant('target:droid'),
    });

    expect(result.combatants[0]).toMatchObject({
      barrier: 260,
      statuses: [{ statusKey: 'status.heat_guard', remainingRounds: 2, stacks: 1 }],
    });
    expect(
      pulseglassSharedRichStatusCatalog.statuses.find(
        (status) => status.key === 'status.heat_guard',
      )?.contactReactions,
    ).toHaveLength(1);
  });

  it('compiles all fourteen reviewed techniques from the canonical activation set', () => {
    expect(compiled.techniques.map((technique) => technique.key)).toEqual(
      pulseglassSharedRichStatusCatalog.activatedTechniqueKeys,
    );
    expect(compiled.statuses).toHaveLength(7);
  });

  it.each(pulseglassSharedRichStatusCatalog.activatedTechniqueKeys)(
    'executes canonical rich technique %s with its stable key and typed effects',
    (techniqueKey) => {
      const result = resolveCanonicalHit(techniqueKey);

      expect(result.events[0]).toMatchObject({
        kind: 'technique_used',
        techniqueKey,
        hit: true,
      });
      expect(
        result.events.some((event) =>
          ['damage_applied', 'barrier_changed', 'status_changed', 'field_changed'].includes(
            event.kind,
          ),
        ),
      ).toBe(true);
      expect(result.randomRollsConsumed).toBeGreaterThanOrEqual(1);
    },
  );

  it('compiles Wildfire Front into an authoritative three-round field', () => {
    const result = resolveCanonicalHit('technique.shared.ember.wildfire_front');

    expect(result.activeField).toEqual({
      fieldKey: 'field.wildfire',
      remainingRounds: 3,
      sourceTechniqueKey: 'technique.shared.ember.wildfire_front',
    });
    expect(result.events).toContainEqual(
      expect.objectContaining({
        kind: 'field_changed',
        change: 'set',
        fieldKey: 'field.wildfire',
        remainingRounds: 3,
      }),
    );
  });
});
