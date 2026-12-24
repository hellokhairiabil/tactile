import { expect, test } from '@playwright/test';

test('in high contrast you still see what is on and what is chosen', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/segmented');
  await page.locator('.knobs tac-toggle.hydrated').first().waitFor();
  const background = (selector: string) => page.locator(selector).first().evaluate(el => getComputedStyle(el).backgroundColor);
  expect(await background('.knobs tac-toggle .knob')).not.toBe(await background('.knobs tac-toggle .track'));
  expect(await background('site-stage tac-segmented .thumb')).not.toBe(await background('site-stage tac-segmented .track'));
});
