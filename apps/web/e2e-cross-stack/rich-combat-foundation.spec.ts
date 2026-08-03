import { expect, test, type Page } from '@playwright/test';

import { waitForAutomaticEvolution } from './evolution-helpers';

async function registerAndReachCinderlyn(page: Page, username: string): Promise<string> {
  await page.goto('/onboarding');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Rich Signal Partner');
  await page.getByLabel('Timezone').fill('Europe/Warsaw');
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

  await expect(page.getByTestId('automatic-evolution-window')).toBeVisible();
  await expect(page.getByTestId('evolve-partner')).toHaveCount(0);
  await page.waitForTimeout(1_100);
  await page.goto('/habitat?developmentFixture=ready-pollen');
  await expect(page.getByTestId('partner-display-name')).toHaveText('Pollen', { timeout: 15_000 });
  await page.goto('/habitat?developmentFixture=ready-cinderlyn');
  await waitForAutomaticEvolution(page, 'Cinderlyn', 20_000);
  return petId;
}

test('runs Quick Claw through isolated rich combat without changing the V1 loadout', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const petId = await registerAndReachCinderlyn(page, `replay_rich_${Date.now().toString(36)}`);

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

  await page.getByTestId('watch-rich-battle-replay').click();
  await expect(page).toHaveURL(/\/battle\/replay\/rich\//);
  await expect(page.getByTestId('battle-replay-stage')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('battle-sprite-player')).toHaveAttribute(
    'data-sprite-key',
    'mosscap',
  );
  await expect(page.getByTestId('battle-sprite-player')).toHaveAttribute(
    'data-sprite-source',
    'preview_atlas',
  );
  await expect(page.getByTestId('battle-sprite-player')).toHaveAttribute(
    'data-sprite-loaded',
    'true',
  );
  await expect(page.getByTestId('battle-sprite-player')).toHaveAttribute(
    'data-hit-anchor',
    '0.5,0.46',
  );
  await expect(page.getByTestId('battle-sprite-player')).toHaveAttribute(
    'data-projectile-anchor',
    '0.7,0.38',
  );
  await expect(page.getByTestId('battle-playback-controls')).toBeVisible();
  await expect(page.getByTestId('battle-replay-stage')).toHaveAttribute(
    'data-camera-cue',
    /wide|actor_focus|target_focus|tracking_contact|tracking_projectile|area_overview|critical_closeup|finisher/,
  );
  await page.getByTestId('battle-speed-2').click();
  await expect(page.getByTestId('battle-speed-2')).toHaveClass(/is-active/);
  await page.getByTestId('toggle-battle-replay').click();
  await expect(page.getByTestId('toggle-battle-replay')).toHaveText('Play');
  await page.getByTestId('next-battle-replay').click();
  await page.getByTestId('next-battle-replay').click();
  await expect(page.getByTestId('battle-camera-rig')).toHaveAttribute('data-phase', 'impact');
  await expect(page.getByTestId('battle-camera-rig')).toHaveAttribute('data-focus', 'opponent');
  await expect(page.getByTestId('battle-replay-stage')).toHaveAttribute('data-motion', 'slash');
  await expect(page.getByTestId('battle-replay-stage')).toHaveAttribute('data-trajectory', 'dash');
  await expect(page.getByTestId('battle-replay-stage')).toHaveAttribute(
    'data-impact-style',
    'physical',
  );
  await expect(page.getByTestId('battle-sprite-player')).toHaveAttribute(
    'data-sprite-pose',
    'acting',
  );
  await expect(page.getByTestId('battle-sprite-player')).toHaveAttribute(
    'data-sprite-clip',
    'action',
  );
  await page.getByTestId('toggle-battle-tactical-log').click();
  await expect(page.getByTestId('battle-tactical-log')).toBeVisible();
  await page.getByTestId('skip-battle-replay').click();
  await expect(page.getByTestId('animated-battle-result')).toBeVisible();
  await page.getByTestId('restart-battle-replay').click();
  await expect(page.getByTestId('animated-battle-result')).toBeHidden();
  await page.getByTestId('skip-battle-replay').click();
  await page.getByTestId('return-to-battle-hub').click();
  await expect(page).toHaveURL(/\/battle$/);

  await page.reload();
  await expect(page.getByTestId('rich-practice-battle-result')).toContainText('Quick Claw', {
    timeout: 20_000,
  });
  await expect(page.getByTestId('rich-practice-battle-replay')).toContainText('Quick Claw');
  await page.goto('/habitat');
  await expect(page.getByTestId('pet-id')).toHaveText(petId);
});

test('persists Wildfire Front and renders its field through immutable replay events', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const petId = await registerAndReachCinderlyn(page, `replay_field_${Date.now().toString(36)}`);

  await page.goto('/battle');
  await expect(page.getByTestId('rich-combat-sandbox')).toBeVisible({ timeout: 20_000 });
  await expect(
    page.getByTestId('rich-technique-technique.shared.ember.wildfire_front'),
  ).toContainText('Wildfire Front');
  const wildfireButton = page.getByTestId(
    'start-rich-practice-technique.shared.ember.wildfire_front',
  );
  await expect(wildfireButton).toBeEnabled({ timeout: 20_000 });
  await wildfireButton.click();
  await expect(page.getByTestId('rich-practice-battle-result')).toContainText('Wildfire Front', {
    timeout: 20_000,
  });
  await expect(page.locator('[data-testid^="rich-event-field_changed-"]')).not.toHaveCount(0, {
    timeout: 20_000,
  });

  await page.getByTestId('watch-rich-battle-replay').click();
  await expect(page).toHaveURL(/\/battle\/replay\/rich\//);
  await expect(page.getByTestId('battle-replay-stage')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('battle-sprite-player')).toHaveAttribute(
    'data-sprite-source',
    'preview_atlas',
  );
  await page.getByTestId('toggle-battle-replay').click();
  await expect(page.getByTestId('toggle-battle-replay')).toHaveText('Play');
  await page.getByTestId('next-battle-replay').click();
  await page.getByTestId('next-battle-replay').click();
  await expect(page.getByTestId('battle-camera-rig')).toHaveAttribute('data-phase', 'impact');
  await expect(page.getByTestId('battle-field-effect')).toHaveAttribute(
    'data-field-key',
    'field.wildfire',
  );
  await expect(page.getByTestId('battle-replay-stage')).toHaveAttribute(
    'data-field-key',
    'field.wildfire',
  );
  await expect(page.getByTestId('battle-impact-effect')).toHaveAttribute(
    'data-impact-outcome',
    'field',
  );
  await page.getByTestId('skip-battle-replay').click();
  await expect(page.getByTestId('animated-battle-result')).toBeVisible();
  await page.getByTestId('return-to-battle-hub').click();
  await expect(page).toHaveURL(/\/battle$/);

  await page.reload();
  await expect(page.getByTestId('rich-practice-battle-result')).toContainText('Wildfire Front', {
    timeout: 20_000,
  });
  await expect(page.getByTestId('rich-practice-battle-replay')).toContainText('Wildfire Front');
  await page.goto('/habitat');
  await expect(page.getByTestId('pet-id')).toHaveText(petId);
});
