import { expect, test } from '@playwright/test';

test('renders a scale-preserving Phaser team battle simulation', async ({ page }) => {
  await page.goto('/__diagnostics/replays');

  await expect(page).toHaveURL(/\/__diagnostics\/replays$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Team Replay Test Lab' })).toBeVisible();
  await expect(page.getByTestId('team-battle-replay-stage')).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 2, name: 'Gale–Current Formation vs Stone–Mire Formation' }),
  ).toBeVisible();

  const battlefield = page.getByTestId('phaser-battlefield');
  await expect(battlefield).toBeVisible();
  await expect(battlefield).toHaveAttribute('data-renderer', 'phaser');
  await expect(battlefield).toHaveAttribute('data-scale-model', 'tile-unified');
  await expect(battlefield.locator('canvas')).toBeVisible();
  await expect(page.getByTestId('replay-live-strip')).toContainText('Live timeline');
  await expect(page.getByTestId('replay-live-strip')).toContainText('Tick 0');
  await expect(page.locator('[data-camera="top-down"]')).toBeVisible();
  await expect(page.getByTestId('replay-scene-counter')).toContainText('Scene 1');
  await expect(page.getByTestId('replay-scene-counter')).not.toContainText('round');

  await expect
    .poll(async () => Number(await battlefield.getAttribute('data-unit-size')))
    .toBeGreaterThan(0);
  const largeUnitSize = Number(await battlefield.getAttribute('data-unit-size'));

  const simultaneousBeat = page
    .locator('.replay-lab__timeline button')
    .filter({ hasText: 'simultaneous' })
    .first();
  await simultaneousBeat.click();
  await expect
    .poll(async () => Number(await battlefield.getAttribute('data-effect-count')))
    .toBeGreaterThan(0);

  await page.getByTestId('replay-scenario-guardian-support-formation').click();
  await expect(
    page.getByRole('heading', {
      level: 2,
      name: 'Gravemaw & Kilnkin vs Rampartusk & Skyribbon',
    }),
  ).toBeVisible();
  await page
    .locator('.replay-lab__timeline button')
    .filter({ hasText: 'Harmonic Lattice' })
    .first()
    .click();
  await expect
    .poll(async () => Number(await battlefield.getAttribute('data-shielded-unit-count')))
    .toBeGreaterThan(0);
  await expect
    .poll(async () => Number(await battlefield.getAttribute('data-feedback-count')))
    .toBeGreaterThan(0);

  await page.getByTestId('replay-scenario-rookie-projectile-duel').click();
  await expect(page.getByRole('heading', { level: 2, name: 'Cinderlyn vs Mirebit' })).toBeVisible();
  await expect
    .poll(async () => Number(await battlefield.getAttribute('data-unit-size')))
    .toBeGreaterThan(largeUnitSize);
  const compactUnitSize = Number(await battlefield.getAttribute('data-unit-size'));

  await page.getByTestId('replay-scenario-maximum-roster-stress').click();
  await expect(page.getByRole('heading', { level: 2, name: 'Hearthline Defense' })).toBeVisible();
  await expect(page.getByText('4v16', { exact: true })).toBeVisible();
  await expect(page.getByTestId('team-battle-replay-stage')).toBeVisible();
  await expect
    .poll(async () => Number(await battlefield.getAttribute('data-unit-size')))
    .toBeLessThan(compactUnitSize);

  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByTestId('replay-scene-counter')).toContainText('Scene 2');
  await expect(page.getByTestId('replay-scene-counter')).toContainText('tick');

  await page.getByRole('button', { name: 'Finish', exact: true }).click();
  await expect(page.locator('.battle-simulation__team--opponent strong')).toHaveText('0');
  await expect(page.getByTestId('team-battle-replay-stage')).toHaveAttribute(
    'aria-label',
    /eliminating the opposing team/,
  );
  await expect(page.getByTestId('replay-live-strip')).not.toContainText('Tick 0');

  await page.getByRole('button', { name: 'beta' }).click();
  await expect(page.getByTestId('team-battle-replay-stage')).toBeVisible();
});
