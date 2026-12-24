import { expect, type Locator, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/segmented');
  await page.locator('tac-segmented.hydrated').first().waitFor();
});

/** Left and right edge of the thumb, from what it is clipped to. */
const edges = (host: Locator) =>
  host.locator('.thumb').evaluate(el => {
    const [, right, , left] = getComputedStyle(el).clipPath.match(/[\d.]+px/g)!.map(parseFloat);
    return { left, right: (el as HTMLElement).offsetWidth - right };
  });

test('turns around halfway when the choice goes back', async ({ page }) => {
  const host = page.locator('site-stage tac-segmented').first();
  await page.evaluate(() => document.documentElement.style.setProperty('--tac-speed', '8'));
  const set = (value: string) => host.evaluate((el: HTMLElement & { value: string }, v) => (el.value = v), value);
  await expect.poll(async () => (await edges(host)).left).toBeGreaterThan(0);
  const start = (await edges(host)).left;
  await set('Bulan');
  await expect.poll(async () => (await edges(host)).left).toBeGreaterThan(start + 25);
  await set('Minggu');
  const turned = (await edges(host)).left;
  expect(turned).toBeGreaterThan(start + 20); // carries on from here, no jump back
  await expect.poll(async () => Math.abs((await edges(host)).left - start), { timeout: 8000 }).toBeLessThan(0.5);
});

test('the thumb can be dragged to another option', async ({ page }) => {
  const host = page.locator('site-stage tac-segmented').first();
  await host.scrollIntoViewIfNeeded();
  const from = (await host.locator('label', { hasText: 'Minggu' }).boundingBox())!;
  const to = (await host.locator('label', { hasText: 'Bulan' }).boundingBox())!;
  const y = from.y + from.height / 2;
  await page.mouse.move(from.x + from.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, y, { steps: 6 });
  await page.mouse.up();
  await expect(host.getByRole('radio', { name: 'Bulan' })).toBeChecked();
  await expect(host).toHaveAttribute('value', 'Bulan');
});

test('arrow keys select at once, and long labels stack', async ({ page }) => {
  const host = page.locator('site-stage tac-segmented').first();
  await host.getByRole('radio', { name: 'Minggu' }).focus();
  const before = (await edges(host)).left;
  await page.keyboard.press('ArrowRight');
  await expect(host.getByRole('radio', { name: 'Bulan' })).toBeChecked();
  await expect.poll(async () => (await edges(host)).left).toBeGreaterThan(before + 40);
  await expect(page.locator('site-stage tac-segmented .track').nth(1)).toHaveClass(/stacked/);
});
