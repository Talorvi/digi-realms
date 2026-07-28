import { expect, test } from '@playwright/test';

import { establishTerrariumExposure } from './terrarium-helpers';
import { establishExtremeTrainingCondition } from './training-helpers';

test('selects Patchmire from Cinderlyn and preserves recovery history', async ({ page }) => {
  test.setTimeout(90_000);
  const username = `patch_cinder_${Date.now().toString(36)}`;

  await page.goto('/onboarding');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Recovered Signal');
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
  expect(petId).toMatch(/^[0-9a-f-]{36}$/);
  await expect(page.getByTestId('evolution-readiness')).toHaveText('Ready to evolve', {
    timeout: 5_000,
  });
  await page.getByTestId('evolve-partner').click();
  await expect(page.getByTestId('partner-display-name')).toHaveText('Pollen');

  await expect(page.getByTestId('random-event-card')).toBeVisible({ timeout: 10_000 });
  const randomEventStatus = await page.getByTestId('random-event-status').textContent();
  if (randomEventStatus === 'offered') {
    await page
      .locator('[data-testid^="random-event-choice-"]')
      .first()
      .click({ timeout: 2_000 })
      .catch(() => undefined);
    await expect(page.getByTestId('random-event-status')).toHaveText(/resolved|expired/, {
      timeout: 10_000,
    });
  }
  await page.getByTestId('dismiss-random-event').click();

  await establishTerrariumExposure(page, 'environment.warm_lamp');
  await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
    'offered',
    { timeout: 5_000 },
  );
  await establishTerrariumExposure(page, 'environment.warm_lamp');
  await expect(page.getByTestId('cinderlyn-resonance-state')).toHaveText('Selected');
  await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Cinderlyn');
  await page.getByTestId('evolve-partner').click();

  await expect(page.getByTestId('partner-display-name')).toHaveText('Cinderlyn');
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
  await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(3);

  await establishExtremeTrainingCondition(page);
  await expect(page.getByTestId('partner-health-status')).toHaveText('condition', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('health-care-call')).toBeVisible();
  await page.getByTestId('start-health-treatment').click();
  await expect(page.getByTestId('partner-health-status')).toHaveText('recovering', {
    timeout: 10_000,
  });
  await page.waitForTimeout(1_100);
  await page.reload();
  await expect(page.getByTestId('partner-health-status')).toHaveText('healthy', {
    timeout: 20_000,
  });

  await page.goto('/battle');
  await expect(page.getByTestId('combat-loadout')).toBeVisible();
  await page.getByTestId('strategy-down-technique.cinderlyn.ember_relay').click();
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 1');
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-battle-result')).toContainText('Practice complete', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('practice-battle-id')).not.toBeEmpty();
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 3');
  await expect(page.getByTestId('practice-technique-unlock')).toContainText('Relay Pounce');
  await page.getByTestId('toggle-technique-technique.cinderlyn.relay_pounce').click();
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 2');

  await page.goto('/habitat');
  await expect(page.getByTestId('partner-progression-card')).toContainText('Level 3');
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
  await expect(page.getByTestId('evolution-decision-history').locator('li')).toHaveCount(1);
  await expect(page.getByTestId('evolution-decision-history')).toContainText('Patchmire');

  await page.goto('/battle');
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 3');
  await expect(page.locator('[data-testid^="known-technique-"]')).toHaveCount(10);
  await expect(
    page.getByTestId('known-technique-technique.shared.resonance.dissonant_snap'),
  ).toBeVisible();
  await expect(
    page.getByTestId('known-technique-technique.shared.resonance.echo_bolt'),
  ).toBeVisible();
  await expect(page.getByTestId('combat-loadout-slot-1')).toContainText('Scrap Bloom');
  await expect(page.getByTestId('combat-strategy-order').locator('li').first()).toContainText(
    'Scrap Bloom',
  );
  await expect(page.getByTestId('start-practice-battle')).toBeEnabled();

  await page.goto('/journal');
  await expect(page.getByTestId('species-journal').locator('article')).toHaveCount(4);
  await expect(page.getByTestId('species-journal-entry-species.patchmire')).toContainText(
    'Patchmire',
  );
  await page.getByTestId('journal-tab-techniques').click();
  await expect(page.getByTestId('technique-journal').locator('article')).toHaveCount(6);
  await expect(
    page.getByTestId('technique-journal-entry-technique.cinderlyn.relay_pounce'),
  ).not.toContainText('Equipped');
  await expect(
    page.getByTestId('technique-journal-entry-technique.patchmire.scrap_bloom'),
  ).toContainText('Equipped');
  await page.getByTestId('journal-tab-partners').click();
  await expect(page.getByTestId(`partner-archive-entry-${petId}`)).toContainText('Patchmire');
  await expect(page.getByTestId(`partner-archive-entry-${petId}`)).toContainText('Level 3');
  await expect(page.getByTestId(`partner-archive-entry-${petId}`)).toContainText('300 XP');

  await page.goto('/partners');
  await expect(page.getByTestId('tutorial-companion-egg')).toBeVisible();
  await page.getByTestId('claim-tutorial-companion-egg').click();
  await page.goto('/habitat');
  await expect(page.getByTestId('incubating-egg')).toBeVisible({ timeout: 10_000 });
  await page.getByRole('button', { name: 'Answer the First Pulse' }).click();
  await expect(page.getByRole('button', { name: 'Hatch Blinkseed' })).toBeVisible({
    timeout: 10_000,
  });
  await page.getByRole('button', { name: 'Hatch Blinkseed' }).click();
  await expect(page.getByTestId('partner-display-name')).toHaveText('Patchmire');

  await page.goto('/partners');
  const blinkseedCard = page.getByTestId('raising-partners').locator('article').filter({
    hasText: 'Blinkseed',
  });
  await expect(blinkseedCard).toHaveCount(1);
  await blinkseedCard.getByRole('button', { name: 'Focus partner' }).click();
  await page
    .getByTestId(`partner-library-entry-${petId}`)
    .getByRole('button', {
      name: 'Move to library',
    })
    .click();
  await expect(page.getByTestId('resting-partners')).toContainText('Patchmire');
  await page.waitForTimeout(1_100);
  await page
    .getByTestId(`partner-library-entry-${petId}`)
    .getByRole('button', { name: 'Return to raising' })
    .click();
  await page
    .getByTestId(`partner-library-entry-${petId}`)
    .getByRole('button', { name: 'Focus partner' })
    .click();
  await page.goto('/habitat');
  await expect(page.getByTestId('partner-display-name')).toHaveText('Patchmire');
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
});
