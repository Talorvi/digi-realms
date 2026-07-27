import { expect, test, type Page } from '@playwright/test';

import { establishTerrariumExposure } from './terrarium-helpers';

async function registerAndReachCinderlyn(
  page: Page,
  username: string,
  displayName = 'Team Signal Partner',
): Promise<string> {
  await page.goto('/onboarding');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill(displayName);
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
  await page.getByTestId('evolve-partner').click();
  await expect(page.getByTestId('partner-display-name')).toHaveText('Cinderlyn');
  return petId;
}

test('runs a persisted one-versus-six bounded team encounter without touching one-versus-one records', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const petId = await registerAndReachCinderlyn(page, `team_${Date.now().toString(36)}`);

  await page.goto('/battle');
  await expect(page.getByTestId('team-combat-sandbox')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId(`team-partner-${petId}`)).toContainText('selected');
  await page.getByTestId(`team-target-preference-${petId}`).selectOption('highest_health');
  await expect(page.getByTestId('team-computer-count-value')).toHaveText('6');
  const loadoutRevision = await page.getByTestId('combat-loadout-revision').textContent();

  await page.getByTestId('start-team-practice-battle').click();
  await expect(page.getByTestId('team-battle-result')).toContainText('Team practice complete', {
    timeout: 30_000,
  });
  await expect(page.getByTestId('team-battle-result')).toBeVisible();
  await expect(page.getByTestId('team-battle-roster')).toContainText('Signal Drone 06');
  await expect(page.locator('[data-testid^="team-combatant-computer:signal_drone:"]')).toHaveCount(
    6,
  );
  await expect(page.locator('[data-testid^="team-event-target_roll-"]').first()).toBeVisible({
    timeout: 10_000,
  });
  await expect(page.locator('[data-testid^="team-event-battle_finished-"]')).toHaveCount(1);
  await expect(page.getByTestId('combat-loadout-revision')).toHaveText(loadoutRevision ?? '');

  await page.reload();
  await expect(page.getByTestId('team-battle-result')).toContainText('Team practice complete', {
    timeout: 20_000,
  });
  await expect(page.getByTestId('team-battle-roster')).toContainText('Signal Drone 06');
  await expect(page.locator('[data-testid^="team-event-target_roll-"]').first()).toBeVisible();
});

test('requires explicit consent before resolving a caller-scoped player-versus-player team battle', async ({
  browser,
  page: challengerPage,
}) => {
  test.setTimeout(180_000);
  const suffix = Date.now().toString(36);
  const challengerUsername = `pvp_alpha_${suffix}`;
  const opponentUsername = `pvp_beta_${suffix}`;
  const opponentContext = await browser.newContext({
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:4175',
    viewport: challengerPage.viewportSize() ?? undefined,
  });
  const opponentPage = await opponentContext.newPage();

  try {
    const [challengerPetId, opponentPetId] = await Promise.all([
      registerAndReachCinderlyn(challengerPage, challengerUsername, 'Alpha Player'),
      registerAndReachCinderlyn(opponentPage, opponentUsername, 'Beta Player'),
    ]);

    await Promise.all([challengerPage.goto('/battle'), opponentPage.goto('/battle')]);
    await expect(challengerPage.getByTestId('team-pvp-challenges')).toBeVisible({
      timeout: 20_000,
    });
    await expect(opponentPage.getByTestId('team-pvp-challenges')).toBeVisible({
      timeout: 20_000,
    });
    await expect(challengerPage.getByTestId(`team-partner-${challengerPetId}`)).toContainText(
      'selected',
    );
    await expect(opponentPage.getByTestId(`team-partner-${opponentPetId}`)).toContainText(
      'selected',
    );
    await challengerPage
      .getByTestId(`team-target-preference-${challengerPetId}`)
      .selectOption('lowest_id');
    await opponentPage
      .getByTestId(`team-target-preference-${opponentPetId}`)
      .selectOption('highest_health');

    await challengerPage.getByTestId('team-opponent-username').fill(opponentUsername);
    await challengerPage.getByTestId('send-team-challenge').click();
    const declineButton = opponentPage.locator('[data-testid^="decline-team-challenge-"]').first();
    await expect(declineButton).toBeVisible({ timeout: 20_000 });
    const declinedChallenge = declineButton.locator('xpath=ancestor::article[1]');
    await expect(declinedChallenge).toContainText(`@${challengerUsername}`);
    const declinedChallengeTestId = await declinedChallenge.getAttribute('data-testid');
    expect(declinedChallengeTestId).toBeTruthy();
    await declineButton.click();
    await expect(opponentPage.getByTestId(declinedChallengeTestId!)).toContainText('declined', {
      timeout: 20_000,
    });
    await expect(challengerPage.getByTestId('team-battle-result')).toHaveCount(0);
    await expect(opponentPage.getByTestId('team-battle-result')).toHaveCount(0);

    await challengerPage.getByTestId('team-opponent-username').fill(opponentUsername);
    await challengerPage.getByTestId('send-team-challenge').click();
    const cancelButton = challengerPage.locator('[data-testid^="cancel-team-challenge-"]').first();
    await expect(cancelButton).toBeVisible({ timeout: 20_000 });
    const cancelledChallenge = cancelButton.locator('xpath=ancestor::article[1]');
    await expect(cancelledChallenge).toContainText(`@${opponentUsername}`);
    const cancelledChallengeTestId = await cancelledChallenge.getAttribute('data-testid');
    expect(cancelledChallengeTestId).toBeTruthy();
    await cancelButton.click();
    await expect(challengerPage.getByTestId(cancelledChallengeTestId!)).toContainText('cancelled', {
      timeout: 20_000,
    });
    await expect(challengerPage.getByTestId('team-battle-result')).toHaveCount(0);

    await challengerPage.getByTestId('team-opponent-username').fill(opponentUsername);
    await challengerPage.getByTestId('send-team-challenge').click();
    const acceptButton = opponentPage.locator('[data-testid^="accept-team-challenge-"]').first();
    await expect(acceptButton).toBeVisible({ timeout: 20_000 });
    const acceptedChallenge = acceptButton.locator('xpath=ancestor::article[1]');
    await expect(acceptedChallenge).toContainText(`@${challengerUsername}`);
    const acceptedChallengeTestId = await acceptedChallenge.getAttribute('data-testid');
    expect(acceptedChallengeTestId).toBeTruthy();
    await acceptButton.click();
    await expect(opponentPage.getByTestId(acceptedChallengeTestId!)).toContainText('resolved', {
      timeout: 30_000,
    });

    await expect(opponentPage.getByTestId('team-battle-result')).toContainText(
      'PvP battle complete',
      { timeout: 30_000 },
    );
    await expect(challengerPage.getByTestId('team-battle-result')).toContainText(
      'PvP battle complete',
      { timeout: 30_000 },
    );
    await expect(opponentPage.getByTestId('team-battle-roster')).toContainText('Your team');
    await expect(opponentPage.getByTestId('team-battle-roster')).toContainText('Opponent team');
    await expect(
      challengerPage.locator('[data-testid^="team-event-battle_finished-"]'),
    ).toHaveCount(1);
    await expect(opponentPage.locator('[data-testid^="team-event-battle_finished-"]')).toHaveCount(
      1,
    );

    await Promise.all([challengerPage.reload(), opponentPage.reload()]);
    await expect(challengerPage.getByTestId('team-battle-result')).toContainText(
      'PvP battle complete',
      { timeout: 20_000 },
    );
    await expect(opponentPage.getByTestId('team-battle-result')).toContainText(
      'PvP battle complete',
      { timeout: 20_000 },
    );
  } finally {
    await opponentContext.close();
  }
});
