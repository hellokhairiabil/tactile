import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/checkbox');
  await page.locator('tac-checkbox.hydrated').first().waitFor();
});

test('the parent follows its children, and the other way around', async ({ page }) => {
  const box = (name: string) => page.getByRole('checkbox', { name });
  await expect(box('Semua')).toBeChecked({ indeterminate: true });
  await page.locator('tac-checkbox label', { hasText: 'Semua' }).click();
  for (const name of ['Semua', 'Jas hujan', 'Sandal jepit', 'Kresek buat sepatu basah']) await expect(box(name)).toBeChecked();
  await box('Sandal jepit').press(' ');
  await expect(box('Semua')).toBeChecked({ indeterminate: true });
});

test('unchecking halfway retracts the stroke from where it is', async ({ page }) => {
  await page.evaluate(() => document.documentElement.style.setProperty('--tac-speed', '10'));
  const host = page.locator('tac-checkbox', { hasText: 'Sandal jepit' });
  const left = () => host.locator('path').evaluate(el => parseFloat(el.style.strokeDashoffset));
  await host.click();
  await expect.poll(left).toBeLessThan(0.7);
  const halfway = await left();
  expect(halfway).toBeGreaterThan(0);
  await host.click();
  await expect.poll(left).toBeGreaterThan(halfway);
  await expect.poll(left, { timeout: 8000 }).toBe(1);
});
