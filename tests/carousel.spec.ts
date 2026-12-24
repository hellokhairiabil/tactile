import { expect, test, type Page } from '@playwright/test';

const view = (page: Page) => page.locator('tac-carousel .view');
const position = (page: Page) => page.getByRole('slider', { name: 'Posisi gambar' });
const slide = (page: Page, number: number) => page.getByRole('group', { name: `${number} dari 6` });
const atRest = (page: Page) => expect(view(page)).not.toHaveAttribute('data-moving');
const scrolled = (page: Page) => view(page).evaluate(el => el.scrollLeft);

test.beforeEach(async ({ page }) => {
  await page.goto('/carousel');
  await expect(position(page)).toHaveAttribute('aria-valuetext', 'Gambar 1 dari 6');
  await view(page).scrollIntoViewIfNeeded();
});

async function flick(page: Page, dx: number) {
  const box = (await view(page).boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + 60];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y, { steps: 3 });
  await page.mouse.up();
}

test('a short quick flick moves one slide, and is never a click', async ({ page }) => {
  await page.locator('tac-carousel').evaluate(el => el.addEventListener('click', () => (el.dataset.clicks = `${Number(el.dataset.clicks ?? 0) + 1}`)));
  await flick(page, -40);
  await expect(position(page)).toHaveAttribute('aria-valuetext', 'Gambar 2 dari 6');
  await atRest(page);
  await flick(page, 40);
  await expect(position(page)).toHaveAttribute('aria-valuetext', 'Gambar 1 dari 6');
  await atRest(page);
  await expect(page.locator('tac-carousel')).not.toHaveAttribute('data-clicks');
  await slide(page, 1).click();
  await expect(page.locator('tac-carousel')).toHaveAttribute('data-clicks', '1');
});

test('the next slide peeks in on the right, and at the end the previous one on the left', async ({ page }) => {
  const window = (await view(page).boundingBox())!;
  expect(window.x + window.width - (await slide(page, 2).boundingBox())!.x).toBeCloseTo(28, 0);
  await position(page).focus();
  await page.keyboard.press('End');
  await expect(position(page)).toHaveAttribute('aria-valuetext', 'Gambar 6 dari 6');
  const previous = (await slide(page, 5).boundingBox())!;
  expect(previous.x + previous.width - window.x).toBeCloseTo(28, 0);
  await page.keyboard.press('ArrowLeft');
  await expect(position(page)).toHaveAttribute('aria-valuetext', 'Gambar 5 dari 6');
});

test('the handle follows the scroll position, and can be dragged through all slides', async ({ page }) => {
  const handle = position(page).locator('.handle');
  const start = (await handle.boundingBox())!;
  await view(page).evaluate(el => {
    el.style.scrollSnapType = 'none';
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  });
  const track = (await position(page).boundingBox())!;
  await expect.poll(async () => (await handle.boundingBox())!.x + start.width / 2).toBeCloseTo(track.x + track.width / 2, 0);
  await view(page).evaluate(el => (el.style.scrollSnapType = ''));

  const box = (await handle.boundingBox())!;
  await page.mouse.move(box.x + 10, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(track.x + track.width, box.y + 10, { steps: 6 });
  await page.mouse.up();
  await expect(position(page)).toHaveAttribute('aria-valuetext', 'Gambar 6 dari 6');
});

test('catching it on the way stops it right there', async ({ page }) => {
  await page.evaluate(() => document.documentElement.style.setProperty('--tac-speed', '5'));
  const track = (await position(page).boundingBox())!;
  await page.mouse.click(track.x + track.width - 4, track.y + track.height / 2);
  await expect.poll(() => scrolled(page)).toBeGreaterThan(300);
  const box = (await view(page).boundingBox())!;
  await page.mouse.move(box.x + 100, box.y + 60);
  await page.mouse.down();
  const caught = await scrolled(page);
  await page.waitForTimeout(150);
  expect(Math.abs((await scrolled(page)) - caught)).toBeLessThan(40); // still on the move when it was read
  const resting = await scrolled(page);
  await page.waitForTimeout(150);
  expect(await scrolled(page)).toBe(resting);
  await page.mouse.up();
  await atRest(page);
  expect(await scrolled(page)).toBeGreaterThan(200);
});
