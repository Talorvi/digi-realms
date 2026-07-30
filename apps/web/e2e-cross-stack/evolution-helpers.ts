import { expect, type Page } from '@playwright/test';

export async function waitForAutomaticEvolution(
  page: Page,
  expectedDisplayName: string,
  timeout = 45_000,
): Promise<void> {
  await expect(page.getByTestId('partner-display-name')).toHaveText(expectedDisplayName, {
    timeout,
  });
}
