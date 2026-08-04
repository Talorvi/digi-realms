import { expect, test } from '@playwright/test';

test('renders a scale-preserving Phaser team battle simulation', async ({ page }) => {
  await page.goto('/__diagnostics/replays');

  await expect(page).toHaveURL(/\/__diagnostics\/replays$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Team Replay Test Lab' })).toBeVisible();
  await expect(page.getByTestId('team-battle-replay-stage')).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 2, name: 'Cross-Egg Field Clash' }),
  ).toBeVisible();

  const battlefield = page.getByTestId('phaser-battlefield');
  await expect(battlefield).toBeVisible();
  await expect(battlefield).toHaveAttribute('data-renderer', 'phaser');
  await expect(battlefield).toHaveAttribute('data-scale-model', 'tile-unified');
  await expect(battlefield.locator('canvas')).toBeVisible();
  await expect(page.getByTestId('replay-live-strip')).toContainText('Live timeline');
  await expect(page.getByTestId('replay-live-strip')).toContainText('Tick');
  await expect(page.locator('[data-camera="top-down"]')).toBeVisible();
  await expect(page.getByTestId('replay-scene-counter')).toContainText('Live event');
  await expect(page.getByTestId('replay-scene-counter')).not.toContainText('round');
  await expect
    .poll(async () => Number(await battlefield.getAttribute('data-playback-tick')), {
      timeout: 4000,
    })
    .toBeGreaterThan(0.25);

  const initialPositions = await battlefield.getAttribute('data-unit-positions');
  expect(initialPositions).toBeTruthy();
  await expect
    .poll(async () => await battlefield.getAttribute('data-unit-positions'), {
      timeout: 8000,
    })
    .not.toBe(initialPositions);

  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  const pausedTick = Number(await battlefield.getAttribute('data-playback-tick'));
  const pausedPositions = await battlefield.getAttribute('data-unit-positions');
  await page.waitForTimeout(250);
  expect(Number(await battlefield.getAttribute('data-playback-tick'))).toBeCloseTo(pausedTick, 1);
  expect(await battlefield.getAttribute('data-unit-positions')).toBe(pausedPositions);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect
    .poll(async () => Number(await battlefield.getAttribute('data-playback-tick')))
    .toBeGreaterThan(pausedTick);

  const displacementBeat = page
    .locator('.replay-lab__timeline button')
    .filter({ hasText: 'displacement' })
    .first();
  await expect(displacementBeat).toBeVisible();
  await displacementBeat.click();
  await page.getByRole('button', { name: 'Previous', exact: true }).click();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByTestId('replay-scene-counter')).toContainText('displacement');
  const distinctDisplacementPositions = await battlefield.evaluate(
    (element) =>
      new Promise<number>((resolve) => {
        const samples = new Set<string>();
        const startedAt = performance.now();
        const sample = () => {
          samples.add(element.getAttribute('data-unit-positions') ?? '');
          if (samples.size >= 4 || performance.now() - startedAt >= 6000) {
            resolve(samples.size);
            return;
          }
          requestAnimationFrame(sample);
        };
        sample();
      }),
  );
  expect(distinctDisplacementPositions).toBeGreaterThanOrEqual(4);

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

  await page.getByTestId('replay-scenario-mixed-duo-counterplay').click();
  await expect(
    page.getByRole('heading', {
      level: 2,
      name: 'Rampartusk & Orchidwisp vs Bracketusk & Skyribbon',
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

  await page.getByTestId('replay-scenario-open-roster-duel').click();
  await expect(
    page.getByRole('heading', { level: 2, name: 'Cinderlyn vs Puffskip' }),
  ).toBeVisible();
  await expect
    .poll(async () => Number(await battlefield.getAttribute('data-unit-size')))
    .toBeGreaterThan(largeUnitSize);
  const compactUnitSize = Number(await battlefield.getAttribute('data-unit-size'));

  await page.getByTestId('replay-scenario-mixed-roster-field-clash').click();
  await expect(
    page.getByRole('heading', { level: 2, name: 'Cross-Egg Field Clash' }),
  ).toBeVisible();
  await expect(page.getByText('4v4', { exact: true })).toBeVisible();
  await expect(page.getByTestId('team-battle-replay-stage')).toBeVisible();
  await expect
    .poll(async () => Number(await battlefield.getAttribute('data-unit-size')))
    .toBeLessThan(compactUnitSize);

  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByTestId('replay-scene-counter')).toContainText('Live event');
  await expect(page.getByTestId('replay-scene-counter')).toContainText('tick');

  const terminalCards = await page
    .locator('.replay-lab__timeline button')
    .evaluateAll((buttons) => buttons.slice(-3).map((button) => button.textContent ?? ''));
  expect(terminalCards[0]).toContain('Resonant Wave');
  expect(terminalCards[1]).toContain('defeated');
  expect(terminalCards[2]).toContain('wins');
  const terminalTicks = terminalCards.map((text) => {
    const match = text.match(/tick\s+(\d+)/i);
    expect(match).not.toBeNull();
    return Number(match?.[1]);
  });
  expect(terminalTicks[1] - terminalTicks[0]).toBe(1);
  expect(terminalTicks[2] - terminalTicks[1]).toBe(1);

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
