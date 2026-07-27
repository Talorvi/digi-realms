import { expect, test, type Page } from '@playwright/test';

import { establishTerrariumExposure } from './terrarium-helpers';
import { establishExtremeTrainingCondition, performTraining } from './training-helpers';

async function registerAndReachPollen(page: Page, username: string): Promise<string> {
  await page.goto('/onboarding');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Quarry Partner');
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
  expect(petId).toMatch(/^[0-9a-f-]{36}$/);

  await expect(page.getByTestId('evolution-readiness')).toHaveText('Ready to evolve', {
    timeout: 10_000,
  });
  await page.getByTestId('evolve-partner').click();
  await expect(page.getByTestId('partner-display-name')).toHaveText('Pollen');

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
  return petId;
}

async function evolvePollenToCinderlyn(page: Page): Promise<void> {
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
}

async function establishRecoveryHistory(page: Page): Promise<void> {
  await establishExtremeTrainingCondition(page);
  await expect(page.getByTestId('partner-health-status')).toHaveText('condition', {
    timeout: 10_000,
  });
  await page.getByTestId('start-health-treatment').click();
  await page.waitForTimeout(1_100);
  await page.reload();
  await expect(page.getByTestId('partner-health-status')).toHaveText('healthy', {
    timeout: 20_000,
  });
}

async function completeRookiePractice(page: Page): Promise<number> {
  await page.goto('/battle');
  await page.getByTestId('strategy-down-technique.cinderlyn.ember_relay').click();
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 1');
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-battle-result')).toContainText('Practice complete', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 3');
  await page.getByTestId('toggle-technique-technique.cinderlyn.relay_pounce').click();
  await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 2');
  return 2;
}

async function establishGravemawReadiness(page: Page): Promise<void> {
  await page.goto('/habitat');
  await performTraining(page, 'training.controlled_impact');
  await performTraining(page, 'training.controlled_impact');
  await page.getByTestId('feed-food.dense_training_ration').click();

  await expect(page.getByTestId('champion-readiness')).toBeVisible();
  await expect(page.getByTestId('champion-level-progress')).toHaveText('3 / 5');
  await expect(page.getByTestId('champion-practice-progress')).toHaveText('1 / 5');
  await expect(page.getByTestId('champion-training-progress')).toHaveText(/^[1-3] \/ 3$/);
  await expect(page.getByTestId('champion-care-action-progress')).toHaveText('1 / 3');
  await expect(page.getByTestId('champion-care-state-progress')).toContainText('/ 75%');
  await expect(page.getByTestId('champion-identity-progress')).toContainText('/ 15%');
  await expect(page.getByTestId('champion-health-progress')).toHaveText('Healthy');
  await expect(page.getByTestId('evolution-readiness')).toHaveText('Ready to evolve');
  await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Gravemaw');
}

test('selects Gravemaw over a ready Patchmire recovery fallback', async ({ page }) => {
  test.setTimeout(90_000);
  const username = `grav_${Date.now().toString(36)}`;
  const petId = await registerAndReachPollen(page, username);
  await evolvePollenToCinderlyn(page);
  await expect(page.getByTestId('pet-id')).toHaveText(petId);

  await establishRecoveryHistory(page);
  const rookieLoadoutRevision = await completeRookiePractice(page);
  await establishGravemawReadiness(page);
  await page.getByTestId('evolve-partner').click();

  await expect(page.getByTestId('partner-display-name')).toHaveText('Gravemaw');
  await expect(page.getByTestId('pet-id')).toHaveText(petId);
  await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(4);
  await expect(page.getByTestId('evolution-decision-history')).toContainText('Gravemaw');

  await page.goto('/battle');
  await expect(page.getByTestId('combat-loadout-revision')).toContainText(
    `Revision ${rookieLoadoutRevision + 1}`,
  );
  await expect(page.locator('[data-testid^="known-technique-"]')).toHaveCount(7);
  await expect(page.getByTestId('combat-loadout-slot-1')).toContainText('Quarry Windup');
  await expect(page.getByTestId('combat-loadout-slot-2')).toContainText('Mass Driver');
  await expect(page.getByTestId('combat-strategy-order').locator('li').first()).toContainText(
    'Quarry Windup',
  );
  const rookieBattleId = await page.getByTestId('practice-battle-id').textContent();
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-battle-id')).not.toHaveText(rookieBattleId ?? '', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 4');

  await page.goto('/journal');
  await expect(page.getByTestId('species-journal').locator('article')).toHaveCount(4);
  await expect(page.getByTestId('species-journal-entry-species.gravemaw')).toContainText(
    'Gravemaw',
  );
  await page.getByTestId('journal-tab-techniques').click();
  await expect(page.getByTestId('technique-journal').locator('article')).toHaveCount(7);
  await expect(
    page.getByTestId('technique-journal-entry-technique.gravemaw.quarry_windup'),
  ).toContainText('Equipped');
  await expect(
    page.getByTestId('technique-journal-entry-technique.gravemaw.mass_driver'),
  ).toContainText('Equipped');
});

test('keeps Rampartusk above an otherwise ready Gravemaw', async ({ page }) => {
  test.setTimeout(90_000);
  const username = `grav_priority_${Date.now().toString(36)}`;
  const petId = await registerAndReachPollen(page, username);
  await evolvePollenToCinderlyn(page);
  await establishRecoveryHistory(page);
  await completeRookiePractice(page);
  await establishGravemawReadiness(page);

  await performTraining(page, 'training.guardian_intercept');
  await expect(page.getByRole('heading', { name: 'Rampartusk stabilization' })).toBeVisible();
  await expect(page.getByTestId('champion-training-progress')).toHaveText(/^[1-3] \/ 3$/);
  await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Rampartusk');
  await page.getByTestId('evolve-partner').click();

  await expect(page.getByTestId('partner-display-name')).toHaveText('Rampartusk');
  await expect(page.getByTestId('pet-id')).toHaveText(petId);
  await expect(page.getByTestId('evolution-decision-history')).toContainText('Rampartusk');
  await expect(page.getByTestId('evolution-decision-history')).not.toContainText('Gravemaw');
});
