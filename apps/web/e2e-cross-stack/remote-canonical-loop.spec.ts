import { expect, test } from '@playwright/test';

import { establishTerrariumExposure } from './terrarium-helpers';
import { performTraining } from './training-helpers';

test.skip(
  process.env.DIGITAL_REALMS_REMOTE_CANONICAL_LOOP !== 'true',
  'Canonical incubation runs only when explicitly enabled against shared staging.',
);

test('completes the canonical Vercel to Maincloud growth loop', async ({ page }) => {
  test.setTimeout(38 * 60 * 1000);
  const username = `g3_${Date.now().toString(36)}`;
  console.info(`Canonical staging player: ${username}`);

  await page.goto('/habitat');
  await expect(page).toHaveURL(/\/onboarding$/, { timeout: 30_000 });
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('G3 Growth Signal');
  await page.getByRole('button', { name: 'Create profile' }).click();

  await expect(page).toHaveURL(/\/starter$/, { timeout: 20_000 });
  await page.getByRole('button', { name: 'Choose Pulseglass Egg' }).click();
  await expect(page).toHaveURL(/\/habitat$/, { timeout: 20_000 });
  await expect(page.getByTestId('incubating-egg')).toBeVisible();

  const eggId = await page.getByTestId('egg-id').textContent();
  expect(eggId).toMatch(/^[0-9a-f-]{36}$/);
  const initialCountdownText = await page.getByTestId('egg-countdown').textContent();
  const initialCountdown = Number(initialCountdownText?.replace(/\D/g, ''));
  expect(initialCountdown).toBeGreaterThan(0);
  expect(initialCountdown).toBeLessThanOrEqual(620);

  await page.getByRole('button', { name: 'Answer the First Pulse' }).click();
  await expect(page.getByTestId('egg-acknowledgement')).toHaveText('Complete');
  await expect(page.getByRole('button', { name: 'Hatch Blinkseed' })).toBeHidden();

  await page.reload();
  await expect(page.getByTestId('egg-id')).toHaveText(eggId ?? '', { timeout: 30_000 });
  await expect(page.getByTestId('egg-acknowledgement')).toHaveText('Complete');

  await expect(page.getByRole('button', { name: 'Hatch Blinkseed' })).toBeVisible({
    timeout: (initialCountdown + 30) * 1000,
  });
  await page.getByRole('button', { name: 'Hatch Blinkseed' }).click();

  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 30_000 });
  const petId = await page.getByTestId('pet-id').textContent();
  expect(petId).toMatch(/^[0-9a-f-]{36}$/);
  await expect(page.getByTestId('partner-bond-level')).toHaveText('Familiar');
  await expect(page.getByTestId('partner-bond-experience')).toHaveText('0 bond experience');
  await expect(page.getByTestId('personality-state')).toHaveText('Signals forming');
  await expect(page.getByTestId('personality-primary')).toHaveText('No stable label yet');
  await expect(page.getByTestId('personality-event-count')).toHaveText('0');
  const beforeCareRevision = Number(await page.getByTestId('partner-state-revision').textContent());

  await page.getByTestId('feed-food.balanced_meal').click();
  await expect(page.getByTestId('partner-state-revision')).toHaveText(
    String(beforeCareRevision + 1),
  );
  await expect(page.getByTestId('care-evidence-lifetime-count')).toHaveText('1');
  await expect(page.getByTestId('care-evidence-actions-this-form')).toHaveText('1');
  await expect(page.getByTestId('care-evidence-food')).toHaveText('1');
  await expect(page.getByTestId('care-evidence-last-action')).toHaveText('food.balanced_meal');

  await page.reload();
  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
  await expect(page.getByTestId('partner-display-name')).toHaveText('Blinkseed');
  await expect(page.getByTestId('partner-bond-level')).toHaveText('Familiar');
  await expect(page.getByTestId('partner-bond-experience')).toHaveText('0 bond experience');
  await expect(page.getByTestId('personality-state')).toHaveText('Signals forming');
  await expect(page.getByTestId('personality-event-count')).toHaveText('0');
  await expect(page.getByTestId('care-evidence-lifetime-count')).toHaveText('1');
  await expect(page.getByTestId('care-evidence-actions-this-form')).toHaveText('1');
  expect(Number(await page.getByTestId('partner-state-revision').textContent())).toBeGreaterThan(
    beforeCareRevision,
  );

  const growthCountdownText = await page.getByTestId('evolution-countdown').textContent();
  const growthCountdown = Number(growthCountdownText?.replace(/\D/g, ''));
  expect(growthCountdown).toBeGreaterThan(0);
  expect(growthCountdown).toBeLessThanOrEqual(620);

  const beforeEvolutionRevision = Number(
    await page.getByTestId('partner-state-revision').textContent(),
  );
  await expect(page.getByTestId('automatic-evolution-window')).toBeVisible();
  await expect(page.getByTestId('evolve-partner')).toHaveCount(0);
  await expect(page.getByTestId('partner-display-name')).toHaveText('Pollen', {
    timeout: (growthCountdown + 30) * 1000,
  });
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
  await expect(page.getByTestId('partner-state-revision')).toHaveText(
    String(beforeEvolutionRevision + 1),
  );
  await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(2);
  await expect(page.getByTestId('care-evidence-lifetime-count')).toHaveText('1');
  await expect(page.getByTestId('care-evidence-actions-this-form')).toHaveText('0');
  await expect(page.getByTestId('partner-bond-level')).toHaveText('Familiar');
  await expect(page.getByTestId('partner-bond-experience')).toHaveText('100 bond experience');
  await expect(page.getByTestId('partner-bond-next')).toContainText('100 / 250 toward Trusted');
  await expect(page.getByTestId('partner-bond-last-event')).toContainText('bond.memory.evolution');
  await expect(page.getByTestId('personality-state')).toHaveText('Signals forming');
  await expect(page.getByTestId('personality-event-count')).toHaveText('0');
  await expect(page.getByTestId('partner-environment-summary')).toBeVisible();
  await expect(page.getByTestId('environment-state')).toHaveText('Environment unknown');
  await expect(page.getByTestId('environment-primary')).toHaveText('No stable affinity yet');
  await expect(page.getByTestId('environment-event-count')).toHaveText('0');
  await expect(page.getByTestId('care-call-card')).toBeVisible();
  await expect(page.locator('[data-testid^="care-call-care_call."]')).toHaveCount(2);
  await expect(page.getByTestId('care-call-status-care_call.pollen.first_reply')).toHaveText(
    'offered',
  );
  await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
    'scheduled',
  );
  await expect(page.getByTestId('cinderlyn-readiness')).toBeVisible();
  await expect(page.getByTestId('cinderlyn-resonance-state')).toHaveText('Signal forming');
  await expect(page.getByTestId('cinderlyn-care-call-progress')).toHaveText('0 / 2');
  const cinderlynCountdownText = await page.getByTestId('cinderlyn-maturity').textContent();
  const cinderlynCountdown = Number(cinderlynCountdownText?.replace(/\D/g, ''));
  expect(cinderlynCountdown).toBeGreaterThan(0);
  expect(cinderlynCountdown).toBeLessThanOrEqual(620);

  await expect(page.getByTestId('random-event-card')).toBeVisible({ timeout: 30_000 });
  const randomEventTitle = await page.getByTestId('random-event-title').textContent();
  const randomEventStatusBeforeReload = await page.getByTestId('random-event-status').textContent();
  expect(randomEventTitle).not.toBeNull();
  expect(randomEventStatusBeforeReload).toMatch(/offered|resolved|expired/);

  await page.reload();
  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
  await expect(page.getByTestId('partner-display-name')).toHaveText('Pollen');
  await expect(page.getByTestId('random-event-card')).toBeVisible();
  await expect(page.getByTestId('random-event-title')).toHaveText(randomEventTitle ?? '');
  await expect(page.getByTestId('random-event-status')).toHaveText(
    randomEventStatusBeforeReload ?? '',
  );

  if (randomEventStatusBeforeReload === 'offered') {
    const eventChoices = page.locator('[data-testid^="random-event-choice-"]');
    await expect(eventChoices).toHaveCount(2);
    await eventChoices.first().click();
    await expect(page.getByTestId('random-event-status')).toHaveText(/resolved|expired/);
  }
  await expect(page.getByTestId('random-event-selected-choice')).toBeVisible();
  const appliedOutcomes = page.getByTestId('random-event-outcomes').locator('li');
  const appliedOutcomeCount = await appliedOutcomes.count();
  expect(appliedOutcomeCount).toBeGreaterThan(0);

  await page.reload();
  await expect(page.getByTestId('random-event-card')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('random-event-title')).toHaveText(randomEventTitle ?? '');
  await expect(page.getByTestId('random-event-status')).toHaveText(/resolved|expired/);
  await expect(page.getByTestId('random-event-outcomes').locator('li')).toHaveCount(
    appliedOutcomeCount,
  );
  await page.getByTestId('dismiss-random-event').click();
  await expect(page.getByTestId('random-event-card')).toBeHidden();
  await page.reload();
  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('random-event-card')).toBeHidden();
  await expect(page.getByTestId('recent-random-event-outcomes').locator('li')).toHaveCount(
    appliedOutcomeCount,
  );
  const personalityEventCountAfterEvent = Number(
    await page.getByTestId('personality-event-count').textContent(),
  );
  expect(personalityEventCountAfterEvent).toBeGreaterThanOrEqual(0);

  await establishTerrariumExposure(page, 'environment.warm_lamp');
  await expect(page.getByTestId('environment-state')).toHaveText('Affinity emerging');
  await expect(page.getByTestId('environment-event-count')).toHaveText('1');
  await expect(page.getByTestId('care-evidence-lifetime-count')).toHaveText('1');
  await expect(page.getByTestId('care-call-status-care_call.pollen.first_reply')).toHaveText(
    'resolved',
  );
  await expect(page.getByTestId('cinderlyn-care-call-progress')).toHaveText('1 / 2');
  await expect(page.getByTestId('cinderlyn-resonance-state')).toHaveText('Signal responding');
  await expect(page.getByTestId('partner-bond-experience')).toHaveText('150 bond experience');
  await expect(page.getByTestId('partner-bond-last-event')).toContainText(
    'bond.care_call.timely_response',
  );
  await establishTerrariumExposure(page, 'environment.warm_lamp');
  await expect(page.getByTestId('environment-state')).toHaveText('Stable affinity');
  await expect(page.getByTestId('environment-primary')).toHaveText('Warm-attuned');
  await expect(page.getByTestId('environment-secondary')).toHaveText('Not stable yet');
  await expect(page.getByTestId('environment-event-count')).toHaveText('2');
  await expect(page.getByTestId('environment-revision')).toHaveText('2');
  await expect(page.getByTestId('environment-last-exposure')).toHaveText('Study a warm lamp');
  await expect(page.getByTestId('care-evidence-lifetime-count')).toHaveText('1');
  await expect(page.getByTestId('partner-bond-experience')).toHaveText('150 bond experience');

  await performTraining(page, 'training.pulse_focus');
  await expect(page.getByTestId('care-evidence-lifetime-count')).toHaveText('2');
  await expect(page.getByTestId('care-evidence-actions-this-form')).toHaveText('1');
  await expect(page.getByTestId('care-evidence-training')).toHaveText('1');
  await expect(page.getByTestId('care-evidence-last-action')).toHaveText('training_program.calm');
  await expect(page.getByTestId('partner-bond-experience')).toHaveText('150 bond experience');
  await expect(page.getByTestId('personality-event-count')).toHaveText(
    String(personalityEventCountAfterEvent + 1),
  );
  await expect(page.getByTestId('personality-last-impulse')).toHaveText('Focused repetition');

  await performTraining(page, 'training.pulse_focus');
  await expect(page.getByTestId('care-evidence-lifetime-count')).toHaveText('3');
  await expect(page.getByTestId('care-evidence-actions-this-form')).toHaveText('2');
  await expect(page.getByTestId('care-evidence-training')).toHaveText('2');
  await expect(page.getByTestId('partner-bond-experience')).toHaveText('150 bond experience');
  await expect(page.getByTestId('personality-state')).toHaveText('Stable pattern');
  await expect(page.getByTestId('personality-event-count')).toHaveText(
    String(personalityEventCountAfterEvent + 2),
  );
  const finalPersonalityPrimary = await page.getByTestId('personality-primary').textContent();
  const finalPersonalitySecondary = await page.getByTestId('personality-secondary').textContent();
  expect(finalPersonalityPrimary).not.toBeNull();
  expect(finalPersonalityPrimary).not.toBe('No stable label yet');
  expect(finalPersonalitySecondary).not.toBeNull();

  await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
    'offered',
    { timeout: 330_000 },
  );
  await page.getByTestId('feed-food.balanced_meal').click();
  await expect(page.getByTestId('care-evidence-lifetime-count')).toHaveText('4');
  await expect(page.getByTestId('care-evidence-actions-this-form')).toHaveText('3');
  await expect(page.getByTestId('care-evidence-food')).toHaveText('1');
  await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
    'resolved',
  );
  await expect(page.getByTestId('cinderlyn-care-call-progress')).toHaveText('2 / 2');
  await expect(page.getByTestId('cinderlyn-resonance-state')).toHaveText('Recognized');
  await expect(page.getByTestId('partner-bond-experience')).toHaveText('200 bond experience');
  await expect(page.getByTestId('partner-bond-last-event')).toContainText(
    'bond.care_call.timely_response',
  );
  await expect(page.getByTestId('cinderlyn-maturity')).toHaveText('Mature', {
    timeout: (cinderlynCountdown + 30) * 1000,
  });

  await page.reload();
  await expect(page.getByTestId('active-partner')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('pet-id')).toHaveText(petId ?? '');
  await expect(page.getByTestId('partner-display-name')).toHaveText('Pollen');
  await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(2);
  await expect(page.getByTestId('care-evidence-lifetime-count')).toHaveText('4');
  await expect(page.getByTestId('care-evidence-actions-this-form')).toHaveText('3');
  await expect(page.getByTestId('care-evidence-training')).toHaveText('2');
  await expect(page.getByTestId('care-evidence-food')).toHaveText('1');
  await expect(page.getByTestId('partner-bond-level')).toHaveText('Familiar');
  await expect(page.getByTestId('partner-bond-experience')).toHaveText('200 bond experience');
  await expect(page.getByTestId('partner-bond-last-event')).toContainText(
    'bond.care_call.timely_response',
  );
  await expect(page.getByTestId('care-call-status-care_call.pollen.first_reply')).toHaveText(
    'resolved',
  );
  await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
    'resolved',
  );
  await expect(page.getByTestId('cinderlyn-care-call-progress')).toHaveText('2 / 2');
  await expect(page.getByTestId('cinderlyn-resonance-state')).toHaveText('Recognized');
  await expect(page.getByTestId('cinderlyn-maturity')).toHaveText('Mature');
  await expect(page.getByTestId('personality-state')).toHaveText('Stable pattern');
  await expect(page.getByTestId('personality-primary')).toHaveText(finalPersonalityPrimary ?? '');
  await expect(page.getByTestId('personality-secondary')).toHaveText(
    finalPersonalitySecondary ?? '',
  );
  await expect(page.getByTestId('personality-event-count')).toHaveText(
    String(personalityEventCountAfterEvent + 2),
  );
  await expect(page.getByTestId('personality-last-impulse')).toHaveText('Focused repetition');
  await expect(page.getByTestId('environment-state')).toHaveText('Stable affinity');
  await expect(page.getByTestId('environment-primary')).toHaveText('Warm-attuned');
  await expect(page.getByTestId('environment-event-count')).toHaveText('2');
  await expect(page.getByTestId('environment-revision')).toHaveText('2');
});
