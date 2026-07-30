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
  'training.restorative_weaving': 'training_program.normal',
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
  await page.evaluate(
    ({ grade, timeoutMilliseconds }) =>
      new Promise<void>((resolve, reject) => {
        const startedAt = performance.now();

        const stopAtDesiredGrade = () => {
          const marker = document.querySelector<HTMLElement>('[data-testid="training-marker"]');
          const zone = document.querySelector<HTMLElement>(
            grade === 'excellent'
              ? '[data-testid="training-excellent-zone"]'
              : '[data-testid="training-good-zone"]',
          );
          const stop = document.querySelector<HTMLButtonElement>('[data-testid="training-stop"]');

          if (marker && zone && stop && !stop.disabled) {
            const markerBox = marker.getBoundingClientRect();
            const zoneBox = zone.getBoundingClientRect();
            const markerCenter = markerBox.left + markerBox.width / 2;
            const zoneCenter = zoneBox.left + zoneBox.width / 2;
            const zoneRadius = zoneBox.width / 2;
            const distance = Math.abs(markerCenter - zoneCenter);
            const safelyInsideExcellent = distance <= Math.max(1, zoneRadius * 0.9);
            const safelyOutsideGood = distance >= zoneRadius + Math.max(4, zoneRadius * 0.15);

            if (
              (grade === 'excellent' && safelyInsideExcellent) ||
              (grade === 'basic' && safelyOutsideGood)
            ) {
              stop.click();
              resolve();
              return;
            }
          }

          if (performance.now() - startedAt >= timeoutMilliseconds) {
            reject(new Error(`Training marker did not reach the ${grade} target in time.`));
            return;
          }

          requestAnimationFrame(stopAtDesiredGrade);
        };

        requestAnimationFrame(stopAtDesiredGrade);
      }),
    { grade: desiredGrade, timeoutMilliseconds: 20_000 },
  );
  await expect(page.getByTestId('training-result')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('training-result-grade')).toContainText(
    desiredGrade === 'excellent' ? 'Excellent' : 'Basic',
  );
}

export async function establishExtremeTrainingCondition(page: Page): Promise<void> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    await performTraining(page, 'training.overclock_sprint', 'basic');
    if ((await page.getByTestId('partner-health-status').textContent()) === 'condition') return;
  }
  await expect(page.getByTestId('partner-health-status')).toHaveText('condition');
}
