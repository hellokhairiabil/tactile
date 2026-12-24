import { expect, test, type Page } from '@playwright/test';

const items = (page: Page) => page.locator('tac-dock tac-icon-button');
const tip = (page: Page) => page.locator('tac-dock .tip');
const boxes = (page: Page) =>
  items(page).evaluateAll(all => all.map(item => item.getBoundingClientRect()).map(({ left, right, width, bottom }) => ({ left, right, width, bottom })));
const centre = async (page: Page, nth: number) => {
  const { x, y, width, height } = (await items(page).nth(nth).boundingBox())!;
  return { x: x + width / 2, y: y + height / 2 };
};

test.beforeEach(async ({ page }) => {
  await page.goto('/dock');
  await page.locator('tac-dock tac-icon-button.hydrated').last().waitFor();
  await page.locator('site-stage').scrollIntoViewIfNeeded();
});

test('grows under the mouse, neighbours make room, and all goes back', async ({ page }) => {
  const rest = await boxes(page);
  const stage = (await page.locator('site-stage').boundingBox())!;
  const { x, y } = await centre(page, 2);
  await page.mouse.move(x, y);
  await expect.poll(async () => (await boxes(page))[2].width).toBeGreaterThan(60);
  for (const to of [x + 10, x + 30, x + 60, x + 90]) {
    await page.mouse.move(to, y);
    const row = await boxes(page);
    row.slice(1).forEach((box, i) => expect(box.left).toBeGreaterThan(row[i].right - 0.5));
    row.forEach((box, i) => expect(box.bottom - rest[i].bottom).toBeLessThan(4)); // grows upwards, never through the bar
    expect(row[0].left).toBeGreaterThan(stage.x);
    expect(row.at(-1)!.right).toBeLessThan(stage.x + stage.width);
  }
  await page.mouse.click(x, y);
  await page.mouse.click(x + 60, y); // moves the focus from one item to the next
  await expect(tip(page)).toHaveAttribute('data-shown'); // still pointing, so still grown
  await page.mouse.move(x, y - 200);
  await expect.poll(() => boxes(page)).toEqual(rest);
});

test('arrow keys walk along the dock and show each name', async ({ page }) => {
  await page.getByRole('link', { name: 'Semua komponen' }).focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('button', { name: 'Peta' })).toBeFocused();
  await expect(tip(page)).toHaveText('Peta');
  await expect.poll(async () => (await boxes(page))[1].width).toBeGreaterThan(60);
});

test.describe('with a finger', () => {
  test.use({ hasTouch: true, isMobile: true });

  const finger = async (page: Page) => {
    const cdp = await page.context().newCDPSession(page);
    return (type: 'touchStart' | 'touchMove' | 'touchEnd', at?: { x: number; y: number }) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [at] : [] });
  };
  const active = (page: Page) => items(page).evaluateAll(all => all.filter(item => (item as HTMLTacIconButtonElement).pressed).map(item => item.getAttribute('label')));

  test('slide along, read the label, let go to choose', async ({ page }) => {
    const [from, to, next] = [await centre(page, 0), await centre(page, 3), await centre(page, 4)]; // read at rest, the way a hand remembers them
    const touch = await finger(page);
    await touch('touchStart', from);
    for (let step = 1; step <= 6; step++) await touch('touchMove', { x: from.x + ((to.x - from.x) * step) / 6, y: from.y });
    await expect(tip(page)).toHaveText('Tiket');
    await touch('touchEnd');
    await expect.poll(() => active(page)).toEqual(['Tiket']);
    await touch('touchStart', next); // a plain tap works just as well, also right after a slide
    await touch('touchEnd');
    await expect.poll(() => active(page)).toEqual(['Pesan']);
  });

  test('swiping up from the dock scrolls the page and chooses nothing', async ({ page }) => {
    const from = await centre(page, 3);
    const before = await page.evaluate(() => scrollY);
    const touch = await finger(page);
    await touch('touchStart', from);
    for (let step = 1; step <= 8; step++) await touch('touchMove', { x: from.x, y: from.y - step * 20 });
    await touch('touchEnd');
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 60);
    expect(await active(page)).toEqual(['Beranda']);
  });
});
