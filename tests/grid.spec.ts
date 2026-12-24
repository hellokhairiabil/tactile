import { expect, test } from '@playwright/test';

test('the handle narrows the box by keyboard and by drag, and items glide only when the columns change', async ({ page }) => {
  await page.goto('/grid');
  const grid = page.locator('site-stage tac-grid.hydrated');
  const handle = page.getByRole('slider', { name: 'Lebar kotak' });
  const columns = () => grid.evaluate(el => new Set(Array.from(el.children, c => (c as HTMLElement).offsetLeft)).size);
  const glides = () => grid.evaluate(el => el.getAnimations({ subtree: true }).length);
  await handle.waitFor();
  await page.evaluate(() => document.documentElement.style.setProperty('--tac-speed', '20'));
  expect(await columns()).toBe(2);

  await handle.press('End');
  await handle.press('ArrowLeft'); // a narrower box, same columns
  expect(await glides()).toBe(0);
  await handle.press('Home');
  await expect.poll(columns).toBe(1);
  await expect.poll(glides).toBeGreaterThan(0);

  await handle.evaluate(el => el.scrollIntoView({ block: 'center' })); // out from under the test tools
  const { x, y, width, height } = (await handle.boundingBox())!;
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 + 200, y + height / 2, { steps: 4 });
  await page.mouse.up();
  await expect.poll(columns).toBe(2);
});
