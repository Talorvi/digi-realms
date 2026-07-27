import { expect, test, type Page } from '@playwright/test';

import { establishTerrariumExposure } from './terrarium-helpers';

async function registerAndReachCinderlyn(page: Page, username: string): Promise<string> {
  await page.goto('/onboarding');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Rich Signal Partner');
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
  return petId;
}

test('runs Quick Claw through isolated rich combat without changing the V1 loadout', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const petId = await registerAndReachCinderlyn(page, `rich_${Date.now().toString(36)}`);

  await page.goto('/battle');
  await expect(page.getByTestId('rich-combat-sandbox')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('rich-technique-technique.shared.body.quick_claw')).toContainText(
    'Quick Claw',
  );
  await expect(page.getByTestId('rich-power-technique.shared.body.quick_claw')).toHaveText('330');
  await expect(page.getByTestId('rich-status-technique.shared.body.quick_claw')).toHaveText(
    'Bleeding · 20%',
  );
  await expect(page.getByTestId('combat-loadout-slot-1')).not.toContainText('Quick Claw');
  await expect(page.getByTestId('combat-loadout-slot-2')).not.toContainText('Quick Claw');
  const loadoutRevision = await page.getByTestId('combat-loadout-revision').textContent();

  await page.getByTestId('start-rich-practice-technique.shared.body.quick_claw').click();
  await expect(page.getByTestId('rich-practice-battle-result')).toContainText(
    'Rich calibration complete',
    { timeout: 20_000 },
  );
  await expect(page.getByTestId('rich-practice-battle-result')).toContainText('Quick Claw');
  await expect(page.getByTestId('rich-practice-battle-replay')).toContainText('Quick Claw');
  await expect(page.locator('[data-testid^="rich-event-effect_roll-"]').first()).toBeVisible({
    timeout: 10_000,
  });
  await expect(page.locator('[data-testid^="rich-event-damage_applied-"]')).not.toHaveCount(0);
  await expect(page.locator('[data-testid^="rich-event-battle_finished-"]')).toHaveCount(1);
  await expect(page.getByTestId('combat-loadout-revision')).toHaveText(loadoutRevision ?? '');
  await expect(page.getByTestId('combat-loadout-slot-1')).not.toContainText('Quick Claw');

  await page.reload();
  await expect(page.getByTestId('rich-practice-battle-result')).toContainText('Quick Claw', {
    timeout: 20_000,
  });
  await expect(page.getByTestId('rich-practice-battle-replay')).toContainText('Quick Claw');
  await page.goto('/habitat');
  await expect(page.getByTestId('pet-id')).toHaveText(petId);
});
