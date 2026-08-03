import { expect, test } from '@playwright/test';

test('renders and switches deterministic team replay diagnostics', async ({ page }) => {
  await page.goto('/__diagnostics/replays');

  await expect(page).toHaveURL(/\/__diagnostics\/replays$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Team Replay Test Lab' })).toBeVisible();
  await expect(page.getByTestId('team-battle-replay-stage')).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 2, name: 'Receiver Ring Crossfire' }),
  ).toBeVisible();
  await expect(page.getByTestId('replay-live-strip')).toContainText('Live timeline');
  await expect(page.getByTestId('replay-live-strip')).toContainText('Tick 0');
  await expect(page.locator('[data-camera="top-down"]')).toBeVisible();
  await expect(page.getByTestId('replay-scene-counter')).toContainText('Scene 1');
  await expect(page.getByTestId('replay-scene-counter')).not.toContainText('round');

  await page.getByTestId('replay-scenario-maximum-roster-stress').click();
  await expect(
    page.getByRole('heading', { level: 2, name: 'Twenty-Signal Stress Test' }),
  ).toBeVisible();
  await expect(page.getByText('4v16', { exact: true })).toBeVisible();
  await expect(page.getByTestId('team-battle-replay-stage')).toBeVisible();

  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByTestId('replay-scene-counter')).toContainText('Scene 2');
  await expect(page.getByTestId('replay-scene-counter')).toContainText('tick');

  await page.getByRole('button', { name: 'beta' }).click();
  await expect(page.getByTestId('team-battle-replay-stage')).toBeVisible();
});
