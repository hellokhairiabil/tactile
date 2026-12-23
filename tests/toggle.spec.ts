import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const email = (page: Page) => page.getByRole('switch', { name: 'Notifikasi email' });
const sync = (page: Page) => page.getByRole('switch', { name: 'Sinkronisasi (server gagal)' });
const status = (page: Page, index: number) => page.locator('pamer-toggle').nth(index).getByRole('status');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.locator('pamer-toggle.hydrated').first().waitFor();
});

async function drag(page: Page, dx: number) {
  await email(page).scrollIntoViewIfNeeded();
  const box = (await email(page).locator('.knob').boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y, { steps: 4 });
  await page.waitForTimeout(150);
  await page.mouse.up();
}

test('tap flips at once, shows saving, then settles', async ({ page }) => {
  await email(page).click();
  await expect(email(page)).toHaveAttribute('aria-checked', 'true');
  await expect(status(page, 0)).toHaveText('Menyimpan…');
  await expect(status(page, 0)).toHaveText('');
  await expect(email(page)).toHaveAttribute('aria-checked', 'true');
});

test('goes back and says why when saving fails', async ({ page }) => {
  await sync(page).click();
  await expect(sync(page)).toHaveAttribute('aria-checked', 'true');
  await expect(status(page, 1)).toContainText('Gagal menyimpan');
  await expect(sync(page)).toHaveAttribute('aria-checked', 'false');
});

test('drag decides the side, and does not count as an extra tap', async ({ page }) => {
  await drag(page, 24);
  await expect(email(page)).toHaveAttribute('aria-checked', 'true');
  await drag(page, -24);
  await expect(email(page)).toHaveAttribute('aria-checked', 'false');
  await drag(page, 7);
  await expect(email(page)).toHaveAttribute('aria-checked', 'false');
});

test('can be flipped back while still saving', async ({ page }) => {
  await email(page).click();
  await email(page).click();
  await expect(email(page)).toHaveAttribute('aria-checked', 'false');
  await expect(status(page, 0)).toHaveText('', { timeout: 4000 });
  await expect(email(page)).toHaveAttribute('aria-checked', 'false');
});

test('keyboard works, also right after a drag', async ({ page }) => {
  await drag(page, 24);
  await email(page).focus();
  await page.keyboard.press('Space');
  await expect(email(page)).toHaveAttribute('aria-checked', 'false');
  await page.keyboard.press('Enter');
  await expect(email(page)).toHaveAttribute('aria-checked', 'true');
});

test('reduced motion stops the sliding and the spinner', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await email(page).click();
  const style = await email(page).locator('.knob').evaluate(el => {
    const s = getComputedStyle(el);
    return [s.transitionDuration, s.animationName];
  });
  expect(style).toEqual(['0s', 'none']);
});

test('no accessibility violations', async ({ page }) => {
  await email(page).click();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
