import { expect, test, type Page } from '@playwright/test';

import { waitForAutomaticEvolution } from './evolution-helpers';
import { establishTerrariumExposure } from './terrarium-helpers';
import { performTraining } from './training-helpers';

type BastioraSource = 'rampartusk' | 'veilwing' | 'skyribbon';
const continueToMega = process.env.DIGITAL_REALMS_E2E_MEGA === '1';
const failMegaAttempt = process.env.DIGITAL_REALMS_E2E_MEGA_FAILURE === '1';
const megaTestMode = continueToMega || failMegaAttempt;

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

  await expect(page.getByTestId('automatic-evolution-window')).toBeVisible();
  await expect(page.getByTestId('evolve-partner')).toHaveCount(0);
  await expect(page.getByTestId('partner-display-name')).toHaveText('Pollen', { timeout: 15_000 });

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
    await establishTerrariumExposure(page, 'environment.shallow_water');
    await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
      'offered',
      { timeout: 5_000 },
    );
    await establishTerrariumExposure(page, 'environment.supervised_exploration');
    await establishTerrariumExposure(page, 'environment.shallow_water');
    await performTraining(page, 'training.pulse_focus');
    await expect(page.getByTestId('mirebit-resonance-state')).toHaveText('Selected');
    await waitForAutomaticEvolution(page, 'Mirebit');
    return;
  }

  await establishTerrariumExposure(page, 'environment.warm_lamp');
  await expect(page.getByTestId('care-call-status-care_call.pollen.followup_reply')).toHaveText(
    'offered',
    { timeout: 5_000 },
  );
  await establishTerrariumExposure(page, 'environment.warm_lamp');
  await expect(page.getByTestId('cinderlyn-resonance-state')).toHaveText('Selected');
  await waitForAutomaticEvolution(page, 'Cinderlyn');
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
    await performTraining(page, 'training.guardian_intercept');
  } else if (source === 'veilwing') {
    await establishTerrariumExposure(page, 'environment.low_light_listening_post');
    await performTraining(page, 'training.threat_identification');
  } else {
    await page.getByTestId('feed-food.light_explorer_meal').click();
    await performTraining(page, 'training.crosswind_balance');
    await establishTerrariumExposure(page, 'environment.open_air_current');
  }

  await waitForAutomaticEvolution(page, expectedSourceNames[source]);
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
    test.setTimeout(megaTestMode ? 240_000 : 150_000);
    const username = megaTestMode
      ? `mega_a_${source.slice(0, 3)}_${Date.now().toString(36).slice(-7)}`
      : `bast_${source}_${Date.now().toString(36)}`;
    const petId = await registerAndReachPollen(page, username, source);
    await evolvePollenToRookie(page, source);
    await completeRookiePractice(page, source);
    await evolveRookieToChampion(page, source);
    await expect(page.getByTestId('pet-id')).toHaveText(petId);
    await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(4);

    await completeChampionPractice(page);
    await page.goto('/habitat');
    await performTraining(page, 'training.perimeter_coordination');
    await establishTerrariumExposure(page, 'environment.settlement_evacuation_corridor');

    await expect(page.getByTestId('automatic-evolution-window')).toBeVisible();
    await expect(page.getByTestId('current-form-battles')).toContainText('1 / 1');
    await expect(page.getByTestId('evolve-partner')).toHaveCount(0);
    await waitForAutomaticEvolution(page, 'Bastiora');

    await expect(page.getByTestId('pet-id')).toHaveText(petId);
    await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(5);
    await expect(page.getByTestId('evolution-decision-history')).toContainText('Bastiora');

    if (failMegaAttempt && source === 'rampartusk') {
      await expect(page.getByTestId('automatic-evolution-window')).toBeVisible();
      await expect(page.getByTestId('evolve-partner')).toHaveCount(0);
      await expect(page.getByTestId('evolution-window-result')).toBeVisible({ timeout: 120_000 });
      await expect(page.getByTestId('evolution-readiness')).toHaveText('Natural evolution closed');
      await expect(page.getByTestId('partner-display-name')).toHaveText('Bastiora');
      await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(5);
      return;
    }

    if (continueToMega && source === 'rampartusk') {
      await performTraining(page, 'training.perimeter_coordination');
      await establishTerrariumExposure(page, 'environment.settlement_evacuation_corridor');
    }

    await page.goto('/battle');
    await expect
      .poll(() => page.locator('[data-testid^="known-technique-"]').count(), { timeout: 20_000 })
      .toBeGreaterThanOrEqual(10);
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

    if (continueToMega && source === 'rampartusk') {
      await page.goto('/habitat');
      await expect(page.getByTestId('automatic-evolution-window')).toBeVisible();
      await expect(page.getByTestId('current-form-battles')).toContainText('1 / 1');
      await expect(page.getByTestId('evolve-partner')).toHaveCount(0);
      await waitForAutomaticEvolution(page, 'Auralith Sovereign', 120_000);
      await expect(page.getByTestId('pet-id')).toHaveText(petId);
      await expect(page.getByTestId('partner-form-history').locator('li')).toHaveCount(6);
      await expect(page.getByTestId('evolution-decision-history')).toContainText(
        'Auralith Sovereign',
      );
      await page.goto('/battle');
      await expect(page.getByTestId('combat-loadout-slot-1')).toContainText('Worldline Aegis');
      await expect(page.getByTestId('combat-loadout-slot-2')).toContainText('Orbital Counterpulse');
      await page.getByTestId('start-practice-battle').click();
      await expect(page.getByTestId('practice-battle-result')).toContainText('Practice complete', {
        timeout: 10_000,
      });
    }

    await page.goto('/journal');
    await expect(page.getByTestId('species-journal').locator('article')).toHaveCount(
      continueToMega && source === 'rampartusk' ? 6 : 5,
      { timeout: 20_000 },
    );
    await expect(page.getByTestId('species-journal-entry-species.bastiora')).toContainText(
      'Bastiora',
      { timeout: 20_000 },
    );
    if (continueToMega && source === 'rampartusk') {
      await expect(
        page.getByTestId('species-journal-entry-species.auralith_sovereign'),
      ).toContainText('Auralith Sovereign', { timeout: 20_000 });
    }
    await page.getByTestId('journal-tab-techniques').click();
    await expect
      .poll(() => page.getByTestId('technique-journal').locator('article').count(), {
        timeout: 20_000,
      })
      .toBeGreaterThanOrEqual(10);
    const inheritedJournalEntry = page.getByTestId(
      `technique-journal-entry-${
        source === 'rampartusk'
          ? 'technique.bastiora.guardian_bulwark'
          : source === 'veilwing'
            ? 'technique.bastiora.silent_perimeter'
            : 'technique.bastiora.tailwind_corridor'
      }`,
    );
    await expect(inheritedJournalEntry).toContainText(
      continueToMega && source === 'rampartusk' ? 'Known by 1 partner' : 'Equipped',
      { timeout: 20_000 },
    );

    const storageStatePath = process.env.DIGITAL_REALMS_E2E_STORAGE_STATE;
    if (storageStatePath) {
      await page.context().storageState({ path: storageStatePath });
    }
  });
}
