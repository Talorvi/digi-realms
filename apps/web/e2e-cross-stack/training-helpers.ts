import { expect, type Page } from '@playwright/test';

const programByLegacyTrainingKey = Object.freeze({
  'training.pulse_focus': 'training_program.calm',
  'training.pressure_endurance': 'training_program.calm',
  'training.threat_identification': 'training_program.calm',
  'training.signal_chase': 'training_program.normal',
  'training.guardian_intercept': 'training_program.normal',
  'training.rhythm_vent': 'training_program.normal',
  'training.crosswind_balance': 'training_program.normal',
  'training.perimeter_coordination': 'training_program.normal',
  'training.overclock_sprint': 'training_program.extreme',
  'training.controlled_impact': 'training_program.extreme',
  'training.precision_release': 'training_program.extreme',
} as const);

export type LegacyTrainingKey = keyof typeof programByLegacyTrainingKey;
type DesiredTrainingGrade = 'basic' | 'excellent';

export async function performTraining(
  page: Page,
  trainingKey: LegacyTrainingKey,
  desiredGrade: DesiredTrainingGrade = 'excellent',
): Promise<void> {
  const programKey = programByLegacyTrainingKey[trainingKey];
  await page.getByTestId(`train-${programKey}`).click();
  await expect(page.getByTestId('training-minigame')).toBeVisible({ timeout: 10_000 });
  const marker = page.getByTestId('training-marker');
  const goodZone = page.getByTestId('training-good-zone');
  const excellentZone = page.getByTestId('training-excellent-zone');
  const markerInside = async (zone: typeof goodZone): Promise<boolean> => {
    const [markerBox, zoneBox] = await Promise.all([marker.boundingBox(), zone.boundingBox()]);
    if (!markerBox || !zoneBox) return false;
    const markerCenter = markerBox.x + markerBox.width / 2;
    return markerCenter >= zoneBox.x && markerCenter <= zoneBox.x + zoneBox.width;
  };
  const timingExpectation = expect.poll(
    () => markerInside(desiredGrade === 'excellent' ? excellentZone : goodZone),
    {
      timeout: 10_000,
      intervals: [16, 16, 32, 32, 50],
    },
  );
  if (desiredGrade === 'excellent') {
    await timingExpectation.toBe(true);
  } else {
    await timingExpectation.toBe(false);
  }
  await page.getByTestId('training-stop').click();
  await expect(page.getByTestId('training-result')).toBeVisible({ timeout: 10_000 });
}

export async function establishExtremeTrainingCondition(page: Page): Promise<void> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    await performTraining(page, 'training.overclock_sprint', 'basic');
    if ((await page.getByTestId('partner-health-status').textContent()) === 'condition') return;
  }
  await expect(page.getByTestId('partner-health-status')).toHaveText('condition');
}
