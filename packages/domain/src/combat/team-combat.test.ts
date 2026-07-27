import { describe, expect, it } from 'vitest';

import {
  resolveDeterministicTeamBattle,
  resolveTeamTargets,
  type TeamCombatRules,
  type TeamCombatantInput,
  type TeamStatusDefinition,
  type TeamTechniqueDefinition,
} from './team-combat.js';

const rules: TeamCombatRules = {
  statScale: 1000,
  accuracyScale: 10000,
  maximumEnergy: 1000,
  maximumBarrier: 1000,
  maximumRounds: 4,
  energyPerRound: 100,
  maximumPlayerCombatantsPerTeam: 4,
  maximumComputerCombatantsPerTeam: 16,
  maximumTotalCombatants: 20,
};

const pveTeams = [
  { side: 'alpha', controller: 'player', ownerId: 'player:alpha' },
  { side: 'beta', controller: 'computer', ownerId: 'encounter:training' },
] as const;

const pvpTeams = [
  { side: 'alpha', controller: 'player', ownerId: 'player:alpha' },
  { side: 'beta', controller: 'player', ownerId: 'player:beta' },
] as const;

const statuses: readonly TeamStatusDefinition[] = [
  {
    key: 'status.test.staggered',
    displayName: 'Staggered',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: 0,
    speedDelta: -120,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 0,
    periodicHealing: 0,
  },
  {
    key: 'status.test.rally',
    displayName: 'Rally',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 100,
    defenceDelta: 0,
    speedDelta: 0,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 0,
    periodicHealing: 0,
  },
  {
    key: 'status.test.burning',
    displayName: 'Burning',
    durationRounds: 2,
    maximumStacks: 2,
    stackingMode: 'stack',
    attackDelta: 0,
    defenceDelta: 0,
    speedDelta: 0,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 60,
    periodicHealing: 0,
  },
];

const tailSweep: TeamTechniqueDefinition = {
  key: 'technique.test.tail_sweep',
  displayName: 'Tail Sweep',
  energyCost: 200,
  accuracyBasisPoints: 10000,
  cooldownRounds: 1,
  priority: 30,
  targetPattern: 'all_enemies',
  effects: [
    { kind: 'deal_damage', targetPattern: 'all_enemies', power: 300 },
    {
      kind: 'apply_status',
      targetPattern: 'all_enemies',
      statusKey: 'status.test.staggered',
      chanceBasisPoints: 10000,
    },
  ],
};

const rally: TeamTechniqueDefinition = {
  key: 'technique.test.rally',
  displayName: 'Rally',
  energyCost: 150,
  accuracyBasisPoints: 10000,
  cooldownRounds: 1,
  priority: 70,
  targetPattern: 'all_allies',
  effects: [
    {
      kind: 'apply_status',
      targetPattern: 'all_allies',
      statusKey: 'status.test.rally',
      chanceBasisPoints: 10000,
    },
  ],
};

const expensiveWait: TeamTechniqueDefinition = {
  key: 'technique.test.expensive_wait',
  displayName: 'Expensive Wait',
  energyCost: 1000,
  accuracyBasisPoints: 10000,
  cooldownRounds: 0,
  priority: 0,
  targetPattern: 'single_enemy',
  effects: [{ kind: 'deal_damage', targetPattern: 'single_enemy', power: 1 }],
};

function combatant(
  combatantId: string,
  side: 'alpha' | 'beta',
  technique: TeamTechniqueDefinition,
  overrides: Partial<TeamCombatantInput> = {},
): TeamCombatantInput {
  return {
    combatantId,
    side,
    displayName: combatantId,
    maximumHealth: 1000,
    health: 1000,
    energy: 500,
    barrier: 0,
    attack: 500,
    defence: 100,
    speed: 200,
    statuses: [],
    techniqueKeys: [technique.key],
    strategy: [{ techniqueKey: technique.key, targetPreference: 'lowest_health' }],
    ...overrides,
  };
}

describe('generic deterministic team combat', () => {
  it('selects single targets by stable IDs and health rather than client array order', () => {
    const roster = [
      combatant('alpha:actor', 'alpha', tailSweep),
      combatant('alpha:ally', 'alpha', rally, { health: 400 }),
      combatant('beta:zeta', 'beta', expensiveWait, { health: 900 }),
      combatant('beta:alpha', 'beta', expensiveWait, { health: 900 }),
    ];

    expect(resolveTeamTargets('alpha:actor', 'single_enemy', 'lowest_id', roster)).toEqual([
      'beta:alpha',
    ]);
    expect(
      resolveTeamTargets('alpha:actor', 'single_enemy', 'lowest_id', [...roster].reverse()),
    ).toEqual(['beta:alpha']);
    expect(resolveTeamTargets('alpha:actor', 'single_ally', 'lowest_health', roster)).toEqual([
      'alpha:ally',
    ]);
  });

  it('emits one deterministic target and status outcome per living enemy for an area attack', () => {
    const input = {
      battleId: 'battle.team.area',
      seed: 20260726,
      rulesetVersion: 'combat-team-1',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [tailSweep, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:sweeper', 'alpha', tailSweep, { speed: 500 }),
        combatant('alpha:idle', 'alpha', expensiveWait, { energy: 0 }),
        combatant('beta:first', 'beta', expensiveWait, { energy: 0 }),
        combatant('beta:second', 'beta', expensiveWait, { energy: 0 }),
      ],
    } as const;

    const first = resolveDeterministicTeamBattle(input);
    const replay = resolveDeterministicTeamBattle(input);

    expect(first).toEqual(replay);
    expect(
      first.events.filter(
        (event) => event.kind === 'target_roll' && event.actorId === 'alpha:sweeper',
      ),
    ).toHaveLength(2);
    expect(
      first.events.filter(
        (event) => event.kind === 'damage_applied' && event.techniqueKey === tailSweep.key,
      ),
    ).toHaveLength(2);
    expect(
      first.events.filter(
        (event) => event.kind === 'status_roll' && event.statusKey === 'status.test.staggered',
      ),
    ).toHaveLength(2);
    expect(
      first.combatants
        .filter((entry) => entry.side === 'beta')
        .every((entry) =>
          entry.statuses.some((status) => status.statusKey === 'status.test.staggered'),
        ),
    ).toBe(true);
  });

  it('applies an all-allies support effect once to every living ally in stable order', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.rally',
      seed: 42,
      rulesetVersion: 'combat-team-1',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [rally, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:leader', 'alpha', rally, { speed: 500 }),
        combatant('alpha:wing', 'alpha', expensiveWait, { energy: 0 }),
        combatant('beta:first', 'beta', expensiveWait, { energy: 0 }),
        combatant('beta:second', 'beta', expensiveWait, { energy: 0 }),
      ],
    });

    const use = result.events.find(
      (event) => event.kind === 'technique_used' && event.actorId === 'alpha:leader',
    );
    expect(use).toMatchObject({
      kind: 'technique_used',
      targetIds: ['alpha:leader', 'alpha:wing'],
    });
    expect(
      result.events.filter(
        (event) => event.kind === 'status_changed' && event.statusKey === 'status.test.rally',
      ),
    ).toHaveLength(2);
  });

  it('lets surviving combatants act after an ally is defeated and wins only after the whole team falls', () => {
    const finisher: TeamTechniqueDefinition = {
      key: 'technique.test.finisher',
      displayName: 'Finisher',
      energyCost: 0,
      accuracyBasisPoints: 10000,
      cooldownRounds: 0,
      priority: 100,
      targetPattern: 'single_enemy',
      effects: [{ kind: 'deal_damage', targetPattern: 'single_enemy', power: 1000 }],
    };
    const counter: TeamTechniqueDefinition = {
      key: 'technique.test.counter',
      displayName: 'Counter',
      energyCost: 0,
      accuracyBasisPoints: 10000,
      cooldownRounds: 0,
      priority: 10,
      targetPattern: 'single_enemy',
      effects: [{ kind: 'deal_damage', targetPattern: 'single_enemy', power: 200 }],
    };
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.full-defeat',
      seed: 9,
      rulesetVersion: 'combat-team-1',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 3, energyPerRound: 0 },
      techniques: [finisher, counter, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:finisher', 'alpha', finisher, { attack: 1000, speed: 500 }),
        combatant('alpha:idle', 'alpha', expensiveWait, { energy: 0 }),
        combatant('beta:first', 'beta', counter, {
          maximumHealth: 300,
          health: 300,
          speed: 100,
        }),
        combatant('beta:second', 'beta', counter, {
          maximumHealth: 1500,
          health: 1500,
          speed: 200,
        }),
      ],
    });

    const firstDefeatSequence = result.events.findIndex(
      (event) => event.kind === 'combatant_defeated' && event.combatantId === 'beta:first',
    );
    const survivorActionSequence = result.events.findIndex(
      (event) => event.kind === 'technique_used' && event.actorId === 'beta:second',
    );
    expect(firstDefeatSequence).toBeGreaterThan(-1);
    expect(survivorActionSequence).toBeGreaterThan(firstDefeatSequence);
    expect(result.winnerSide).toBe('alpha');
    expect(result.reason).toBe('team_defeated');
    expect(
      result.combatants
        .filter((combatant) => combatant.side === 'beta')
        .every((entry) => entry.defeated),
    ).toBe(true);
  });

  it('supports a deterministic four-versus-four player battle with four stable area targets', () => {
    const alpha = [
      combatant('alpha:01', 'alpha', tailSweep, { speed: 500 }),
      combatant('alpha:02', 'alpha', expensiveWait, { energy: 0 }),
      combatant('alpha:03', 'alpha', expensiveWait, { energy: 0 }),
      combatant('alpha:04', 'alpha', expensiveWait, { energy: 0 }),
    ];
    const beta = Array.from({ length: 4 }, (_, index) =>
      combatant(`beta:${String(index + 1).padStart(2, '0')}`, 'beta', expensiveWait, {
        energy: 0,
      }),
    );
    const input = {
      battleId: 'battle.team.pvp-four-versus-four',
      seed: 44,
      rulesetVersion: 'combat-team-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [tailSweep, expensiveWait],
      statuses,
      combatants: [...alpha, ...beta],
    } as const;

    const first = resolveDeterministicTeamBattle(input);
    const replay = resolveDeterministicTeamBattle({
      ...input,
      combatants: [...input.combatants].reverse(),
    });
    const started = first.events[0];

    expect(first.events).toEqual(replay.events);
    expect(started).toMatchObject({
      kind: 'battle_started',
      mode: 'pvp',
      alphaController: 'player',
      alphaOwnerId: 'player:alpha',
      betaController: 'player',
      betaOwnerId: 'player:beta',
    });
    expect(
      first.events.filter((event) => event.kind === 'target_roll' && event.actorId === 'alpha:01'),
    ).toHaveLength(4);
  });

  it('supports a bounded four-versus-twelve PvE encounter with one outcome per computer enemy', () => {
    const playerCombatants = [
      combatant('alpha:01', 'alpha', tailSweep, { speed: 500 }),
      combatant('alpha:02', 'alpha', expensiveWait, { energy: 0 }),
      combatant('alpha:03', 'alpha', expensiveWait, { energy: 0 }),
      combatant('alpha:04', 'alpha', expensiveWait, { energy: 0 }),
    ];
    const computerCombatants = Array.from({ length: 12 }, (_, index) =>
      combatant(`beta:${String(index + 1).padStart(2, '0')}`, 'beta', expensiveWait, {
        energy: 0,
      }),
    );
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.pve-four-versus-twelve',
      seed: 412,
      rulesetVersion: 'combat-team-1',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [tailSweep, expensiveWait],
      statuses,
      combatants: [...playerCombatants, ...computerCombatants],
    });

    expect(result.mode).toBe('pve');
    expect(result.combatants).toHaveLength(16);
    expect(
      result.events.filter((event) => event.kind === 'target_roll' && event.actorId === 'alpha:01'),
    ).toHaveLength(12);
    expect(
      result.events.filter(
        (event) => event.kind === 'damage_applied' && event.techniqueKey === tailSweep.key,
      ),
    ).toHaveLength(12);
  });

  it('rejects a fifth PvP combatant and a computer roster above the configured PvE cap', () => {
    const fivePlayerCombatants = Array.from({ length: 5 }, (_, index) =>
      combatant(`alpha:${index}`, 'alpha', expensiveWait, { energy: 0 }),
    );
    expect(() =>
      resolveDeterministicTeamBattle({
        battleId: 'battle.team.invalid-pvp-five',
        seed: 5,
        rulesetVersion: 'combat-team-1',
        mode: 'pvp',
        teams: pvpTeams,
        rules,
        techniques: [expensiveWait],
        statuses,
        combatants: [
          ...fivePlayerCombatants,
          combatant('beta:01', 'beta', expensiveWait, { energy: 0 }),
        ],
      }),
    ).toThrowError(/between 1 and 4 combatants/);

    const seventeenComputerCombatants = Array.from({ length: 17 }, (_, index) =>
      combatant(`beta:${index}`, 'beta', expensiveWait, { energy: 0 }),
    );
    expect(() =>
      resolveDeterministicTeamBattle({
        battleId: 'battle.team.invalid-pve-seventeen',
        seed: 17,
        rulesetVersion: 'combat-team-1',
        mode: 'pve',
        teams: pveTeams,
        rules,
        techniques: [expensiveWait],
        statuses,
        combatants: [
          combatant('alpha:01', 'alpha', expensiveWait, { energy: 0 }),
          ...seventeenComputerCombatants,
        ],
      }),
    ).toThrowError(/between 1 and 16 combatants/);
  });
});
