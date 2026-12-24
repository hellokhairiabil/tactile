import { expect, test, type Page } from '@playwright/test';

const trigger = (page: Page) => page.getByRole('button', { name: 'Aksi' });
const menu = (page: Page) => page.locator('site-stage tac-menu .menu');
const item = (page: Page, name: string) => page.getByRole('menuitem', { name });
const status = (page: Page) => page.locator('site-stage [role=status]');

test.beforeEach(async ({ page }) => {
  await page.goto('/menu');
  await page.locator('site-stage tac-menu.hydrated').waitFor();
});

test('closing halfway through opening turns around from where it is', async ({ page }) => {
  await page.evaluate(() => document.documentElement.style.setProperty('--tac-speed', '10'));
  const opacity = () => menu(page).evaluate(el => Number(getComputedStyle(el).opacity));
  await trigger(page).click();
  await expect.poll(opacity).toBeGreaterThan(0.2);
  await trigger(page).click();
  const turned = await opacity();
  expect(turned).toBeGreaterThan(0.1);
  expect(turned).toBeLessThan(1);
  await expect.poll(opacity).toBeLessThan(turned);
  await trigger(page).click(); // and back again
  await expect(trigger(page)).toHaveAttribute('aria-expanded', 'true');
  await expect.poll(opacity, { timeout: 6000 }).toBe(1);
});

test('press, slide to an item and let go chooses it', async ({ page }) => {
  const from = (await trigger(page).boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await expect(menu(page)).toHaveCSS('scale', '1');
  const to = (await item(page, 'Salin link').boundingBox())!;
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 4 });
  await expect(item(page, 'Salin link')).toBeFocused();
  await page.mouse.up();
  await expect(status(page)).toHaveText('Kamu pilih Salin link.');
  await expect(menu(page)).toBeHidden();
  await expect(trigger(page)).toHaveAttribute('aria-expanded', 'false');
});

test('a double click on an item chooses it once', async ({ page }) => {
  await page.locator('site-stage tac-menu').evaluate(el => el.addEventListener('tacSelect', () => (el.dataset.chosen = `${Number(el.dataset.chosen ?? 0) + 1}`)));
  await trigger(page).click();
  await expect(menu(page)).toHaveCSS('scale', '1');
  await item(page, 'Hapus').dblclick();
  await expect(menu(page)).toBeHidden();
  await expect(page.locator('site-stage tac-menu')).toHaveAttribute('data-chosen', '1');
});

test('works from the keyboard, and a closed menu is out of reach', async ({ page }) => {
  await trigger(page).focus();
  await page.keyboard.press('ArrowDown');
  await expect(item(page, 'Ubah nama…')).toBeFocused();
  await page.keyboard.press('End');
  await expect(item(page, 'Hapus')).toBeFocused();
  await page.keyboard.press('b');
  await expect(item(page, 'Bagikan…')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger(page)).toBeFocused();
  await expect(menu(page)).toBeHidden();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(status(page)).toHaveText('Kamu pilih Salin link.');
  await expect(trigger(page)).toBeFocused();
  await page.keyboard.press('Space');
  await page.keyboard.press('Tab');
  await expect(menu(page)).toBeHidden();
});

test('near the bottom edge it opens upwards and grows from the button', async ({ page }) => {
  await trigger(page).evaluate(el => el.scrollIntoView({ block: 'end', behavior: 'instant' }));
  await trigger(page).click();
  await expect(menu(page)).toHaveAttribute('data-side', 'top');
  const [panel, button] = await Promise.all([menu(page).boundingBox(), trigger(page).boundingBox()]);
  expect(panel!.y + panel!.height).toBeLessThanOrEqual(button!.y);
  const origin = await menu(page).evaluate(el => [parseFloat(getComputedStyle(el).transformOrigin.split(' ')[1]), (el as HTMLElement).offsetHeight]);
  expect(origin[0]).toBeCloseTo(origin[1], 0);
});
