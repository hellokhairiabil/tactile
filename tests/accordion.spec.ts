import { expect, test, type Page } from '@playwright/test';

const header = (page: Page, name: string) => page.getByRole('button', { name });
const item = (page: Page, index: number) => page.locator('tac-accordion-item').nth(index);
const heightOf = (page: Page, index: number) => item(page, index).locator('.fold').evaluate(el => el.getBoundingClientRect().height);

test.beforeEach(async ({ page }) => {
  await page.goto('/accordion');
  await expect(item(page, 3).locator('#content')).toHaveAttribute('hidden', 'until-found');
});

test('tapped again halfway, it turns around from where it is', async ({ page }) => {
  await page.evaluate(() => document.documentElement.style.setProperty('--tac-speed', '6'));
  const heights = await item(page, 1).evaluate(async el => {
    const frame = () => new Promise(requestAnimationFrame);
    const [fold, button] = [el.shadowRoot!.querySelector('.fold')!, el.shadowRoot!.querySelector('button')!];
    const read = () => fold.getBoundingClientRect().height;
    const tap = () => button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    tap();
    while (read() < 40) await frame();
    tap();
    const seen = [];
    for (let i = 0; i < 12; i++, await frame()) seen.push(read());
    return seen;
  });
  expect(Math.max(...heights.slice(1).map((height, i) => Math.abs(height - heights[i])))).toBeLessThan(25);
  await expect(header(page, 'Cara menyeberang')).toHaveAttribute('aria-expanded', 'false');
  await expect.poll(() => heightOf(page, 1)).toBe(0);
});

test('the tapped header stays put while an answer above it closes', async ({ page }) => {
  const target = header(page, 'Kalau trotoarnya');
  await target.evaluate(el => scrollBy(0, el.getBoundingClientRect().top - 200));
  const tops = await target.evaluate(async el => {
    // After the frame is painted, because the browser can still move the page after the last script has run.
    const painted = () => new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve)));
    const seen = [el.getBoundingClientRect().top];
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    for (let i = 0; i < 40; i++, await painted()) seen.push(el.getBoundingClientRect().top);
    return seen;
  });
  await expect.poll(() => heightOf(page, 0)).toBe(0); // it did close
  for (const top of tops) expect(Math.abs(top - tops[0])).toBeLessThan(2);
});

test('searching the page for a word in a closed answer opens it', async ({ page }) => {
  // Playwright can't press Ctrl+F, but a link to a piece of text looks for it and reveals it the same way.
  await page.goto('about:blank');
  await page.goto('/accordion#:~:text=di%20samping%20pintu');
  await expect(header(page, 'siapa duluan')).toHaveAttribute('aria-expanded', 'true');
  await expect(header(page, 'ubin kuning')).toHaveAttribute('aria-expanded', 'false');
  await expect(item(page, 3).locator('p')).toBeInViewport();
});
