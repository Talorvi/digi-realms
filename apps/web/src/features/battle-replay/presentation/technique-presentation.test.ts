import { describe, expect, it } from 'vitest';

import {
  hasPublicTechniquePresentation,
  PUBLIC_TECHNIQUE_PRESENTATION_KEYS,
  resolveTechniquePresentation,
} from './technique-presentation';
import { visibleStatusPresentations } from './status-presentation';

describe('battle technique presentation catalog', () => {
  it('covers every client-public shared technique with an explicit presentation', () => {
    expect(PUBLIC_TECHNIQUE_PRESENTATION_KEYS).toHaveLength(34);
    expect(
      [
        'technique.shared.body.quick_claw',
        'technique.shared.ember.wildfire_front',
        'technique.shared.current.high_tide',
        'technique.shared.gale.stormfront',
        'technique.shared.stone.unstable_ground',
        'technique.shared.bloom.overgrowth',
        'technique.shared.venom.miasma_basin',
        'technique.shared.resonance.overload_chorus',
      ].every(hasPublicTechniquePresentation),
    ).toBe(true);
  });

  it('assigns distinct motion, barrier and camera profiles', () => {
    expect(resolveTechniquePresentation('technique.shared.body.quick_claw')).toMatchObject({
      school: 'body',
      motion: 'slash',
      trajectory: 'dash',
      impactStyle: 'physical',
      durationClass: 'quick',
      cameraCue: 'tracking_contact',
    });
    expect(resolveTechniquePresentation('technique.hidden.stone_form.stonehide')).toMatchObject({
      motion: 'barrier',
      barrierStyle: 'mineral',
      screenShake: 'none',
      cameraCue: 'actor_focus',
    });
    expect(resolveTechniquePresentation('technique.shared.ember.wildfire_front')).toMatchObject({
      motion: 'field',
      trajectory: 'ground',
      durationClass: 'field',
      cameraCue: 'area_overview',
    });
  });

  it('keeps unknown future techniques renderable through a deterministic fallback', () => {
    expect(resolveTechniquePresentation('technique.future.venom.crystal_cloud')).toMatchObject({
      school: 'venom',
      archetype: 'wave',
      motion: 'cloud',
    });
  });

  it('styles persisted private techniques without bundling their exact stable keys', () => {
    expect(resolveTechniquePresentation('technique.hidden.cinder_form.ember_relay')).toMatchObject({
      school: 'ember',
      archetype: 'contact',
      motion: 'charge',
      trajectory: 'dash',
    });
    expect(resolveTechniquePresentation('technique.hidden.deep_form.silt_guard')).toMatchObject({
      school: 'current',
      archetype: 'barrier',
      barrierStyle: 'current',
    });
  });
});

describe('persistent status presentation', () => {
  it('shows at most two highest-priority status effects on the creature', () => {
    expect(
      visibleStatusPresentations([
        { key: 'status.regeneration', remainingRounds: 3, stacks: 1 },
        { key: 'status.bleeding', remainingRounds: 2, stacks: 1 },
        { key: 'status.poisoned', remainingRounds: 4, stacks: 2 },
      ]),
    ).toEqual([
      expect.objectContaining({ key: 'status.poisoned', family: 'venom' }),
      expect.objectContaining({ key: 'status.bleeding', family: 'bleeding' }),
    ]);
  });
});
