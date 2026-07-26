import { describe, expect, it } from 'vitest';

import {
  resolveDeterministicBattle,
  validateCombatLoadout,
  type CombatRulesetDefinition,
  type CombatStatusDefinition,
  type CombatTechniqueDefinition,
  type CombatantSnapshot,
} from './index.js';

const ruleset: CombatRulesetDefinition = {
  rulesetVersion: 'combat-foundation-1',
  statScale: 1000,
  accuracyScale: 10000,
  maximumEnergy: 1000,
  initialEnergy: 500,
  energyPerRound: 150,
  maximumBarrier: 1000,
  maximumRounds: 12,
  maximumEffectsPerTechnique: 4,
  maximumStatusesPerCombatant: 4,
};

const statuses: readonly CombatStatusDefinition[] = [
  {
    key: 'status.test.exposed',
    displayName: 'Exposed',
    classification: 'harmful',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: -100,
    speedDelta: 0,
  },
];

const techniques: readonly CombatTechniqueDefinition[] = [
  {
    key: 'technique.test.strike',
    displayName: 'Strike',
    category: 'attack',
    energyCost: 200,
    cooldownRounds: 0,
    priority: 10,
    accuracyBasisPoints: 10000,
    effects: [{ kind: 'deal_damage', target: 'opponent', power: 700 }],
  },
  {
    key: 'technique.test.guard',
    displayName: 'Guard',
    category: 'defence',
    energyCost: 150,
    cooldownRounds: 1,
    priority: 20,
    accuracyBasisPoints: 10000,
    effects: [{ kind: 'add_barrier', target: 'self', amount: 250 }],
  },
  {
    key: 'technique.test.drain',
    displayName: 'Drain',
    category: 'control',
    energyCost: 100,
    cooldownRounds: 0,
    priority: 5,
    accuracyBasisPoints: 10000,
    effects: [{ kind: 'modify_energy', target: 'opponent', amount: -100 }],
  },
  {
    key: 'technique.test.expose',
    displayName: 'Expose',
    category: 'control',
    energyCost: 0,
    cooldownRounds: 1,
    priority: 30,
    accuracyBasisPoints: 10000,
    effects: [{ kind: 'apply_status', target: 'opponent', statusKey: 'status.test.exposed' }],
  },
  {
    key: 'technique.test.fracture',
    displayName: 'Fracture',
    category: 'control',
    energyCost: 0,
    cooldownRounds: 0,
    priority: 40,
    accuracyBasisPoints: 10000,
    effects: [
      { kind: 'deal_damage', target: 'opponent', power: 350 },
      { kind: 'apply_status', target: 'opponent', statusKey: 'status.test.exposed' },
    ],
  },
  {
    key: 'technique.test.sanctuary',
    displayName: 'Sanctuary',
    category: 'support',
    energyCost: 0,
    cooldownRounds: 0,
    priority: 50,
    accuracyBasisPoints: 10000,
    effects: [
      { kind: 'restore_health', target: 'self', amount: 300 },
      {
        kind: 'cleanse_to_barrier',
        target: 'self',
        classification: 'harmful',
        maximumStatuses: 1,
        barrierPerStatus: 240,
      },
    ],
  },
];

function combatant(
  side: 'player' | 'opponent',
  overrides: Partial<CombatantSnapshot> = {},
): CombatantSnapshot {
  return {
    combatantId: `${side}-1`,
    side,
    speciesKey: `species.${side}`,
    displayName: side,
    maximumHealth: 1200,
    attack: 900,
    defence: 100,
    speed: side === 'player' ? 200 : 100,
    techniqueKeys: ['technique.test.strike'],
    strategyTechniqueKeys: ['technique.test.strike'],
    ...overrides,
  };
}

describe('deterministic battle engine', () => {
  it('validates a complete ordered combat loadout', () => {
    expect(
      validateCombatLoadout({
        equippedTechniqueKeys: ['technique.test.guard', 'technique.test.strike'],
        strategyTechniqueKeys: ['technique.test.strike', 'technique.test.guard'],
        knownTechniqueKeys: new Set(['technique.test.guard', 'technique.test.strike']),
        eligibleTechniqueKeys: new Set(['technique.test.guard', 'technique.test.strike']),
        maximumSlots: 4,
      }),
    ).toEqual({
      equippedTechniqueKeys: ['technique.test.guard', 'technique.test.strike'],
      strategyTechniqueKeys: ['technique.test.strike', 'technique.test.guard'],
    });
  });

  it('rejects duplicate, unknown, and incomplete loadout strategies', () => {
    const base = {
      knownTechniqueKeys: new Set(['technique.test.guard', 'technique.test.strike']),
      eligibleTechniqueKeys: new Set(['technique.test.guard', 'technique.test.strike']),
      maximumSlots: 4,
    } as const;
    expect(() =>
      validateCombatLoadout({
        ...base,
        equippedTechniqueKeys: ['technique.test.guard', 'technique.test.guard'],
        strategyTechniqueKeys: ['technique.test.guard', 'technique.test.guard'],
      }),
    ).toThrowError(/must be unique/);
    expect(() =>
      validateCombatLoadout({
        ...base,
        equippedTechniqueKeys: ['technique.test.drain'],
        strategyTechniqueKeys: ['technique.test.drain'],
      }),
    ).toThrowError(/has not learned/);
    expect(() =>
      validateCombatLoadout({
        ...base,
        equippedTechniqueKeys: ['technique.test.guard', 'technique.test.strike'],
        strategyTechniqueKeys: ['technique.test.guard'],
      }),
    ).toThrowError(/every equipped technique exactly once/);
  });

  it('replays the same snapshot and seed byte-for-byte', () => {
    const input = {
      battleId: 'battle.test.replay',
      seed: 42,
      ruleset,
      techniques,
      statuses,
      player: combatant('player'),
      opponent: combatant('opponent'),
    } as const;

    const first = resolveDeterministicBattle(input);
    const second = resolveDeterministicBattle(input);

    expect(first).toEqual(second);
    expect(first.winnerSide).toBe('player');
    expect(first.reason).toBe('combatant_defeated');
    expect(Object.isFrozen(first.events)).toBe(true);
  });

  it('uses speed and then stable combatant ID for initiative', () => {
    const result = resolveDeterministicBattle({
      battleId: 'battle.test.initiative',
      seed: 1,
      ruleset,
      techniques,
      statuses,
      player: combatant('player', { combatantId: 'z-player', speed: 100 }),
      opponent: combatant('opponent', { combatantId: 'a-opponent', speed: 100 }),
    });

    expect(result.events.find((event) => event.kind === 'round_started')).toMatchObject({
      firstActorId: 'a-opponent',
    });
  });

  it('applies barriers before health damage and respects cooldowns', () => {
    const result = resolveDeterministicBattle({
      battleId: 'battle.test.barrier',
      seed: 7,
      ruleset: { ...ruleset, maximumRounds: 4 },
      techniques,
      statuses,
      player: combatant('player', {
        techniqueKeys: ['technique.test.guard', 'technique.test.strike'],
        strategyTechniqueKeys: ['technique.test.guard', 'technique.test.strike'],
      }),
      opponent: combatant('opponent'),
    });

    expect(result.events.filter((event) => event.kind === 'barrier_changed')).toHaveLength(2);
    expect(
      result.events.some((event) => event.kind === 'damage_applied' && event.barrierAbsorbed > 0),
    ).toBe(true);
  });

  it('ends in a deterministic draw at the round limit', () => {
    const harmless: CombatTechniqueDefinition = {
      key: 'technique.test.waiting_field',
      displayName: 'Waiting Field',
      category: 'support',
      energyCost: 0,
      cooldownRounds: 0,
      priority: 1,
      accuracyBasisPoints: 10000,
      effects: [{ kind: 'modify_energy', target: 'self', amount: 1 }],
    };
    const result = resolveDeterministicBattle({
      battleId: 'battle.test.draw',
      seed: 9,
      ruleset: { ...ruleset, maximumRounds: 2 },
      techniques: [harmless],
      statuses: [],
      player: combatant('player', {
        techniqueKeys: [harmless.key],
        strategyTechniqueKeys: [harmless.key],
      }),
      opponent: combatant('opponent', {
        techniqueKeys: [harmless.key],
        strategyTechniqueKeys: [harmless.key],
      }),
    });

    expect(result).toMatchObject({
      winnerSide: null,
      reason: 'maximum_rounds',
      roundsCompleted: 2,
    });
  });

  it('rejects strategies that reference unequipped techniques', () => {
    expect(() =>
      resolveDeterministicBattle({
        battleId: 'battle.test.invalid',
        seed: 1,
        ruleset,
        techniques,
        statuses,
        player: combatant('player', {
          strategyTechniqueKeys: ['technique.test.guard'],
        }),
        opponent: combatant('opponent'),
      }),
    ).toThrowError(/strategy references unequipped technique/);
  });

  it('applies, uses, and expires a bounded status deterministically', () => {
    const harmless: CombatTechniqueDefinition = {
      key: 'technique.test.idle',
      displayName: 'Idle',
      category: 'support',
      energyCost: 0,
      cooldownRounds: 0,
      priority: 1,
      accuracyBasisPoints: 10000,
      effects: [{ kind: 'modify_energy', target: 'self', amount: 1 }],
    };
    const result = resolveDeterministicBattle({
      battleId: 'battle.test.status',
      seed: 11,
      ruleset: { ...ruleset, maximumRounds: 2 },
      techniques: [...techniques, harmless],
      statuses,
      player: combatant('player', {
        techniqueKeys: ['technique.test.expose', 'technique.test.strike'],
        strategyTechniqueKeys: ['technique.test.expose', 'technique.test.strike'],
      }),
      opponent: combatant('opponent', {
        maximumHealth: 5000,
        techniqueKeys: [harmless.key],
        strategyTechniqueKeys: [harmless.key],
      }),
    });

    expect(result.events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'status_changed',
          statusKey: 'status.test.exposed',
          change: 'applied',
        }),
        expect.objectContaining({
          kind: 'status_changed',
          statusKey: 'status.test.exposed',
          change: 'expired',
        }),
      ]),
    );
    const followUp = result.events.find(
      (event) =>
        event.kind === 'damage_applied' &&
        event.sourceCombatantId === 'player-1' &&
        event.round === 2,
    );
    expect(followUp).toMatchObject({ rawDamage: 630, mitigatedDamage: 630 });
  });

  it('restores health and converts a harmful status into bounded barrier', () => {
    const result = resolveDeterministicBattle({
      battleId: 'battle.test.sanctuary',
      seed: 13,
      ruleset: { ...ruleset, maximumRounds: 1 },
      techniques,
      statuses,
      player: combatant('player', {
        speed: 100,
        maximumHealth: 1600,
        techniqueKeys: ['technique.test.sanctuary'],
        strategyTechniqueKeys: ['technique.test.sanctuary'],
      }),
      opponent: combatant('opponent', {
        speed: 300,
        techniqueKeys: ['technique.test.fracture'],
        strategyTechniqueKeys: ['technique.test.fracture'],
      }),
    });

    expect(result.events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'health_changed',
          combatantId: 'player-1',
          before: 1385,
          after: 1600,
        }),
        expect.objectContaining({
          kind: 'status_changed',
          combatantId: 'player-1',
          statusKey: 'status.test.exposed',
          change: 'removed',
        }),
        expect.objectContaining({
          kind: 'barrier_changed',
          combatantId: 'player-1',
          before: 0,
          after: 240,
        }),
      ]),
    );
    expect(result.combatants.find((combatant) => combatant.side === 'player')).toMatchObject({
      health: 1600,
      barrier: 240,
      statuses: [],
    });
  });
});
