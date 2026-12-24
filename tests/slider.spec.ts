import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/slider');
  await page.locator('tac-slider.hydrated').first().waitFor();
});

test('the bubble leans while dragging, stands up at rest and stays inside', async ({ page }) => {
  const host = page.locator('site-stage tac-slider').first();
  const bubble = host.locator('.bubble');
  await host.scrollIntoViewIfNeeded();
  const box = (await host.locator('input').boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * 0.2, y);
  await page.mouse.down();
  let lean = 0;
  for (let i = 1; i <= 12; i++) {
    await page.mouse.move(box.x + box.width * (0.2 + i * 0.05), y);
    await page.waitForTimeout(16);
    lean = Math.min(lean, await bubble.evaluate(el => parseFloat(el.style.rotate) || 0));
  }
  expect(lean).toBeLessThan(-2); // moving right, the top lags to the left
  await expect.poll(() => bubble.evaluate(el => Math.abs(parseFloat(el.style.rotate)))).toBeLessThan(0.5);
  for (const x of [box.x - 40, box.x + box.width + 40]) {
    await page.mouse.move(x, y);
    await expect
      .poll(async () => {
        const [b, h] = [await bubble.boundingBox(), await host.boundingBox()];
        return b!.x >= h!.x && b!.x + b!.width <= h!.x + h!.width;
      })
      .toBe(true);
  }
  await page.mouse.up();
  await expect(bubble).toBeHidden();
});

test('the keyboard moves it one detent at a time', async ({ page }) => {
  const slider = page.getByRole('slider', { name: 'Lama lampu hijau pejalan kaki' });
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('25');
  await expect(slider).toHaveAttribute('aria-valuetext', '25\u00a0detik');
});
