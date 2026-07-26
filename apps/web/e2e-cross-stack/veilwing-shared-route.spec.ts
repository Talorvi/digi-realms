import { expect, test, type Page } from '@playwright/test';

type RookieSource = 'cinderlyn' | 'mirebit';

async function registerAndReachPollen(
  page: Page,
  username: string,
  source: RookieSource,
): Promise<string> {
  await page.goto('/onboarding');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Quiet Guardian');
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
  if (source === 'cinderlyn' && eventStatus === 'offered') {
    await page
      .locator('[data-testid^="random-event-choice-"]')
      .first()
      .click({ timeout: 2_000 })
      .catch(() => undefined);
    await expect(page.getByTestId('random-event-status')).toHaveText(/resolved|expired/, {
      timeout: 10_000,
    });
  } else {
    await expect(page.getByTestId('random-event-status')).toHaveText(/resolved|expired/, {
      timeout: 10_000,
    });
  }
  await page.getByTestId('dismiss-random-event').click();
  return petId;
}

async function evolvePollenToRookie(page: Page, source: RookieSource): Promise<void> {
  if (source === 'cinderlyn') {
    await page.getByTestId('environment-exposure-environment.warm_lamp').click();
    await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
      'offered',
      { timeout: 5_000 },
    );
    await page.getByTestId('environment-exposure-environment.warm_lamp').click();
    await expect(page.getByTestId('cinderlyn-resonance-state')).toHaveText('Selected');
    await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Cinderlyn');
  } else {
    await page.getByTestId('environment-exposure-environment.shallow_water').click();
    await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
      'offered',
      { timeout: 5_000 },
    );
    await page.getByTestId('environment-exposure-environment.supervised_exploration').click();
    await page.getByTestId('environment-exposure-environment.shallow_water').click();
    await page.getByTestId('train-training.pulse_focus').click();
    await expect(page.getByTestId('mirebit-resonance-state')).toHaveText('Selected');
    await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Mirebit');
  }
  await page.getByTestId('evolve-partner').click();
  await expect(page.getByTestId('partner-display-name')).toHaveText(
    source === 'cinderlyn' ? 'Cinderlyn' : 'Mirebit',
  );
}

async function establishRecoveryHistory(page: Page): Promise<void> {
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
}

async function completeRookiePractice(page: Page, source: RookieSource): Promise<number> {
  await page.goto('/battle');
  if (source === 'cinderlyn') {
    await page.getByTestId('strategy-down-technique.cinderlyn.ember_relay').click();
    await expect(page.getByTestId('combat-loadout-revision')).toContainText('Revision 1');
  }
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-battle-result')).toContainText('Practice complete', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 3');
  const unlockKey =
    source === 'cinderlyn' ? 'technique.cinderlyn.relay_pounce' : 'technique.mirebit.silt_echo';
  await page.getByTestId(`toggle-technique-${unlockKey}`).click();
  const revision = source === 'cinderlyn' ? 2 : 1;
  await expect(page.getByTestId('combat-loadout-revision')).toContainText(`Revision ${revision}`);
  return revision;
}

for (const source of ['cinderlyn', 'mirebit'] as const) {
  test(`selects shared Veilwing from ${source} over the ready recovery fallback`, async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const username = `veil_${source}_${Date.now().toString(36)}`;
    const petId = await registerAndReachPollen(page, username, source);
    await evolvePollenToRookie(page, source);
    await expect(page.getByTestId('pet-id')).toHaveText(petId);

    await establishRecoveryHistory(page);
    const rookieLoadoutRevision = await completeRookiePractice(page, source);

    await page.goto('/habitat');
    await page.getByTestId('environment-exposure-environment.low_light_listening_post').click();
    await page.getByTestId('train-training.threat_identification').click();

    await expect(page.getByTestId('champion-readiness')).toBeVisible();
    await expect(page.getByTestId('champion-level-progress')).toHaveText('3 / 5');
    await expect(page.getByTestId('champion-practice-progress')).toHaveText('1 / 5');
    await expect(page.getByTestId('champion-training-progress')).toHaveText('1 / 3');
    await expect(page.getByTestId('champion-identity-progress')).toContainText('/ 20%');
    await expect(page.getByTestId('champion-health-progress')).toHaveText('Healthy');
    await expect(page.getByTestId('evolution-readiness')).toHaveText('Ready to evolve');
    await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Veilwing');
    await page.getByTestId('evolve-partner').click();

    await expect(page.getByTestId('partner-display-name')).toHaveText('Veilwing');
    await expect(page.getByTestId('pet-id')).toHaveText(petId);
    await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(4);
    await expect(page.getByTestId('evolution-decision-history')).toContainText('Veilwing');

    await page.goto('/battle');
    await expect(page.getByTestId('combat-loadout-revision')).toContainText(
      `Revision ${rookieLoadoutRevision + 1}`,
    );
    await expect(page.locator('[data-testid^="known-technique-"]')).toHaveCount(5);
    await expect(page.getByTestId('combat-loadout-slot-1')).toContainText('Quiet Eclipse');
    await expect(page.getByTestId('combat-loadout-slot-2')).toContainText('Crescent Intercept');
    await expect(page.getByTestId('combat-strategy-order').locator('li').first()).toContainText(
      'Quiet Eclipse',
    );
    const rookieBattleId = await page.getByTestId('practice-battle-id').textContent();
    await page.getByTestId('start-practice-battle').click();
    await expect(page.getByTestId('practice-battle-id')).not.toHaveText(rookieBattleId ?? '', {
      timeout: 10_000,
    });
    await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 4');

    await page.goto('/journal');
    await expect(page.getByTestId('species-journal').locator('article')).toHaveCount(4);
    await expect(page.getByTestId('species-journal-entry-species.veilwing')).toContainText(
      'Veilwing',
    );
    await page.getByTestId('journal-tab-techniques').click();
    await expect(page.getByTestId('technique-journal').locator('article')).toHaveCount(5);
    await expect(
      page.getByTestId('technique-journal-entry-technique.veilwing.quiet_eclipse'),
    ).toContainText('Equipped');
    await expect(
      page.getByTestId('technique-journal-entry-technique.veilwing.crescent_intercept'),
    ).toContainText('Equipped');
  });
}
