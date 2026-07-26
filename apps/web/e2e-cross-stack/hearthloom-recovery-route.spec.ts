import { expect, test } from '@playwright/test';

test('evolves recovered Patchmire into Hearthloom and converts harm into shelter', async ({
  page,
}) => {
  test.setTimeout(150_000);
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

  await expect(page.getByTestId('evolution-readiness')).toHaveText('Ready to evolve');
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

  await page.getByTestId('environment-exposure-environment.warm_lamp').click();
  await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
    'offered',
    { timeout: 5_000 },
  );
  await page.getByTestId('environment-exposure-environment.warm_lamp').click();
  await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Cinderlyn');
  await page.getByTestId('evolve-partner').click();
  await expect(page.getByTestId('partner-display-name')).toHaveText('Cinderlyn');

  const overclockSprint = page.getByTestId('train-training.overclock_sprint');
  await overclockSprint.click();
  await overclockSprint.click();
  await expect(page.getByTestId('partner-health-status')).toHaveText('condition', {
    timeout: 10_000,
  });
  await page.getByTestId('start-health-treatment').click();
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
  await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Patchmire', {
    timeout: 10_000,
  });
  await page.getByTestId('evolve-partner').click();
  await expect(page.getByTestId('partner-display-name')).toHaveText('Patchmire');
  await expect(page.getByTestId('pet-id')).toHaveText(petId);

  await page.goto('/battle');
  await expect(page.getByTestId('combat-loadout-slot-1')).toContainText('Scrap Bloom');
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 4');

  await page.goto('/habitat');
  await page.getByTestId('train-training.restorative_weaving').click();
  await page.getByTestId('environment-exposure-environment.community_repair_project').click();

  await expect(page.getByRole('heading', { name: 'Hearthloom stabilization' })).toBeVisible();
  await expect(page.getByTestId('hearthloom-readiness')).toBeVisible();
  await expect(page.getByTestId('hearthloom-level-progress')).toHaveText('4 / 5');
  await expect(page.getByTestId('hearthloom-practice-progress')).toHaveText('1 / 6');
  await expect(page.getByTestId('hearthloom-training-progress')).toHaveText('1 / 3');
  await expect(page.getByTestId('hearthloom-technique-progress')).toContainText('/ 6');
  await expect(page.getByTestId('hearthloom-environment-progress')).toHaveText('1 / 2');
  await expect(page.getByTestId('hearthloom-recovery-progress')).toHaveText('1 / 1');
  await expect(page.getByTestId('hearthloom-bond-progress')).toContainText('/ 50%');
  await expect(page.getByTestId('hearthloom-care-progress')).toContainText('/ 45%');
  await expect(page.getByTestId('hearthloom-health-progress')).toHaveText('Healthy');
  await expect(page.getByTestId('evolution-readiness')).toHaveText('Ready to evolve');
  await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Hearthloom');
  await page.getByTestId('evolve-partner').click();

  await expect(page.getByTestId('partner-display-name')).toHaveText('Hearthloom');
  await expect(page.getByTestId('pet-id')).toHaveText(petId);
  await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(5);
  await expect(page.getByTestId('evolution-decision-history')).toContainText('Hearthloom');

  await page.goto('/battle');
  await expect(page.getByText('Recovery Conversion', { exact: true })).toBeVisible();
  await expect(page.locator('[data-testid^="known-technique-"]')).toHaveCount(6);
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
  await expect(page.getByTestId('technique-journal').locator('article')).toHaveCount(6);
  await expect(
    page.getByTestId('technique-journal-entry-technique.hearthloom.sanctuary_weave'),
  ).toContainText('Equipped');
});
