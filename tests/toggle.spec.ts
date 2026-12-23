import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const email = (page: Page) => page.getByRole('switch', { name: 'Notifikasi email' });
const pretendFailure = (page: Page) => page.getByRole('checkbox', { name: 'Pura-pura server gagal' });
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

test('quick on and off flips at once, with no saving noise', async ({ page }) => {
  for (const expected of ['true', 'false', 'true', 'false']) {
    await email(page).click();
    await expect(email(page)).toHaveAttribute('aria-checked', expected);
    // read once, without retrying: a message that disappears later must still fail this
    expect(await email(page).getAttribute('aria-busy')).toBe('true');
    expect(await status(page, 0).textContent()).toBe('');
    expect(await email(page).locator('.knob').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
  }
  await expect(email(page)).toHaveAttribute('aria-busy', 'false', { timeout: 4000 });
  await expect(email(page)).toHaveAttribute('aria-checked', 'false');
});

test('saving works unless the visitor asks for a failure', async ({ page }) => {
  await expect(pretendFailure(page)).not.toBeChecked();
  await pretendFailure(page).check();
  await email(page).click();
  await expect(email(page)).toHaveAttribute('aria-checked', 'true');
  await expect(status(page, 0)).toContainText('Gagal menyimpan');
  await expect(email(page)).toHaveAttribute('aria-checked', 'false');

  await pretendFailure(page).uncheck();
  await email(page).click();
  await expect(status(page, 0)).toHaveText('');
  await expect(email(page)).toHaveAttribute('aria-busy', 'false', { timeout: 4000 });
  await expect(email(page)).toHaveAttribute('aria-checked', 'true');
});

test('drag decides the side, and does not count as an extra tap', async ({ page }) => {
  await drag(page, 24);
  await expect(email(page)).toHaveAttribute('aria-checked', 'true');
  await drag(page, -24);
  await expect(email(page)).toHaveAttribute('aria-checked', 'false');
  await drag(page, 7);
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

test('reduced motion stops the sliding', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await email(page).click();
  const duration = await email(page).locator('.knob').evaluate(el => getComputedStyle(el).transitionDuration);
  expect(duration).toBe('0s');
});

test('no accessibility violations', async ({ page }) => {
  await email(page).click();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
