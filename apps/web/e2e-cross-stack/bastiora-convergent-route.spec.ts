import { expect, test, type Page } from '@playwright/test';

type BastioraSource = 'rampartusk' | 'veilwing' | 'skyribbon';

const expectedSourceNames: Record<BastioraSource, string> = {
  rampartusk: 'Rampartusk',
  veilwing: 'Veilwing',
  skyribbon: 'Skyribbon',
};

const expectedInheritedTechniques: Record<BastioraSource, string> = {
  rampartusk: 'Guardian Bulwark',
  veilwing: 'Silent Perimeter',
  skyribbon: 'Tailwind Corridor',
};

async function registerAndReachPollen(
  page: Page,
  username: string,
  source: BastioraSource,
): Promise<string> {
  await page.goto('/onboarding');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Display name').fill('Convergent Guardian');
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
  if (source !== 'skyribbon' && eventStatus === 'offered') {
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

async function evolvePollenToRookie(page: Page, source: BastioraSource): Promise<void> {
  if (source === 'skyribbon') {
    await page.getByTestId('environment-exposure-environment.shallow_water').click();
    await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
      'offered',
      { timeout: 5_000 },
    );
    await page.getByTestId('environment-exposure-environment.supervised_exploration').click();
    await page.getByTestId('environment-exposure-environment.shallow_water').click();
    await page.getByTestId('train-training.pulse_focus').click();
    await expect(page.getByTestId('mirebit-resonance-state')).toHaveText('Selected');
    await page.getByTestId('evolve-partner').click();
    await expect(page.getByTestId('partner-display-name')).toHaveText('Mirebit');
    return;
  }

  await page.getByTestId('environment-exposure-environment.warm_lamp').click();
  await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
    'offered',
    { timeout: 5_000 },
  );
  await page.getByTestId('environment-exposure-environment.warm_lamp').click();
  await expect(page.getByTestId('cinderlyn-resonance-state')).toHaveText('Selected');
  await page.getByTestId('evolve-partner').click();
  await expect(page.getByTestId('partner-display-name')).toHaveText('Cinderlyn');
}

async function completeRookiePractice(page: Page, source: BastioraSource): Promise<void> {
  await page.goto('/battle');
  if (source !== 'skyribbon') {
    await page.getByTestId('strategy-down-technique.cinderlyn.ember_relay').click();
  }
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-battle-result')).toContainText('Practice complete', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 3');
  const unlockKey =
    source === 'skyribbon' ? 'technique.mirebit.silt_echo' : 'technique.cinderlyn.relay_pounce';
  await page.getByTestId(`toggle-technique-${unlockKey}`).click();
}

async function evolveRookieToChampion(page: Page, source: BastioraSource): Promise<void> {
  await page.goto('/habitat');
  if (source === 'rampartusk') {
    await page.getByTestId('train-training.guardian_intercept').click();
  } else if (source === 'veilwing') {
    await page.getByTestId('environment-exposure-environment.low_light_listening_post').click();
    await page.getByTestId('train-training.threat_identification').click();
  } else {
    await page.getByTestId('feed-food.light_explorer_meal').click();
    await page.getByTestId('train-training.crosswind_balance').click();
    await page.getByTestId('environment-exposure-environment.open_air_current').click();
  }

  await expect(page.getByTestId('evolution-readiness')).toHaveText('Ready to evolve');
  await expect(page.getByTestId('evolve-partner')).toHaveText(
    `Evolve into ${expectedSourceNames[source]}`,
  );
  await page.getByTestId('evolve-partner').click();
  await expect(page.getByTestId('partner-display-name')).toHaveText(expectedSourceNames[source]);
}

async function completeChampionPractice(page: Page): Promise<void> {
  await page.goto('/battle');
  await page.getByTestId('start-practice-battle').click();
  await expect(page.getByTestId('practice-battle-result')).toContainText('Practice complete', {
    timeout: 10_000,
  });
  await expect(page.getByTestId('practice-progression-reward')).toContainText('Level 4');
}

for (const source of ['rampartusk', 'veilwing', 'skyribbon'] as const) {
  test(`evolves ${source} into Bastiora with a distinct inherited route package`, async ({
    page,
  }) => {
    test.setTimeout(150_000);
    const username = `bast_${source}_${Date.now().toString(36)}`;
    const petId = await registerAndReachPollen(page, username, source);
    await evolvePollenToRookie(page, source);
    await completeRookiePractice(page, source);
    await evolveRookieToChampion(page, source);
    await expect(page.getByTestId('pet-id')).toHaveText(petId);
    await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(4);

    await completeChampionPractice(page);
    await page.goto('/habitat');
    await page.getByTestId('train-training.perimeter_coordination').click();
    await page
      .getByTestId('environment-exposure-environment.settlement_evacuation_corridor')
      .click();

    await expect(page.getByRole('heading', { name: 'Bastiora stabilization' })).toBeVisible();
    await expect(page.getByTestId('ultimate-readiness')).toBeVisible();
    await expect(page.getByTestId('ultimate-level-progress')).toHaveText('4 / 5');
    await expect(page.getByTestId('ultimate-practice-progress')).toHaveText('1 / 8');
    await expect(page.getByTestId('ultimate-training-progress')).toHaveText('1 / 3');
    await expect(page.getByTestId('ultimate-route-mastery-progress')).toContainText('/ 3');
    await expect(page.getByTestId('ultimate-environment-progress')).toHaveText('1 / 2');
    await expect(page.getByTestId('ultimate-bond-progress')).toContainText('/ 40%');
    await expect(page.getByTestId('ultimate-health-progress')).toHaveText('Healthy');
    await expect(page.getByTestId('ultimate-inheritance-technique')).toHaveText(
      expectedInheritedTechniques[source],
    );
    await expect(page.getByTestId('evolution-readiness')).toHaveText('Ready to evolve');
    await expect(page.getByTestId('evolve-partner')).toHaveText('Evolve into Bastiora');
    await page.getByTestId('evolve-partner').click();

    await expect(page.getByTestId('partner-display-name')).toHaveText('Bastiora');
    await expect(page.getByTestId('pet-id')).toHaveText(petId);
    await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(5);
    await expect(page.getByTestId('evolution-decision-history')).toContainText('Bastiora');

    await page.goto('/battle');
    await expect(page.locator('[data-testid^="known-technique-"]')).toHaveCount(8);
    await expect(page.getByTestId('combat-loadout-slot-1')).toContainText('Interception Lattice');
    await expect(page.getByTestId('combat-loadout-slot-2')).toContainText('Route Counterpulse');
    await expect(page.getByTestId('combat-loadout-slot-3')).toContainText(
      expectedInheritedTechniques[source],
    );
    await expect(page.getByTestId('combat-strategy-order')).toContainText(
      expectedInheritedTechniques[source],
    );
    const championBattleId = await page.getByTestId('practice-battle-id').textContent();
    await page.getByTestId('start-practice-battle').click();
    await expect(page.getByTestId('practice-battle-id')).not.toHaveText(championBattleId ?? '', {
      timeout: 10_000,
    });

    await page.goto('/journal');
    await expect(page.getByTestId('species-journal').locator('article')).toHaveCount(5);
    await expect(page.getByTestId('species-journal-entry-species.bastiora')).toContainText(
      'Bastiora',
    );
    await page.getByTestId('journal-tab-techniques').click();
    await expect(page.getByTestId('technique-journal').locator('article')).toHaveCount(8);
    await expect(
      page.getByTestId(
        `technique-journal-entry-${
          source === 'rampartusk'
            ? 'technique.bastiora.guardian_bulwark'
            : source === 'veilwing'
              ? 'technique.bastiora.silent_perimeter'
              : 'technique.bastiora.tailwind_corridor'
        }`,
      ),
    ).toContainText('Equipped');
  });
}
