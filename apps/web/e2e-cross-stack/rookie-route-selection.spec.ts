import { expect, test } from '@playwright/test';

import { establishTerrariumExposure } from './terrarium-helpers';
import { establishExtremeTrainingCondition, performTraining } from './training-helpers';

test('selects and preserves the positive Mirebit route without missed care', async ({ page }) => {
  test.setTimeout(90_000);
  const username = `mire_${Date.now().toString(36)}`;

  await page.goto('/onboarding');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Patient Listener');
  await page.getByLabel('Timezone').fill('UTC');
  await page.getByLabel('Locale').fill('en');
  await page.getByRole('button', { name: 'Create profile' }).click();

  await expect(page).toHaveURL(/\/starter$/);
  await page.getByRole('button', { name: 'Choose Pulseglass Egg' }).click();
  await expect(page).toHaveURL(/\/habitat$/);
  await page.getByRole('button', { name: 'Answer the First Pulse' }).click();
  await expect(page.getByRole('button', { name: 'Hatch Blinkseed' })).toBeVisible({
    timeout: 10_000,
  });
  await page.getByRole('button', { name: 'Hatch Blinkseed' }).click();

  await expect(page.getByTestId('partner-display-name')).toHaveText('Blinkseed');
  const petId = await page.getByTestId('pet-id').textContent();
  await expect(page.getByTestId('evolution-readiness')).toHaveText('Ready to evolve', {
    timeout: 5_000,
  });
  await page.getByTestId('evolve-partner').click();
  await expect(page.getByTestId('partner-display-name')).toHaveText('Pollen');
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');

  await expect(page.getByTestId('random-event-card')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('random-event-status')).toHaveText(/resolved|expired/, {
    timeout: 5_000,
  });
  await expect(page.getByTestId('random-event-outcome-environment_exposure')).toBeVisible();
  await expect(page.getByTestId('random-event-outcome-evolution_evidence')).toBeVisible();
  await page.getByTestId('dismiss-random-event').click();
  await expect(page.getByTestId('random-event-card')).toBeHidden();

  await expect(page.getByTestId('cinderlyn-readiness')).toBeVisible();
  await expect(page.getByTestId('mirebit-readiness')).toBeVisible();
  await establishTerrariumExposure(page, 'environment.shallow_water');
  await expect(page.getByTestId('cinderlyn-care-call-progress')).toContainText('1 / 2');
  await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
    'offered',
    { timeout: 5_000 },
  );
  await establishTerrariumExposure(page, 'environment.supervised_exploration');
  await expect(page.getByTestId('cinderlyn-care-call-progress')).toContainText('2 / 2');
  await establishTerrariumExposure(page, 'environment.shallow_water');
  await performTraining(page, 'training.pulse_focus');

  await expect(page.getByTestId('mirebit-resonance-state')).toHaveText('Selected');
  await expect(page.getByTestId('cinderlyn-resonance-state')).not.toHaveText('Selected');
  await expect(page.getByTestId('partner-growth')).toBeVisible();
  await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Mirebit');
  await page.getByTestId('evolve-partner').click();

  await expect(page.getByTestId('partner-display-name')).toHaveText('Mirebit');
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
  await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(3);
  await expect(page.getByTestId('rookie-route-readiness')).toBeHidden();
  await expect(page.getByTestId('care-call-card')).toBeHidden();

  await page.reload();
  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('partner-display-name')).toHaveText('Mirebit');
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
  await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(3);

  await page.goto('/battle');
  await expect(page.getByTestId('combat-loadout')).toBeVisible();
  await expect(page.getByTestId('technique-library')).toContainText('1 unlocked');
  await expect(
    page.getByTestId('library-technique-technique.shared.current.undertow_grip'),
  ).toContainText('Undertow Grip');
  await expect(page.locator('[data-testid^="known-technique-"]')).toHaveCount(3);
  await expect(
    page.getByTestId('known-technique-technique.shared.current.undertow_grip'),
  ).toContainText('known');
  await expect(page.getByTestId('combat-loadout-slot-1')).not.toContainText('Undertow Grip');
  await expect(page.getByTestId('combat-loadout-slot-2')).not.toContainText('Undertow Grip');
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 0');
  await page.getByTestId('strategy-down-technique.mirebit.silt_guard').click();
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 1');
  await expect(page.getByTestId('combat-strategy-order').locator('li').first()).toContainText(
    'Static Ripple',
  );
  await page.getByTestId('toggle-technique-technique.shared.current.undertow_grip').click();
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 2');
  await expect(page.getByTestId('combat-loadout-slot-3')).toContainText('Undertow Grip');
  await page.getByTestId('strategy-up-technique.shared.current.undertow_grip').click();
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 3');
  await page.getByTestId('strategy-up-technique.shared.current.undertow_grip').click();
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 4');
  await expect(page.getByTestId('combat-strategy-order').locator('li').first()).toContainText(
    'Undertow Grip',
  );
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-battle-result')).toContainText('Practice complete', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('practice-progression-reward')).toContainText('+300 XP');
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 3');
  await expect(page.getByTestId('practice-technique-unlock')).toContainText('Silt Echo');
  await expect(page.locator('[data-testid^="known-technique-"]')).toHaveCount(4);
  await expect(page.getByTestId('practice-battle-replay')).toContainText('Undertow Grip');
  await page.getByTestId('toggle-technique-technique.mirebit.silt_echo').click();
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 5');
  await expect(page.getByTestId('combat-loadout-slot-4')).toContainText('Silt Echo');
  await expect(page.getByTestId('practice-battle-replay').locator('li')).not.toHaveCount(0);
  const mirebitReplayCount = await page.getByTestId('practice-battle-replay').locator('li').count();
  await page.reload();
  await expect(page.getByTestId('practice-battle-result')).toContainText('Practice complete', {
    timeout: 20_000,
  });
  await expect(page.getByTestId('practice-battle-replay').locator('li')).toHaveCount(
    mirebitReplayCount,
  );
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 5');
  await expect(page.getByTestId('combat-strategy-order').locator('li').first()).toContainText(
    'Undertow Grip',
  );
  await expect(page.getByTestId('practice-progression-reward')).toContainText('+300 XP');
  await expect(page.getByTestId('practice-technique-unlock')).toContainText('Silt Echo');
  await expect(page.getByTestId('combat-loadout-slot-4')).toContainText('Silt Echo');

  await page.goto('/habitat');
  await expect(page.getByTestId('partner-progression-card')).toContainText('Level 3');
  await expect(page.getByTestId('partner-progression-experience')).toHaveText('300 XP');
  await expect(page.getByTestId('progression-event-history').locator('li')).toHaveCount(1);
  await expect(page.getByTestId('next-technique-unlock')).toBeHidden();

  await establishExtremeTrainingCondition(page);
  await expect(page.getByTestId('partner-health-status')).toHaveText('condition', {
    timeout: 10_000,
  });
  await page.getByTestId('start-health-treatment').click();
  await expect(page.getByTestId('partner-health-status')).toHaveText('recovering', {
    timeout: 10_000,
  });
  await page.waitForTimeout(1_100);
  await page.reload();
  await expect(page.getByTestId('partner-health-status')).toHaveText('healthy', {
    timeout: 20_000,
  });
  await expect(page.getByTestId('champion-readiness')).toBeVisible();
  await expect(page.getByTestId('champion-instability-progress')).toContainText('/ 2');
  await expect(page.getByTestId('champion-priority-progress')).toHaveText(
    'Recovery route available',
  );
  await expect(page.getByTestId('champion-recovery-progress')).toHaveText('Established');
  await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Patchmire', {
    timeout: 10_000,
  });
  await page.getByTestId('evolve-partner').click();
  await expect(page.getByTestId('partner-display-name')).toHaveText('Patchmire');
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
  await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(4);

  await page.goto('/battle');
  await expect(page.getByTestId('combat-loadout')).toBeVisible();
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 6');
  await expect(page.getByTestId('technique-library')).toContainText('2 unlocked');
  await expect(page.locator('[data-testid^="known-technique-"]')).toHaveCount(6);
  await expect(page.getByTestId('combat-loadout-slot-1')).toContainText('Scrap Bloom');
  await expect(
    page.getByTestId('known-technique-technique.shared.current.undertow_grip'),
  ).toContainText('dormant');
  await expect(
    page.getByTestId('known-technique-technique.shared.resonance.dissonant_snap'),
  ).toContainText('known');
  await expect(page.getByTestId('combat-strategy-order').locator('li').first()).toContainText(
    'Scrap Bloom',
  );

  await page.goto('/journal');
  await expect(page.getByTestId('species-journal').locator('article')).toHaveCount(4);
  await expect(page.getByTestId('species-journal-entry-species.blinkseed')).toContainText(
    'Blinkseed',
  );
  await expect(page.getByTestId('species-journal-entry-species.pollen')).toContainText('Pollen');
  await expect(page.getByTestId('species-journal-entry-species.mirebit')).toContainText('Mirebit');
  await expect(page.getByTestId('species-journal-entry-species.patchmire')).toContainText(
    'Patchmire',
  );
  await page.getByTestId('journal-tab-techniques').click();
  await expect(page.getByTestId('technique-journal').locator('article')).toHaveCount(6);
  await expect(
    page.getByTestId('technique-journal-entry-technique.mirebit.silt_echo'),
  ).toContainText('Silt Echo');
  await expect(
    page.getByTestId('technique-journal-entry-technique.mirebit.silt_echo'),
  ).toContainText('Known');
  await expect(
    page.getByTestId('technique-journal-entry-technique.patchmire.scrap_bloom'),
  ).toContainText('Scrap Bloom');
  await expect(
    page.getByTestId('technique-journal-entry-technique.patchmire.scrap_bloom'),
  ).toContainText('Equipped');
  await page.getByTestId('journal-tab-partners').click();
  await expect(page.getByTestId('partner-archive').locator('article')).toHaveCount(1);
  await expect(page.getByTestId(`partner-archive-entry-${petId}`)).toContainText('Patchmire');
  await expect(page.getByTestId(`partner-archive-entry-${petId}`)).toContainText('Level 3');
  await expect(page.getByTestId(`partner-archive-entry-${petId}`)).toContainText('300 XP');
  await page.reload();
  await page.getByTestId('journal-tab-partners').click();
  await expect(page.getByTestId('partner-archive').locator('article')).toHaveCount(1);
  await expect(page.getByTestId(`partner-archive-entry-${petId}`)).toContainText('Patchmire');
});
