import type { BattleReplayStatusState } from '../types';

export type BattleStatusVisualFamily =
  | 'burning'
  | 'bleeding'
  | 'venom'
  | 'rooted'
  | 'soaked'
  | 'exposed'
  | 'guarded'
  | 'focused'
  | 'resonance'
  | 'staggered';

export interface BattleStatusPresentation extends BattleReplayStatusState {
  readonly family: BattleStatusVisualFamily;
  readonly priority: number;
}

const exactFamilies: Readonly<Record<string, readonly [BattleStatusVisualFamily, number]>> =
  Object.freeze({
    'status.burning': ['burning', 100],
    'status.heat_scorch': ['burning', 98],
    'status.overheat': ['burning', 96],
    'status.bleeding': ['bleeding', 100],
    'status.poisoned': ['venom', 100],
    'status.corrosion': ['venom', 98],
    'status.rooted': ['rooted', 94],
    'status.undertow': ['rooted', 90],
    'status.pressure_lock': ['rooted', 90],
    'status.soaked': ['soaked', 82],
    'status.armor_break': ['exposed', 95],
    'status.exposed': ['exposed', 94],
    'status.accuracy_down': ['exposed', 84],
    'status.stonehide': ['guarded', 92],
    'status.pressure_guard': ['guarded', 92],
    'status.heat_guard': ['guarded', 92],
    'status.harmonic_guard': ['guarded', 92],
    'status.guardian_perimeter': ['guarded', 90],
    'status.interception_lattice': ['guarded', 90],
    'status.veiled_guard': ['guarded', 90],
    'status.control_guard': ['guarded', 88],
    'status.rallying_roar': ['focused', 82],
    'status.primal_challenge': ['focused', 82],
    'status.momentum_ready': ['focused', 80],
    'status.reclaimed_patch': ['focused', 78],
    'status.regeneration': ['focused', 78],
    'status.signal_drag': ['resonance', 90],
    'status.hushed_signal': ['resonance', 90],
    'status.disoriented': ['staggered', 88],
    'status.staggered': ['staggered', 90],
    'status.crosswind_slow': ['staggered', 84],
  });

function inferredFamily(statusKey: string): readonly [BattleStatusVisualFamily, number] {
  const normalized = statusKey.toLowerCase();
  if (/(burn|heat|overheat|furnace)/.test(normalized)) return ['burning', 75];
  if (/(bleed|wound)/.test(normalized)) return ['bleeding', 75];
  if (/(poison|venom|acid|toxic|corrosion|miasma)/.test(normalized)) return ['venom', 75];
  if (/(root|undertow|lock)/.test(normalized)) return ['rooted', 72];
  if (/(soak|water|current)/.test(normalized)) return ['soaked', 65];
  if (/(break|exposed|accuracy_down)/.test(normalized)) return ['exposed', 70];
  if (/(guard|stonehide|lattice|perimeter|barrier)/.test(normalized)) return ['guarded', 68];
  if (/(focus|ready|rally|challenge|recovery|regeneration)/.test(normalized)) {
    return ['focused', 62];
  }
  if (/(signal|harmonic|resonan|hushed|echo)/.test(normalized)) return ['resonance', 66];
  return ['staggered', 55];
}

export function statusPresentation(status: BattleReplayStatusState): BattleStatusPresentation {
  const [family, priority] = exactFamilies[status.key] ?? inferredFamily(status.key);
  return Object.freeze({ ...status, family, priority });
}

export function visibleStatusPresentations(
  statuses: readonly BattleReplayStatusState[],
  limit = 2,
): readonly BattleStatusPresentation[] {
  return Object.freeze(
    statuses
      .map(statusPresentation)
      .sort(
        (left, right) =>
          right.priority - left.priority ||
          right.stacks - left.stacks ||
          right.remainingRounds - left.remainingRounds ||
          left.key.localeCompare(right.key),
      )
      .slice(0, Math.max(0, limit)),
  );
}
