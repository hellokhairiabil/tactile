import { expect, test, type Page } from '@playwright/test';

const spread = (page: Page) => page.getByRole('switch', { name: 'Sebar foto' });
const photo = (page: Page, index: number) => page.locator('tac-fold img').nth(index);
const boxOf = async (page: Page, index: number) => (await photo(page, index).boundingBox())!;
const fold = (page: Page) => page.locator('tac-fold .root').evaluate(el => Number((el as HTMLElement).style.getPropertyValue('--fold')));

test.beforeEach(async ({ page }) => {
  await page.goto('/fold');
  await photo(page, 5).waitFor();
  await spread(page).scrollIntoViewIfNeeded();
});

test('turns around halfway from where it is, with the speed it has', async ({ page }) => {
  await page.evaluate(() => document.documentElement.style.setProperty('--tac-speed', '4'));
  const seen = await page.locator('tac-fold').evaluate(async el => {
    const frame = () => new Promise(requestAnimationFrame);
    const root = el.shadowRoot!.querySelector<HTMLElement>('.root')!;
    const read = () => Number(root.style.getPropertyValue('--fold'));
    const tap = () => el.shadowRoot!.querySelector('button')!.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    tap();
    while (read() > 0.5) await frame();
    tap();
    const values = [];
    for (let i = 0; i < 15; i++, await frame()) values.push(read());
    return values;
  });
  expect(seen[2]).toBeLessThan(seen[0]); // still opening: it has to brake first
  expect(Math.max(...seen.slice(1).map((value, i) => Math.abs(value - seen[i])))).toBeLessThan(0.06);
  await expect(spread(page)).toHaveAttribute('aria-checked', 'false');
  await expect.poll(() => fold(page), { timeout: 8000 }).toBe(1);
});

test('can be held halfway, and a quick flick decides where it goes', async ({ page }) => {
  const pile = await boxOf(page, 0);
  const start = (await spread(page).locator('.handle').boundingBox())!;
  const [x, y] = [start.x + 20, start.y + 10];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 48, y, { steps: 6 });
  await expect.poll(() => fold(page)).toBeLessThan(0.6);
  const held = await fold(page);
  expect(held).toBeGreaterThan(0.4);
  expect((await boxOf(page, 0)).width).toBeLessThan(pile.width);
  expect((await boxOf(page, 2)).x).toBeGreaterThan((await boxOf(page, 1)).x);
  await page.waitForTimeout(150); // rests first, so only the position counts
  expect(await fold(page)).toBe(held);
  await page.mouse.move(x + 40, y, { steps: 2 });
  await page.mouse.up(); // flicked back towards the pile
  await expect(spread(page)).toHaveAttribute('aria-checked', 'false');
  await expect.poll(() => fold(page)).toBe(1);
});

test('the pile opens with a tap, the keyboard switches at once', async ({ page }) => {
  await photo(page, 0).click();
  await expect(spread(page)).toHaveAttribute('aria-checked', 'true');
  await expect.poll(() => fold(page)).toBe(0);
  await expect.poll(async () => (await boxOf(page, 3)).y).toBeGreaterThan((await boxOf(page, 0)).y + 50); // a second row
  await spread(page).focus();
  const right = await spread(page).evaluate(async el => {
    await new Promise(requestAnimationFrame);
    (el as HTMLElement).click();
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    return Number(el.closest<HTMLElement>('.root')!.style.getPropertyValue('--fold'));
  });
  expect(right).toBe(1);
});
