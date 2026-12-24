import { expect, test } from '@playwright/test';

test('the reference part shows the real component, measured and in every state', async ({ page }) => {
  await page.goto('/button');
  const guide = page.locator('site-guide');
  await expect(guide.locator('.pin')).toHaveCount(4);
  await expect(guide.getByRole('row', { name: 'Area tap' })).toHaveText(/44\s*49\s*59/);

  const faces = (state: string) =>
    guide.locator('.states > div', { hasText: state }).evaluate(row => {
      const look = (el: Element) => getComputedStyle(el.shadowRoot!.querySelector('.face')!).backgroundColor;
      return Array.from(row.querySelectorAll('tac-button'), look);
    });
  const [plain, hovered] = [await faces('Default'), await faces('Hover')];
  hovered.forEach((color, i) => expect(color).not.toBe(plain[i]));

  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    const contrasts = async () => (await guide.locator('.variants figcaption span').allInnerTexts()).map(text => Number(text.replace('Kontras ', '').replace(',', '.')));
    await expect.poll(async () => Math.min(...(await contrasts()))).toBeGreaterThanOrEqual(4.5);
  }
});
