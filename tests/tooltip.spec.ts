import { expect, test, type Page } from '@playwright/test';

const tips = (page: Page) => page.locator('site-stage tac-tooltip .tip');
const triggers = (page: Page) => page.locator('site-stage tac-tooltip tac-button');

test.beforeEach(async ({ page }) => {
  await page.goto('/tooltip');
  await page.locator('site-stage tac-tooltip.hydrated').first().waitFor();
});

test('the first one waits, its neighbour comes at once and without an entrance', async ({ page }) => {
  await triggers(page).nth(0).hover();
  await expect(tips(page).nth(0)).toBeHidden();
  await expect(tips(page).nth(0)).toBeVisible();
  await triggers(page).nth(1).hover();
  // read once: it must be there already
  expect(await tips(page).nth(1).evaluate(el => [el.matches(':popover-open'), getComputedStyle(el).opacity])).toEqual([true, '1']);
  await expect(tips(page).nth(0)).toBeHidden();
});

test('keyboard focus shows it at once, Escape hides it and focus stays', async ({ page }) => {
  await triggers(page).nth(0).focus();
  await page.keyboard.press('Tab');
  await expect(tips(page).nth(1)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Bagikan' })).toHaveAttribute('aria-description', 'Kirim link ke teman kos');
  await page.keyboard.press('Escape');
  await expect(tips(page).nth(1)).toBeHidden();
  await expect(page.getByRole('button', { name: 'Bagikan' })).toBeFocused();
});

test('a long press shows it without pressing the button, a tap still presses', async ({ page }) => {
  const clicks = await page.evaluateHandle(() => {
    const count = { value: 0 };
    document.querySelector('site-stage tac-button')!.addEventListener('click', () => count.value++);
    return count;
  });
  const touch = await page.context().newCDPSession(page);
  const box = (await triggers(page).nth(0).boundingBox())!;
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  await expect(tips(page).nth(0)).toBeVisible();
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  expect(await clicks.evaluate(c => c.value)).toBe(0);
  await expect(tips(page).nth(0)).toBeHidden({ timeout: 4000 });

  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect.poll(() => clicks.evaluate(c => c.value)).toBe(1);
});
