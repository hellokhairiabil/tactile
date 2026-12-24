import { expect, test, type Page } from '@playwright/test';

const opener = (page: Page) => page.getByRole('button', { name: 'Hapus catatan' });
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Hapus catatan ini?' });
const panel = (page: Page) => page.locator('site-stage tac-dialog .panel');
const top = async (page: Page) => (await panel(page).boundingBox())!.y;

test.beforeEach(async ({ page }) => {
  await page.goto('/dialog');
  await page.locator('site-stage tac-dialog.hydrated').waitFor({ state: 'attached' });
});

async function openSheet(page: Page) {
  await opener(page).click();
  await expect(panel(page)).toHaveCSS('translate', /^0(px|%)( 0(px|%))?$/);
  return top(page);
}

/** Drags the sheet by its heading. `rest` waits before letting go, so it doesn't count as a flick. */
async function drag(page: Page, dy: number, { rest = 150, release = true } = {}) {
  const box = (await page.getByRole('heading', { name: 'Hapus catatan ini?' }).boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + dy, { steps: rest ? 5 : 2 }); // few big steps stay a flick on a busy machine too
  await page.waitForTimeout(rest);
  if (release) await page.mouse.up();
}

test('a short slow drag springs back, a quick flick closes', async ({ page }) => {
  const home = await openSheet(page);
  await drag(page, 40);
  await expect.poll(() => top(page)).toBeCloseTo(home, 0);
  await drag(page, 60, { rest: 0 });
  await expect(dialog(page)).toBeHidden();
  await expect(opener(page)).toBeFocused();
});

test('the backdrop follows the finger, and pulling up is resisted', async ({ page }) => {
  const home = await openSheet(page);
  const shade = () => page.locator('site-stage tac-dialog .scrim').evaluate(el => Number(getComputedStyle(el).opacity));
  await drag(page, 70, { release: false });
  expect(await top(page)).toBeCloseTo(home + 70, 0);
  expect(await shade()).toBeLessThan(0.85);
  await page.mouse.up();
  await expect.poll(shade).toBe(1);
  await drag(page, -200, { release: false });
  expect(home - (await top(page))).toBeLessThan(80);
  await page.mouse.up();
});

test('leaves from where it stands, without jumping first', async ({ page }) => {
  const home = await openSheet(page);
  const { height } = (await panel(page).boundingBox())!;
  await page.evaluate(() => document.documentElement.style.setProperty('--tac-speed', '10'));
  await page.getByRole('button', { name: 'Batal' }).click();
  await expect(page.locator('site-stage tac-dialog')).not.toHaveAttribute('open');
  const leaving = (await panel(page).boundingBox())!;
  expect(leaving.height).toBeCloseTo(height, 0);
  expect(leaving.y).toBeGreaterThanOrEqual(home - 1);
});

test('can be closed while still coming in, and the page is free right away', async ({ page }) => {
  await page.evaluate(() => document.documentElement.style.setProperty('--tac-speed', '10'));
  await opener(page).click();
  await expect.poll(() => panel(page).evaluate(el => getComputedStyle(el).translate)).not.toContain('100%');
  const { y: caught, height } = (await panel(page).boundingBox())!;
  expect(caught).toBeGreaterThan(page.viewportSize()!.height - height + 20); // on its way, not in place already
  await page.keyboard.press('Tab');
  await page.mouse.click(180, 20); // the backdrop
  await expect(page.locator('site-stage tac-dialog')).not.toHaveAttribute('open');
  expect(await top(page)).toBeGreaterThanOrEqual(caught - 60);
  expect((await panel(page).boundingBox())!.height).toBeCloseTo(height, 0); // it leaves the way it was, not stretched
  expect(await page.evaluate(() => [document.documentElement.style.overflow, document.elementFromPoint(180, 20)?.closest('tac-dialog')])).toEqual(['', null]);
});

test('Escape closes, gives focus back and lets the page scroll again', async ({ page }) => {
  await opener(page).focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden');
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await expect(opener(page)).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
});
