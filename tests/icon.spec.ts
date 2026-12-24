import { expect, test, type Page } from '@playwright/test';

const key = (page: Page, name: string) => page.locator('site-stage').getByRole('button', { name });
const drawings = (page: Page, nth: number) => page.locator('site-stage tac-icon').nth(nth).locator('svg');

test.beforeEach(async ({ page }) => {
  await page.goto('/icon');
  await page.locator('site-stage tac-icon.hydrated').last().waitFor();
});

const slowMotion = (page: Page) => page.getByRole('button', { name: 'Slow motion' }).click();

test('changing your mind during a swap brings the same icon back from where it was', async ({ page }) => {
  await slowMotion(page);
  await key(page, 'Salin link').click();
  const copy = drawings(page, 1).first();
  const opacity = () => copy.evaluate(svg => Number(getComputedStyle(svg).opacity));
  await expect.poll(opacity, { intervals: [20] }).toBeLessThan(0.8);
  await key(page, 'Tersalin').click();
  expect(await opacity()).toBeLessThan(1);
  await expect.poll(opacity).toBe(1);
  await expect(drawings(page, 1)).toHaveCount(1);
  await expect(copy.locator('rect')).toHaveCount(1); // still the copy icon
});

test('play turns into pause without a second drawing, and back halfway', async ({ page }) => {
  await slowMotion(page);
  const shape = drawings(page, 0).locator('path');
  const right = () =>
    shape.evaluate(path => {
      const { x, width } = (path as SVGPathElement).getBBox();
      return x + width;
    });
  await key(page, 'Putar').click();
  await expect.poll(right, { intervals: [20] }).toBeLessThan(19.6);
  await key(page, 'Jeda').click();
  await expect(drawings(page, 0)).toHaveCount(1);
  await expect.poll(right).toBeCloseTo(20, 1);
  await key(page, 'Putar').click();
  await expect.poll(right).toBeCloseTo(18, 1);
});

test('the bell swings and comes to rest by itself', async ({ page }) => {
  const bell = drawings(page, 3);
  await key(page, 'Notifikasi').click();
  await expect.poll(() => bell.evaluate(svg => svg.style.transform), { intervals: [10] }).toContain('rotate');
  await expect.poll(() => bell.evaluate(svg => svg.style.transform)).toBe('');
});
