import { expect, test, type Page } from '@playwright/test';

import { waitForAutomaticEvolution } from './evolution-helpers';
import { establishTerrariumExposure } from './terrarium-helpers';
import { establishExtremeTrainingCondition, performTraining } from './training-helpers';

async function expectPartnerStateRevisionAtLeast(page: Page, minimum: number): Promise<void> {
  await expect
    .poll(async () => Number(await page.getByTestId('partner-state-revision').textContent()))
    .toBeGreaterThanOrEqual(minimum);
}

test('registers a private player and restores the same identity after reload', async ({
  browser,
  page,
}) => {
  test.setTimeout(120_000);
  const username = `player_${Date.now().toString(36)}`;

  await page.goto('/habitat');
  await expect(page).toHaveURL(/\/onboarding$/, { timeout: 20_000 });

  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('First Signal');
  await page.getByRole('button', { name: 'Create profile' }).click();

  await expect(page).toHaveURL(/\/starter$/, { timeout: 10_000 });
  await page.goto('/profile');
  await expect(page.getByTestId('profile-view')).toBeVisible();
  await page.getByTestId('profile-display-name').fill('Renamed Signal');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByText('Profile saved.', { exact: true })).toBeVisible();
  await expect(page.getByTestId('profile-link')).toHaveText('Renamed Signal');

  await page.goto('/__diagnostics/spacetime');
  await expect(page.getByTestId('diagnostic-state')).toHaveText('ready', { timeout: 20_000 });
  await expect(page.getByTestId('player-username')).toHaveText(username);
  await expect(page.getByTestId('egg-count')).toHaveText('0');

  const playerId = await page.getByTestId('player-id').textContent();
  const identity = await page.getByTestId('identity').textContent();
  expect(playerId).toMatch(/^[0-9a-f-]{36}$/);
  expect(identity).toBeTruthy();

  await page.reload();
  await expect(page.getByTestId('diagnostic-state')).toHaveText('ready', { timeout: 20_000 });
  await expect(page.getByTestId('player-id')).toHaveText(playerId ?? '');
  await expect(page.getByTestId('player-username')).toHaveText(username);
  await expect(page.getByTestId('profile-link')).toHaveText('Renamed Signal');

  await page.goto('/starter');
  await page.getByRole('button', { name: 'Choose Pulseglass Egg' }).click();
  await expect(page).toHaveURL(/\/habitat$/, { timeout: 10_000 });
  await expect(page.getByTestId('incubating-egg')).toBeVisible();
  const eggId = await page.getByTestId('egg-id').textContent();
  expect(eggId).toMatch(/^[0-9a-f-]{36}$/);

  await page.getByRole('button', { name: 'Answer the First Pulse' }).click();
  await expect(page.getByTestId('egg-acknowledgement')).toHaveText('Complete');
  await expect(page.getByRole('button', { name: 'Hatch Blinkseed' })).toBeVisible({
    timeout: 5_000,
  });
  await page.getByRole('button', { name: 'Hatch Blinkseed' }).click();
  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 10_000 });
  const petId = await page.getByTestId('pet-id').textContent();
  expect(petId).toMatch(/^[0-9a-f-]{36}$/);
  await expectPartnerStateRevisionAtLeast(page, 1);
  await expect(page.getByTestId('partner-display-name')).toHaveText('Blinkseed');
  await expect(page.getByTestId('partner-bond-summary')).toBeVisible();
  await expect(page.getByTestId('partner-bond-level')).toHaveText('Familiar');
  await expect(page.getByTestId('partner-bond-experience')).toHaveText('0 bond experience');
  await expect(page.getByTestId('partner-personality-summary')).toBeVisible();
  await expect(page.getByTestId('personality-state')).toHaveText('Signals forming');
  await expect(page.getByTestId('personality-primary')).toHaveText('No stable label yet');
  await expect(page.getByTestId('personality-event-count')).toHaveText('0');
  await expect(page.getByTestId('automatic-evolution-window')).toBeVisible();
  await expect(page.getByTestId('evolve-partner')).toHaveCount(0);
  await expect(page.getByTestId('vpet-form-status')).toBeVisible();
  await expect(page.getByTestId('condition-hearts')).toHaveAttribute(
    'aria-label',
    '4 of 4 condition hearts',
  );
  await expect(page.getByTestId('effort-hearts')).toHaveAttribute(
    'aria-label',
    '0 of 4 effort hearts',
  );
  await expect(page.getByTestId('care-mistake-count')).toContainText('0');
  await expect(page.getByTestId('partner-battle-record')).toBeVisible();
  await expect(page.getByTestId('current-form-battles')).toContainText('0 / 1');
  await expect(page.getByTestId('lifetime-battles')).toContainText('0 battles');
  await expect(page.getByTestId('partner-display-name')).toHaveText('Pollen', { timeout: 15_000 });
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
  await expectPartnerStateRevisionAtLeast(page, 2);
  await expect(page.getByTestId('partner-growth')).toBeHidden();
  await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(2);
  await expect(page.getByTestId('partner-bond-level')).toHaveText('Familiar');
  await expect(page.getByTestId('partner-bond-experience')).toHaveText('100 bond experience');
  await expect(page.getByTestId('partner-bond-next')).toContainText('100 / 250 toward Trusted');
  await expect(page.getByTestId('partner-bond-last-event')).toContainText('bond.memory.evolution');
  await expect(page.getByTestId('condition-hearts')).toHaveAttribute(
    'aria-label',
    '4 of 4 condition hearts',
  );
  await expect(page.getByTestId('effort-progress')).toContainText('0 trainings completed');
  await expect(page.getByTestId('care-call-card')).toBeVisible();
  await expect(page.locator('[data-testid^="care-call-care_call.pollen."]')).toHaveCount(2);
  await expect(page.getByTestId('care-call-status-care_call.pollen.first_reply')).toHaveText(
    'offered',
  );
  await expect
    .poll(() => page.getByTestId('care-call-status-care_call.pollen.followup_reply').textContent())
    .toMatch(/^(scheduled|offered)$/);
  await expect(page.getByTestId('cinderlyn-readiness')).toBeVisible();
  await expect(page.getByTestId('mirebit-readiness')).toBeVisible();
  await expect(page.getByTestId('cinderlyn-resonance-state')).toHaveText(
    /Signal forming|Signal responding/,
  );
  await expect(page.getByTestId('mirebit-resonance-state')).toHaveText(
    /Signal forming|Signal responding/,
  );
  await expect(page.getByTestId('cinderlyn-care-call-progress')).toContainText('0 / 2');
  await expect(page.getByTestId('cinderlyn-maturity')).toHaveText('Mature');
  let defaultEnvironmentApplied = false;
  if ((await page.getByTestId('random-event-card').count()) > 0) {
    await expect(page.getByTestId('random-event-title')).not.toHaveText('');
    const randomEventStatus = await page.getByTestId('random-event-status').textContent();
    if (randomEventStatus === 'offered') {
      const eventChoices = page.locator('[data-testid^="random-event-choice-"]');
      if ((await eventChoices.count()) > 0) {
        await eventChoices
          .first()
          .click({ timeout: 2_000 })
          .catch(() => undefined);
      }
      await expect(page.getByTestId('random-event-status')).toHaveText(/resolved|expired/, {
        timeout: 10_000,
      });
      await expect(page.getByTestId('random-event-selected-choice')).toBeVisible();
    } else {
      expect(randomEventStatus).toMatch(/resolved|expired/);
    }
    await expect(page.getByTestId('random-event-outcomes').locator('li')).toHaveCount(3);
    defaultEnvironmentApplied = await page
      .getByTestId('random-event-outcome-environment_exposure')
      .isVisible();
    await page.getByTestId('dismiss-random-event').click();
    await expect(page.getByTestId('random-event-card')).toBeHidden();
    await expect(page.getByTestId('recent-random-event-outcomes')).toBeVisible();
    await expect(page.getByTestId('recent-random-event-outcomes').locator('li')).toHaveCount(3);
  }
  await expect(page.getByTestId('care-evidence-summary')).toBeVisible();
  await expect(page.getByTestId('care-evidence-lifetime-count')).toHaveText('0');
  await expect(page.getByTestId('care-evidence-actions-this-form')).toHaveText('0');
  await expect(page.getByTestId('partner-environment-summary')).toBeVisible();
  await expect(page.getByTestId('environment-state')).toHaveText(
    defaultEnvironmentApplied ? 'Affinity emerging' : 'Environment unknown',
  );
  await expect(page.getByTestId('environment-primary')).toHaveText('No stable affinity yet');
  await expect(page.getByTestId('environment-event-count')).toHaveText(
    defaultEnvironmentApplied ? '1' : '0',
  );
  await expect(page.getByTestId('environment-revision')).toHaveText(
    defaultEnvironmentApplied ? '1' : '0',
  );

  await establishTerrariumExposure(page, 'environment.warm_lamp');
  await expectPartnerStateRevisionAtLeast(page, 3);
  await expect(page.getByTestId('environment-state')).toHaveText('Affinity emerging');
  await expect(page.getByTestId('environment-primary')).toHaveText('No stable affinity yet');
  await expect(page.getByTestId('environment-event-count')).toHaveText(
    defaultEnvironmentApplied ? '2' : '1',
  );
  await expect(page.getByTestId('environment-revision')).toHaveText(
    defaultEnvironmentApplied ? '2' : '1',
  );
  await expect(page.getByTestId('cinderlyn-care-call-progress')).toContainText('1 / 2');
  await expect(page.getByTestId('cinderlyn-resonance-state')).toHaveText('Signal responding');
  await expect(page.getByTestId('partner-bond-experience')).toHaveText('150 bond experience');
  await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
    'offered',
    { timeout: 5_000 },
  );
  await establishTerrariumExposure(page, 'environment.warm_lamp');
  await expectPartnerStateRevisionAtLeast(page, 4);
  await expect(page.getByTestId('environment-state')).toHaveText('Stable affinity');
  await expect(page.getByTestId('environment-primary')).toHaveText('Warm-attuned');
  await expect(page.getByTestId('environment-secondary')).toHaveText('Not stable yet');
  await expect(page.getByTestId('environment-event-count')).toHaveText(
    defaultEnvironmentApplied ? '3' : '2',
  );
  await expect(page.getByTestId('environment-revision')).toHaveText(
    defaultEnvironmentApplied ? '3' : '2',
  );
  await expect(page.getByTestId('environment-last-exposure')).toHaveText('Study a warm lamp');
  await expect(page.getByTestId('care-evidence-lifetime-count')).toHaveText('0');
  await expect(page.getByTestId('partner-bond-experience')).toHaveText('200 bond experience');
  await expect(page.getByTestId('partner-bond-last-event')).toContainText(
    'bond.care_call.timely_response',
  );
  await expect(page.getByTestId('cinderlyn-care-call-progress')).toContainText('2 / 2');
  await expect(page.getByTestId('cinderlyn-resonance-state')).toHaveText('Selected');

  await page.getByTestId('feed-food.balanced_meal').click();
  await expectPartnerStateRevisionAtLeast(page, 5);
  await expect(page.getByTestId('care-evidence-actions-this-form')).toHaveText('1');
  await expect(page.getByTestId('care-evidence-food')).toHaveText('1');
  await expect(page.getByTestId('care-evidence-last-action')).toHaveText('food.balanced_meal');
  await performTraining(page, 'training.pulse_focus');
  await expectPartnerStateRevisionAtLeast(page, 6);
  await expect(page.getByTestId('personality-state')).toHaveText('Emerging pattern');
  await expect(page.getByTestId('personality-primary')).toHaveText('No stable label yet');
  await expect(page.getByTestId('personality-event-count')).toHaveText('1');
  await expect(page.getByTestId('personality-last-impulse')).toHaveText('Focused repetition');
  await performTraining(page, 'training.pulse_focus');
  await expect(page.getByTestId('effort-hearts')).toHaveAttribute(
    'aria-label',
    '0 of 4 effort hearts',
  );
  await expect(page.getByTestId('effort-progress')).toContainText('2 trainings completed');
  await expectPartnerStateRevisionAtLeast(page, 7);
  await expect(page.getByTestId('personality-state')).toHaveText('Stable pattern');
  await expect
    .poll(async () =>
      [
        await page.getByTestId('personality-primary').textContent(),
        await page.getByTestId('personality-secondary').textContent(),
      ]
        .sort()
        .join('|'),
    )
    .toBe('Calm|Disciplined');
  await expect(page.getByTestId('personality-event-count')).toHaveText('2');
  await page.getByTestId('clean-partner').click();
  await expectPartnerStateRevisionAtLeast(page, 8);
  await expect(page.getByTestId('daily-routine-panel')).toBeVisible();
  await expect(page.getByTestId('care-evidence-lifetime-count')).toHaveText('4');
  await expect(page.getByTestId('care-evidence-actions-this-form')).toHaveText('4');
  await expect(page.getByTestId('partner-bond-experience')).toHaveText('200 bond experience');
  await expect(page.getByTestId('partner-bond-last-event')).toContainText(
    'bond.care_call.timely_response',
  );
  await expect(page.getByTestId('care-evidence-training')).toHaveText('2');
  await expect(page.getByTestId('care-evidence-cleaning')).toHaveText('1');
  await expect(page.getByTestId('care-evidence-sleep-routine')).toHaveText('0');
  await expect(page.getByTestId('care-evidence-action-variety')).toHaveText('3');

  await page.reload();
  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
  await expect(page.getByTestId('partner-display-name')).toHaveText('Pollen');
  await expect(page.getByTestId('recent-random-event-outcomes')).toBeVisible();
  await expect(page.getByTestId('recent-random-event-outcomes').locator('li')).toHaveCount(3);
  await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(2);
  await expect(page.getByTestId('care-evidence-lifetime-count')).toHaveText('4');
  await expect(page.getByTestId('care-evidence-actions-this-form')).toHaveText('4');
  await expect(page.getByTestId('personality-state')).toHaveText('Stable pattern');
  await expect(page.getByTestId('personality-primary')).toHaveText('Disciplined');
  await expect(page.getByTestId('personality-event-count')).toHaveText('2');
  await expect(page.getByTestId('cinderlyn-care-call-progress')).toContainText('2 / 2');
  await expect(page.getByTestId('cinderlyn-resonance-state')).toHaveText('Selected');
  await expect(page.getByTestId('environment-state')).toHaveText('Stable affinity');
  await expect(page.getByTestId('environment-primary')).toHaveText('Warm-attuned');
  await expect(page.getByTestId('environment-event-count')).toHaveText(
    defaultEnvironmentApplied ? '3' : '2',
  );
  await expect(page.getByTestId('environment-revision')).toHaveText(
    defaultEnvironmentApplied ? '3' : '2',
  );
  expect(
    Number(await page.getByTestId('partner-state-revision').textContent()),
  ).toBeGreaterThanOrEqual(8);

  await waitForAutomaticEvolution(page, 'Cinderlyn');
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
  await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(3);
  await expect(page.getByTestId('rookie-route-readiness')).toBeHidden();
  await expect(page.getByTestId('care-call-card')).toBeHidden();
  await expect(page.getByTestId('partner-bond-experience')).toHaveText('300 bond experience');
  await expect(page.getByTestId('partner-health-status')).toHaveText('healthy');

  const overclockSprint = page.getByTestId('train-training_program.extreme');
  await establishExtremeTrainingCondition(page);
  await expect(page.getByTestId('partner-health-status')).toHaveText('condition', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('health-symptoms')).toContainText('Pulse timing is uneven');
  await expect(page.getByTestId('health-care-call')).toBeVisible();
  await expect(overclockSprint).toBeDisabled();
  await page.goto('/partners');
  const conditionedPartnerCard = page.getByTestId(`partner-library-entry-${petId}`);
  await expect(
    conditionedPartnerCard.getByRole('button', { name: 'Move to library' }),
  ).toBeDisabled();
  await expect(page.getByTestId(`library-block-reason-${petId}`)).toContainText(
    'Treat the active health condition',
  );
  await page.goto('/habitat');
  await page.getByTestId('start-health-treatment').click();
  await expect(page.getByTestId('partner-health-status')).toHaveText('recovering', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('health-recovery-timer')).toBeVisible();
  await page.waitForTimeout(1_100);
  await page.reload();
  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('partner-display-name')).toHaveText('Cinderlyn');
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
  await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(3);
  await expect(page.getByTestId('partner-health-status')).toHaveText('healthy', {
    timeout: 20_000,
  });
  await expect(page.getByTestId('health-event-history').locator('li')).toHaveCount(3);
  await expect(page.getByTestId('partner-progression-card')).toContainText('Level 1');
  await expect(page.getByTestId('partner-progression-experience')).toHaveText('0 XP');

  await page.goto('/battle');
  await expect(page.getByTestId('combat-loadout')).toBeVisible();
  const cinderlynTechniqueAvailability = page.locator('[data-testid^="known-technique-"]');
  await expect
    .poll(() => cinderlynTechniqueAvailability.count(), { timeout: 10_000 })
    .toBeGreaterThanOrEqual(6);
  const cinderlynTechniqueCountBeforeUnlock = await cinderlynTechniqueAvailability.count();
  await expect(
    page.getByTestId('known-technique-technique.shared.ember.furnace_pounce'),
  ).toBeVisible();
  await expect(
    page.getByTestId('known-technique-technique.shared.body.crushing_bite'),
  ).toBeVisible();
  await expect(page.getByTestId('known-technique-technique.shared.body.quick_claw')).toBeVisible();
  await expect(
    page.getByTestId('known-technique-technique.shared.ember.cinder_spit'),
  ).toBeVisible();
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 0');
  await page.getByTestId('strategy-down-technique.cinderlyn.ember_relay').click();
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 1');
  await expect(page.getByTestId('combat-strategy-order').locator('li').first()).toContainText(
    'Ember Packet',
  );
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-battle-result')).toContainText('Practice complete', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('practice-battle-replay').locator('li')).not.toHaveCount(0);
  await expect(page.getByTestId('practice-progression-reward')).toContainText('+300 XP');
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 3');
  await expect(page.getByTestId('practice-technique-unlock')).toContainText('Relay Pounce');
  await expect(cinderlynTechniqueAvailability).toHaveCount(cinderlynTechniqueCountBeforeUnlock + 1);
  await page.getByTestId('toggle-technique-technique.cinderlyn.relay_pounce').click();
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 2');
  await expect(page.getByTestId('combat-loadout-slot-3')).toContainText('Relay Pounce');
  const cinderlynReplayCount = await page
    .getByTestId('practice-battle-replay')
    .locator('li')
    .count();
  await page.reload();
  await expect(page.getByTestId('practice-battle-result')).toContainText('Practice complete', {
    timeout: 20_000,
  });
  await expect(page.getByTestId('practice-battle-replay').locator('li')).toHaveCount(
    cinderlynReplayCount,
  );
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 2');
  await expect(page.getByTestId('combat-strategy-order').locator('li').first()).toContainText(
    'Ember Packet',
  );
  await expect(page.getByTestId('practice-progression-reward')).toContainText('+300 XP');
  await expect(page.getByTestId('practice-technique-unlock')).toContainText('Relay Pounce');
  await expect(page.getByTestId('combat-loadout-slot-3')).toContainText('Relay Pounce');

  await page.goto('/habitat');
  await expect(page.getByTestId('partner-progression-card')).toContainText('Level 3');
  await expect(page.getByTestId('partner-progression-experience')).toHaveText('300 XP');
  await expect(page.getByTestId('progression-event-history').locator('li')).toHaveCount(1);
  await expect(page.getByTestId('next-technique-unlock')).toBeHidden();
  await expect(page.getByTestId('current-form-battles')).toContainText('1 / 1');
  await expect(page.getByTestId('lifetime-battles')).toContainText('1 battles');
  await expect(page.getByTestId('battle-evolution-band')).toContainText('100% battle tier');
  await expect(page.getByTestId('automatic-evolution-window')).toBeVisible();
  await performTraining(page, 'training.guardian_intercept');
  await waitForAutomaticEvolution(page, 'Rampartusk');
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
  await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(4);
  await expect(page.getByTestId('champion-readiness')).toBeHidden();
  await expect(page.getByTestId('evolution-decision-history').locator('li')).toHaveCount(1);
  await expect(page.getByTestId('evolution-decision-history')).toContainText('Rampartusk');
  await expect(page.getByTestId('current-form-battles')).toContainText('0 / 1');
  await expect(page.getByTestId('lifetime-battles')).toContainText('1 battles');

  await page.goto('/battle');
  await expect
    .poll(() => page.locator('[data-testid^="known-technique-"]').count(), { timeout: 10_000 })
    .toBeGreaterThanOrEqual(11);
  await expect(page.getByTestId('known-technique-technique.shared.stone.stonehide')).toBeVisible();
  await expect(
    page.getByTestId('known-technique-technique.shared.stone.quarry_slam'),
  ).toBeVisible();
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 3');
  await expect(page.getByTestId('combat-loadout-slot-1')).toContainText('Citadel Charge');
  await expect(page.getByTestId('combat-loadout-slot-2')).toContainText('Warning Bulwark');
  await expect(page.getByTestId('combat-strategy-order').locator('li').first()).toContainText(
    'Citadel Charge',
  );

  await page.goto('/journal');
  await expect(page.getByTestId('species-journal').locator('article')).toHaveCount(4);
  await expect(page.getByTestId('species-journal-entry-species.blinkseed')).toContainText(
    'Blinkseed',
  );
  await expect(page.getByTestId('species-journal-entry-species.pollen')).toContainText('Pollen');
  await expect(page.getByTestId('species-journal-entry-species.cinderlyn')).toContainText(
    'Cinderlyn',
  );
  await expect(page.getByTestId('species-journal-entry-species.rampartusk')).toContainText(
    'Rampartusk',
  );
  await page.getByRole('button', { name: 'Evolution tree' }).click();
  await expect(page.getByTestId('evolution-tree')).toBeVisible();
  await expect(page.locator('body')).not.toContainText('species.mirebit');
  await expect(page.locator('body')).not.toContainText('route.pollen.mirebit');
  await expect(page.getByText('Unknown Rookie form').first()).toBeVisible();
  await page.getByRole('button', { name: /Underbloom Covenant/ }).click();
  await expect(page.getByTestId('evolution-tree')).toBeVisible();
  await expect(page.getByText('Unknown Fresh form')).toBeVisible();
  await expect(page.locator('body')).not.toContainText('Sporeling');
  await expect(page.locator('body')).not.toContainText('species.sporeling');
  await expect(page.locator('body')).not.toContainText('route.sporeling.hyphlet');
  await page.getByTestId('journal-tab-techniques').click();
  await expect(page.getByTestId('technique-journal').locator('article')).toHaveCount(7);
  await expect(
    page.getByTestId('technique-journal-entry-technique.cinderlyn.relay_pounce'),
  ).toContainText('Relay Pounce');
  await expect(
    page.getByTestId('technique-journal-entry-technique.cinderlyn.relay_pounce'),
  ).not.toContainText('Equipped');
  await expect(
    page.getByTestId('technique-journal-entry-technique.rampartusk.citadel_charge'),
  ).toContainText('Equipped');
  await expect(
    page.getByTestId('technique-journal-entry-technique.rampartusk.warning_bulwark'),
  ).toContainText('Equipped');
  await page.getByTestId('journal-tab-partners').click();
  await expect(page.getByTestId('partner-archive').locator('article')).toHaveCount(1);
  await expect(page.getByTestId(`partner-archive-entry-${petId}`)).toContainText('Rampartusk');
  await expect(page.getByTestId(`partner-archive-entry-${petId}`)).toContainText('Level 3');
  await expect(page.getByTestId(`partner-archive-entry-${petId}`)).toContainText('300 XP');
  await page.getByTestId('journal-tab-player').click();
  await expect(page.getByTestId('account-progression')).toContainText('Account level');
  await expect(page.getByTestId('account-progression')).toContainText('XP');
  await expect(page.getByTestId('achievement-achievement.journal.first_hatch')).toContainText(
    'First Observation',
  );
  await expect(page.getByTestId('mission-unlock-unlock.journal.field_notes')).toContainText(
    'Field Notes',
  );
  await page.reload();
  await page.getByTestId('journal-tab-partners').click();
  await expect(page.getByTestId('partner-archive').locator('article')).toHaveCount(1);
  await expect(page.getByTestId(`partner-archive-entry-${petId}`)).toContainText('Rampartusk');

  await page.goto('/partners');
  await expect(page.getByTestId('raising-capacity')).toHaveText('1 / 2');
  await expect(page.getByTestId('library-capacity')).toHaveText('1 / 8');
  await expect(page.getByTestId('tutorial-companion-egg')).toBeVisible();
  await page.getByTestId('claim-tutorial-companion-egg').click();
  await expect(page.getByTestId('tutorial-companion-egg')).toBeHidden({ timeout: 10_000 });

  await page.goto('/habitat');
  await expect(page.getByTestId('incubating-egg')).toBeVisible({ timeout: 10_000 });
  const companionEggId = await page.getByTestId('egg-id').textContent();
  expect(companionEggId).toMatch(/^[0-9a-f-]{36}$/);
  expect(companionEggId).not.toBe(eggId);
  await page.getByRole('button', { name: 'Answer the First Pulse' }).click();
  await expect(page.getByTestId('egg-acknowledgement')).toHaveText('Complete');
  await expect(page.getByRole('button', { name: 'Hatch Blinkseed' })).toBeVisible({
    timeout: 5_000,
  });
  await page.getByRole('button', { name: 'Hatch Blinkseed' }).click();
  await expect(page.getByTestId('incubating-egg')).toBeHidden({ timeout: 10_000 });
  await expect(page.getByTestId('partner-display-name')).toHaveText('Rampartusk');

  await page.goto('/partners');
  await expect(page.getByTestId('raising-capacity')).toHaveText('2 / 2');
  await expect(page.getByTestId('library-capacity')).toHaveText('2 / 8');
  await expect(page.getByTestId('raising-partners').locator('article')).toHaveCount(2);
  const blinkseedCard = page.getByTestId('raising-partners').locator('article').filter({
    hasText: 'Blinkseed',
  });
  await expect(blinkseedCard).toHaveCount(1);
  const blinkseedTestId = await blinkseedCard.getAttribute('data-testid');
  const companionPetId = blinkseedTestId?.replace('partner-library-entry-', '') ?? '';
  expect(companionPetId).toMatch(/^[0-9a-f-]{36}$/);
  await blinkseedCard.getByRole('button', { name: 'Focus partner' }).click();

  await page.goto('/habitat');
  await expect(page.getByTestId('partner-display-name')).toHaveText('Blinkseed');
  await expect(page.getByTestId('pet-id')).toHaveText(companionPetId);

  await page.goto('/partners');
  const rampartuskCard = page.getByTestId(`partner-library-entry-${petId}`);
  await rampartuskCard.getByRole('button', { name: 'Move to library' }).click();
  await expect(page.getByTestId('raising-capacity')).toHaveText('1 / 2');
  await expect(page.getByTestId('resting-count')).toHaveText('1');
  await expect(page.getByTestId('resting-partners')).toContainText('Rampartusk');
  await page.waitForTimeout(1_100);
  await page
    .getByTestId(`partner-library-entry-${petId}`)
    .getByRole('button', { name: 'Return to raising' })
    .click();
  await expect(page.getByTestId('raising-capacity')).toHaveText('2 / 2');
  await expect(page.getByTestId('resting-count')).toHaveText('0');
  await page
    .getByTestId(`partner-library-entry-${petId}`)
    .getByRole('button', { name: 'Focus partner' })
    .click();
  await page.goto('/habitat');
  await expect(page.getByTestId('partner-display-name')).toHaveText('Rampartusk');
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');

  await page.goto('/partners');
  await page
    .getByTestId(`partner-library-entry-${companionPetId}`)
    .getByRole('button', { name: 'Move to library' })
    .click();
  await expect(page.getByTestId('raising-capacity')).toHaveText('1 / 2');
  await page
    .getByTestId(`partner-library-entry-${petId}`)
    .getByRole('button', { name: 'Move to library' })
    .click();
  await expect(page.getByTestId('raising-capacity')).toHaveText('0 / 2');
  await expect(page.getByTestId('resting-count')).toHaveText('2');
  await expect(page.getByTestId('no-raising-partners')).toBeVisible();

  await page.goto('/habitat');
  await expect(page.getByTestId('active-partner')).toBeHidden();
  await expect(page.getByTestId('open-stored-partners')).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('open-stored-partners')).toBeVisible({ timeout: 20_000 });
  await page.getByTestId('open-stored-partners').click();
  await page
    .getByTestId(`partner-library-entry-${petId}`)
    .getByRole('button', { name: 'Return to raising' })
    .click();
  await expect(page.getByTestId('raising-capacity')).toHaveText('1 / 2');
  await expect(page.getByTestId('resting-count')).toHaveText('1');
  await page
    .getByTestId(`partner-library-entry-${companionPetId}`)
    .getByRole('button', { name: 'Return to raising' })
    .click();
  await expect(page.getByTestId('raising-capacity')).toHaveText('2 / 2');
  await expect(page.getByTestId('resting-count')).toHaveText('0');
  await page.goto('/habitat');
  await expect(page.getByTestId('partner-display-name')).toHaveText('Rampartusk');
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');

  await page.goto('/partners');
  await page
    .getByTestId(`partner-library-entry-${companionPetId}`)
    .getByRole('button', { name: 'Move to library' })
    .click();
  await expect(page.getByTestId('raising-capacity')).toHaveText('1 / 2');
  await expect(page.getByTestId('resting-count')).toHaveText('1');
  await expect(page.getByTestId('resting-partners')).toContainText('Blinkseed');
  await page.goto('/habitat');
  await expect(page.getByTestId('partner-display-name')).toHaveText('Rampartusk');
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');

  await page.goto('/onboarding');
  await expect(page).toHaveURL(/\/habitat$/);

  const secondContext = await browser.newContext();
  const secondPage = await secondContext.newPage();
  try {
    await secondPage.goto(`${new URL(page.url()).origin}/__diagnostics/spacetime`);
    await expect(secondPage.getByTestId('diagnostic-state')).toHaveText('ready', {
      timeout: 20_000,
    });
    await expect(secondPage.getByTestId('player-id')).toHaveText('Not registered');
    await expect(secondPage.getByTestId('player-username')).toHaveText('Not registered');
    await expect(secondPage.getByTestId('egg-count')).toHaveText('0');

    await secondPage.goto(`${new URL(page.url()).origin}/onboarding`);
    await secondPage.getByLabel('Username').fill(username);
    await secondPage.getByLabel('Display name').fill('Duplicate Signal');
    await secondPage.getByLabel('Timezone').fill('UTC');
    await secondPage.getByLabel('Locale').fill('en');
    await secondPage.getByRole('button', { name: 'Create profile' }).click();
    await expect(secondPage.getByTestId('registration-error')).toContainText(
      'player.username_unavailable',
    );

    await secondPage.goto(`${new URL(page.url()).origin}/__diagnostics/spacetime`);
    await expect(secondPage.getByTestId('player-id')).toHaveText('Not registered');
    await expect(secondPage.getByTestId('egg-count')).toHaveText('0');
  } finally {
    await secondContext.close();
  }
});
