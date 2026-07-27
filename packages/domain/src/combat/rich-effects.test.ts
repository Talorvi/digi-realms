import { describe, expect, it } from 'vitest';

import { DomainInvariantError } from '../common/errors.js';
import {
  resolveRichDeterministicBattle,
  resolveRichRoundEnd,
  resolveRichTechnique,
  type RichBattleCombatantState,
  type RichCombatRules,
  type RichCombatStatusDefinition,
  type RichCombatTechniqueDefinition,
  type RichCombatantState,
} from './rich-effects.js';

const rules: RichCombatRules = {
  statScale: 1000,
  accuracyScale: 10000,
  maximumEnergy: 1000,
  maximumBarrier: 1000,
  maximumStatusesPerCombatant: 8,
  maximumModifiersPerCombatant: 8,
  maximumEffectsPerAction: 16,
  maximumEffectDepth: 4,
  maximumReactionDepth: 2,
  maximumTriggeredEffects: 32,
};

const statuses: readonly RichCombatStatusDefinition[] = [
  {
    key: 'status.test.armor_break',
    displayName: 'Armor Break',
    classification: 'harmful',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: -100,
    speedDelta: 0,
    periodicEffects: [],
    contactReactions: [],
  },
  {
    key: 'status.test.bleeding',
    displayName: 'Bleeding',
    classification: 'harmful',
    durationRounds: 2,
    maximumStacks: 3,
    stackingMode: 'stack',
    attackDelta: 0,
    defenceDelta: 0,
    speedDelta: 0,
    periodicEffects: [{ kind: 'damage', amount: 80, chanceBasisPoints: 10000 }],
    contactReactions: [],
  },
  {
    key: 'status.test.regeneration',
    displayName: 'Regeneration',
    classification: 'beneficial',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: 0,
    speedDelta: 0,
    periodicEffects: [{ kind: 'restore_health', amount: 60, chanceBasisPoints: 10000 }],
    contactReactions: [],
  },
  {
    key: 'status.test.thorns',
    displayName: 'Thorns',
    classification: 'beneficial',
    durationRounds: 3,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: 0,
    speedDelta: 0,
    periodicEffects: [],
    contactReactions: [
      {
        chanceBasisPoints: 10000,
        effects: [{ kind: 'deal_damage', target: 'opponent', power: 200, contact: true }],
      },
    ],
  },
];

function combatant(
  combatantId: string,
  overrides: Partial<RichCombatantState> = {},
): RichCombatantState {
  return {
    combatantId,
    maximumHealth: 1000,
    health: 1000,
    energy: 500,
    barrier: 0,
    attack: 500,
    defence: 100,
    speed: 200,
    statuses: [],
    modifiers: [],
    ...overrides,
  };
}

function battleCombatant(
  side: 'player' | 'opponent',
  techniqueKeys: readonly string[],
  overrides: Partial<RichBattleCombatantState> = {},
): RichBattleCombatantState {
  return {
    ...combatant(`${side}:combatant`),
    side,
    techniqueKeys,
    strategyTechniqueKeys: techniqueKeys,
    ...overrides,
  };
}

describe('rich combat effect interpreter', () => {
  it('produces identical per-effect rolls and events for the same seed', () => {
    const technique: RichCombatTechniqueDefinition = {
      key: 'technique.test.quick_claw',
      displayName: 'Quick Claw',
      energyCost: 120,
      cooldownRounds: 0,
      priority: 60,
      accuracyBasisPoints: 10000,
      effects: [
        { kind: 'deal_damage', target: 'opponent', power: 330, contact: true },
        {
          kind: 'apply_status',
          target: 'opponent',
          statusKey: 'status.test.bleeding',
          chanceBasisPoints: 2000,
        },
      ],
    };
    const input = {
      seed: 12345,
      round: 1,
      rules,
      technique,
      statuses,
      actor: combatant('actor'),
      opponent: combatant('target'),
    } as const;

    const first = resolveRichTechnique(input);
    const second = resolveRichTechnique(input);

    expect(first).toEqual(second);
    expect(first.randomRollsConsumed).toBe(2);
    expect(first.events.filter((event) => event.kind === 'effect_roll')).toHaveLength(1);
    expect(first.events[0]).toMatchObject({
      kind: 'technique_used',
      techniqueKey: 'technique.test.quick_claw',
      hit: true,
    });
  });

  it('applies bounded damage-over-time and regeneration before deterministic expiry', () => {
    const result = resolveRichRoundEnd({
      seed: 7,
      round: 4,
      rules,
      statuses,
      combatants: [
        combatant('alpha', {
          health: 500,
          barrier: 50,
          statuses: [
            { statusKey: 'status.test.bleeding', remainingRounds: 1, stacks: 2 },
            { statusKey: 'status.test.regeneration', remainingRounds: 2, stacks: 1 },
          ],
        }),
        combatant('beta'),
      ],
    });

    expect(result.combatants[0]).toMatchObject({
      health: 450,
      barrier: 0,
      statuses: [{ statusKey: 'status.test.regeneration', remainingRounds: 1, stacks: 1 }],
    });
    expect(result.randomRollsConsumed).toBe(2);
    expect(result.events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'damage_applied',
          source: { kind: 'periodic', sourceKey: 'status.test.bleeding' },
          barrierAbsorbed: 50,
          healthAfter: 390,
        }),
        expect.objectContaining({
          kind: 'health_changed',
          source: { kind: 'periodic', sourceKey: 'status.test.regeneration' },
          after: 450,
        }),
        expect.objectContaining({
          kind: 'status_changed',
          statusKey: 'status.test.bleeding',
          change: 'expired',
        }),
      ]),
    );
  });

  it('cleanses harmful statuses in stable-key order and preserves beneficial effects', () => {
    const technique: RichCombatTechniqueDefinition = {
      key: 'technique.test.cleanse',
      displayName: 'Cleanse',
      energyCost: 0,
      cooldownRounds: 0,
      priority: 0,
      accuracyBasisPoints: 10000,
      effects: [
        {
          kind: 'remove_status',
          target: 'self',
          classification: 'harmful',
          maximumStatuses: 1,
        },
      ],
    };
    const result = resolveRichTechnique({
      seed: 1,
      round: 2,
      rules,
      technique,
      statuses,
      actor: combatant('actor', {
        statuses: [
          { statusKey: 'status.test.bleeding', remainingRounds: 2, stacks: 1 },
          { statusKey: 'status.test.regeneration', remainingRounds: 2, stacks: 1 },
          { statusKey: 'status.test.armor_break', remainingRounds: 2, stacks: 1 },
        ],
      }),
      opponent: combatant('target'),
    });

    expect(result.combatants[0].statuses.map((status) => status.statusKey)).toEqual([
      'status.test.bleeding',
      'status.test.regeneration',
    ]);
    expect(result.events).toContainEqual(
      expect.objectContaining({
        kind: 'status_changed',
        statusKey: 'status.test.armor_break',
        change: 'removed',
      }),
    );
  });

  it('resolves conditional healing and temporary generic stat modifiers', () => {
    const technique: RichCombatTechniqueDefinition = {
      key: 'technique.test.recovery_shell',
      displayName: 'Recovery Shell',
      energyCost: 0,
      cooldownRounds: 0,
      priority: 0,
      accuracyBasisPoints: 10000,
      effects: [
        {
          kind: 'conditional',
          condition: { kind: 'health_below', target: 'self', thresholdBasisPoints: 5000 },
          effects: [{ kind: 'restore_health', target: 'self', amount: 250 }],
        },
        {
          kind: 'modify_stat',
          target: 'self',
          modifierKey: 'modifier.test.shell_defence',
          classification: 'beneficial',
          statKey: 'defence',
          amount: 120,
          durationRounds: 1,
          maximumStacks: 1,
        },
      ],
    };
    const action = resolveRichTechnique({
      seed: 10,
      round: 1,
      rules,
      technique,
      statuses,
      actor: combatant('actor', { health: 400 }),
      opponent: combatant('target'),
    });

    expect(action.combatants[0]).toMatchObject({
      health: 650,
      modifiers: [
        {
          modifierKey: 'modifier.test.shell_defence',
          statKey: 'defence',
          amount: 120,
          remainingRounds: 1,
        },
      ],
    });
    expect(action.events).toContainEqual(
      expect.objectContaining({ kind: 'conditional_checked', matched: true }),
    );

    const roundEnd = resolveRichRoundEnd({
      seed: 11,
      round: 1,
      rules,
      statuses,
      combatants: [action.combatants[0], action.combatants[1]],
    });
    expect(roundEnd.combatants[0].modifiers).toEqual([]);
    expect(roundEnd.events).toContainEqual(
      expect.objectContaining({
        kind: 'modifier_changed',
        modifierKey: 'modifier.test.shell_defence',
        change: 'expired',
      }),
    );
  });

  it('bounds recursive contact reactions at the configured depth', () => {
    const technique: RichCombatTechniqueDefinition = {
      key: 'technique.test.contact',
      displayName: 'Contact',
      energyCost: 0,
      cooldownRounds: 0,
      priority: 0,
      accuracyBasisPoints: 10000,
      effects: [{ kind: 'deal_damage', target: 'opponent', power: 300, contact: true }],
    };
    const thorns = [{ statusKey: 'status.test.thorns', remainingRounds: 3, stacks: 1 }] as const;
    const result = resolveRichTechnique({
      seed: 77,
      round: 3,
      rules,
      technique,
      statuses,
      actor: combatant('actor', { statuses: thorns }),
      opponent: combatant('target', { statuses: thorns }),
    });

    expect(result.events.filter((event) => event.kind === 'reaction_triggered')).toHaveLength(2);
    expect(result.events.filter((event) => event.kind === 'reaction_suppressed')).toHaveLength(1);
    expect(result.randomRollsConsumed).toBe(3);
    expect(result.events.length).toBeLessThan(rules.maximumTriggeredEffects + 10);
  });

  it('rejects conditional trees beyond the configured effect depth', () => {
    const nested: RichCombatTechniqueDefinition = {
      key: 'technique.test.too_deep',
      displayName: 'Too Deep',
      energyCost: 0,
      cooldownRounds: 0,
      priority: 0,
      accuracyBasisPoints: 10000,
      effects: [
        {
          kind: 'conditional',
          condition: { kind: 'always' },
          effects: [
            {
              kind: 'conditional',
              condition: { kind: 'always' },
              effects: [
                {
                  kind: 'conditional',
                  condition: { kind: 'always' },
                  effects: [
                    {
                      kind: 'conditional',
                      condition: { kind: 'always' },
                      effects: [{ kind: 'restore_health', target: 'self', amount: 1 }],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    };

    expect(() =>
      resolveRichTechnique({
        seed: 1,
        round: 1,
        rules: { ...rules, maximumEffectDepth: 3 },
        technique: nested,
        statuses,
        actor: combatant('actor'),
        opponent: combatant('target'),
      }),
    ).toThrowError(DomainInvariantError);
  });

  it('resolves a complete battle reproducibly and can finish through periodic damage', () => {
    const battleStatuses: readonly RichCombatStatusDefinition[] = [
      {
        key: 'status.test.battle_bleeding',
        displayName: 'Battle Bleeding',
        classification: 'harmful',
        durationRounds: 3,
        maximumStacks: 2,
        stackingMode: 'stack',
        attackDelta: 0,
        defenceDelta: 0,
        speedDelta: 0,
        periodicEffects: [{ kind: 'damage', amount: 90, chanceBasisPoints: 10000 }],
        contactReactions: [],
      },
    ];
    const techniques: readonly RichCombatTechniqueDefinition[] = [
      {
        key: 'technique.test.bleed_strike',
        displayName: 'Bleed Strike',
        energyCost: 120,
        cooldownRounds: 1,
        priority: 50,
        accuracyBasisPoints: 10000,
        effects: [
          { kind: 'deal_damage', target: 'opponent', power: 360, contact: true },
          {
            kind: 'apply_status',
            target: 'opponent',
            statusKey: 'status.test.battle_bleeding',
            chanceBasisPoints: 10000,
          },
        ],
      },
      {
        key: 'technique.test.battle_guard',
        displayName: 'Battle Guard',
        energyCost: 100,
        cooldownRounds: 1,
        priority: 20,
        accuracyBasisPoints: 10000,
        effects: [{ kind: 'add_barrier', target: 'self', amount: 80 }],
      },
    ];
    const input = {
      battleId: 'battle.rich.dot-finish',
      seed: 20260726,
      rulesetVersion: 'combat-rich-effects-1',
      maximumRounds: 6,
      energyPerRound: 100,
      rules,
      techniques,
      statuses: battleStatuses,
      player: battleCombatant('player', ['technique.test.bleed_strike'], {
        energy: 200,
        attack: 520,
      }),
      opponent: battleCombatant('opponent', ['technique.test.battle_guard'], {
        maximumHealth: 520,
        health: 520,
        energy: 200,
        defence: 150,
      }),
    } as const;

    const first = resolveRichDeterministicBattle(input);
    const replay = resolveRichDeterministicBattle(input);

    expect(first).toEqual(replay);
    expect(first.events[0]).toMatchObject({
      kind: 'battle_started',
      battleId: 'battle.rich.dot-finish',
    });
    expect(first.events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'damage_applied',
          source: { kind: 'periodic', sourceKey: 'status.test.battle_bleeding' },
        }),
        expect.objectContaining({ kind: 'battle_finished', reason: 'combatant_defeated' }),
      ]),
    );
    expect(first.winnerSide).toBe('player');
    expect(first.roundsCompleted).toBeLessThanOrEqual(6);
  });

  it('records a deterministic wait when no strategy technique is affordable or off cooldown', () => {
    const expensive: RichCombatTechniqueDefinition = {
      key: 'technique.test.expensive',
      displayName: 'Expensive',
      energyCost: 500,
      cooldownRounds: 2,
      priority: 10,
      accuracyBasisPoints: 10000,
      effects: [{ kind: 'deal_damage', target: 'opponent', power: 100, contact: false }],
    };
    const result = resolveRichDeterministicBattle({
      battleId: 'battle.rich.wait',
      seed: 1,
      rulesetVersion: 'combat-rich-effects-1',
      maximumRounds: 2,
      energyPerRound: 0,
      rules,
      techniques: [expensive],
      statuses: [],
      player: battleCombatant('player', [expensive.key], { energy: 100 }),
      opponent: battleCombatant('opponent', [expensive.key], { energy: 100 }),
    });

    expect(result.reason).toBe('maximum_rounds');
    expect(result.events.filter((event) => event.kind === 'combatant_waited')).toHaveLength(4);
    expect(result.randomRollsConsumed).toBe(0);
  });
});
