import { expect, test } from '@playwright/test';

import { waitForAutomaticEvolution } from './evolution-helpers';
import { establishTerrariumExposure } from './terrarium-helpers';
import { establishExtremeTrainingCondition, performTraining } from './training-helpers';

test('evolves recovered Patchmire into Hearthloom and converts harm into shelter', async ({
  page,
}) => {
  test.setTimeout(240_000);
  const username = `hearth_${Date.now().toString(36)}`;

  await page.goto('/onboarding');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Sanctuary Weaver');
  await page.getByLabel('Timezone').fill('UTC');
  await page.getByLabel('Locale').fill('en');
  await page.getByRole('button', { name: 'Create profile' }).click();
  await page.getByRole('button', { name: 'Choose Pulseglass Egg' }).click();
  await page.getByRole('button', { name: 'Answer the First Pulse' }).click();
  await expect(page.getByRole('button', { name: 'Hatch Blinkseed' })).toBeVisible({
    timeout: 10_000,
  });
  await page.getByRole('button', { name: 'Hatch Blinkseed' }).click();
  const petId = (await page.getByTestId('pet-id').textContent()) ?? '';

  await expect(page.getByTestId('automatic-evolution-window')).toBeVisible();
  await expect(page.getByTestId('evolve-partner')).toHaveCount(0);
  await expect(page.getByTestId('partner-display-name')).toHaveText('Pollen', { timeout: 15_000 });
  await expect(page.getByTestId('random-event-card')).toBeVisible({ timeout: 10_000 });
  const eventStatus = await page.getByTestId('random-event-status').textContent();
  if (eventStatus === 'offered') {
    await page
      .locator('[data-testid^="random-event-choice-"]')
      .first()
      .click({ timeout: 2_000 })
      .catch(() => undefined);
  }
  await expect(page.getByTestId('random-event-status')).toHaveText(/resolved|expired/, {
    timeout: 10_000,
  });
  await page.getByTestId('dismiss-random-event').click();

  await establishTerrariumExposure(page, 'environment.warm_lamp');
  await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
    'offered',
    { timeout: 5_000 },
  );
  await establishTerrariumExposure(page, 'environment.warm_lamp');
  await waitForAutomaticEvolution(page, 'Cinderlyn');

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

  await page.goto('/battle');
  await page.getByTestId('strategy-down-technique.cinderlyn.ember_relay').click();
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 3');
  await page.getByTestId('toggle-technique-technique.cinderlyn.relay_pounce').click();

  await page.goto('/habitat');
  await waitForAutomaticEvolution(page, 'Patchmire');
  await expect(page.getByTestId('pet-id')).toHaveText(petId);

  await page.goto('/battle');
  await expect(page.getByTestId('combat-loadout-slot-1')).toContainText('Scrap Bloom');
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 4');

  await page.goto('/habitat');
  await performTraining(page, 'training.restorative_weaving', 'basic');
  await establishTerrariumExposure(page, 'environment.community_repair_project');

  await expect(page.getByTestId('automatic-evolution-window')).toBeVisible();
  await expect(page.getByTestId('current-form-battles')).toContainText('1 / 1');
  await expect(page.getByTestId('evolve-partner')).toHaveCount(0);
  await waitForAutomaticEvolution(page, 'Hearthloom', 120_000);

  await expect(page.getByTestId('pet-id')).toHaveText(petId);
  await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(5);
  await expect(page.getByTestId('evolution-decision-history')).toContainText('Hearthloom');

  await page.goto('/battle');
  await expect(page.getByText('Recovery Conversion', { exact: true })).toBeVisible();
  await expect
    .poll(() => page.locator('[data-testid^="known-technique-"]').count())
    .toBeGreaterThanOrEqual(6);
  await expect(page.getByTestId('combat-loadout-slot-1')).toContainText('Sanctuary Weave');
  await expect(page.getByTestId('combat-loadout-slot-2')).toContainText('Memory Alcove');
  const patchmireBattleId = await page.getByTestId('practice-battle-id').textContent();
  await expect(page.getByTestId('start-practice-battle')).toBeEnabled();
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-battle-id')).not.toHaveText(patchmireBattleId ?? '', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('practice-battle-result')).toContainText('Practice complete', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('practice-battle-replay')).toContainText('Fracture Pulse');
  await expect(page.getByTestId('practice-battle-replay')).toContainText('Sanctuary Weave');
  await expect(page.getByTestId('practice-battle-replay')).toContainText('Health changed');
  await expect(page.getByTestId('practice-battle-replay')).toContainText('removed');
  await expect(page.getByTestId('practice-battle-replay')).toContainText('Barrier changed');

  await page.goto('/journal');
  await expect(page.getByTestId('species-journal').locator('article')).toHaveCount(5);
  await expect(page.getByTestId('species-journal-entry-species.hearthloom')).toContainText(
    'Hearthloom',
  );
  await page.getByTestId('journal-tab-techniques').click();
  await expect
    .poll(() => page.getByTestId('technique-journal').locator('article').count())
    .toBeGreaterThanOrEqual(6);
  await expect(
    page.getByTestId('technique-journal-entry-technique.hearthloom.sanctuary_weave'),
  ).toContainText('Equipped');
});
