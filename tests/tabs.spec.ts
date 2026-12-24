import { expect, test, type Page } from '@playwright/test';

const tab = (page: Page, name: string) => page.getByRole('tab', { name });
const panel = (page: Page, name: string) => page.locator(`tac-tab[heading="${name}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto('/tabs');
  await expect(tab(page, 'Malam')).toBeVisible();
  await expect(page.locator('tac-tabs .mark')).toHaveAttribute('style', /inset/);
});

test('the front edge of the mark leads, and it turns around halfway without a jump', async ({ page }) => {
  await page.evaluate(() => document.documentElement.style.setProperty('--tac-speed', '5'));
  const { travelled, steps } = await page.locator('tac-tabs').evaluate(async el => {
    const frame = () => new Promise(requestAnimationFrame);
    const root = el.shadowRoot!;
    const list = root.querySelector('.list')!;
    const tabs = root.querySelectorAll<HTMLElement>('[role=tab]');
    const read = () => {
      const [, right, , left] = root.querySelector<HTMLElement>('.mark')!.style.clipPath.match(/inset\((\S+) calc\(100% - ([\d.]+)px\) (\S+) ([\d.]+)px/)!.slice(1);
      return { left: Number(left), right: Number(right) };
    };
    const tap = (index: number) => tabs[index].dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    const start = read();
    tap(3);
    while (read().right < list.clientWidth / 2 + 40) await frame();
    const now = read();
    tap(0);
    const seen = [now.right];
    for (let i = 0; i < 12; i++, await frame()) seen.push(read().right);
    return { travelled: [now.left - start.left, now.right - start.right], steps: seen.slice(1).map((value, i) => Math.abs(value - seen[i])) };
  });
  expect(travelled[1]).toBeGreaterThan(travelled[0] * 1.5);
  expect(Math.max(...steps)).toBeLessThan(25);
  await expect(tab(page, 'Pagi')).toHaveAttribute('aria-selected', 'true');
});

test('keyboard moves focus and selection at once, and hidden panels stay out of the way', async ({ page }) => {
  await tab(page, 'Pagi').focus();
  await page.keyboard.press('ArrowRight');
  await expect(tab(page, 'Siang')).toBeFocused();
  await expect(tab(page, 'Siang')).toHaveAttribute('aria-selected', 'true');
  await expect(panel(page, 'Pagi')).toHaveJSProperty('inert', true);
  await expect(panel(page, 'Pagi')).toBeHidden();
  await page.keyboard.press('End');
  await expect(panel(page, 'Malam')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(panel(page, 'Malam')).toBeFocused();
});

test('with many tabs, the chosen one comes into view with a piece of its neighbour', async ({ page }) => {
  await page.locator('tac-tabs').evaluate(el => {
    for (const day of ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']) el.insertAdjacentHTML('beforeend', `<tac-tab heading="${day}"><p>${day}</p></tac-tab>`);
  });
  const list = page.getByRole('tablist');
  await expect(tab(page, 'Rabu')).toBeAttached();
  await list.evaluate(el => ((el.getRootNode() as ShadowRoot).host as HTMLTacTabsElement).setAttribute('selected', '6'));
  await expect(tab(page, 'Rabu')).toHaveAttribute('aria-selected', 'true');
  const right = async () => {
    const [outer, next] = [(await list.boundingBox())!, (await tab(page, 'Kamis').boundingBox())!];
    return outer.x + outer.width - next.x;
  };
  await expect.poll(right).toBeCloseTo(36, 0);
});

test.describe('touch', () => {
  test.use({ hasTouch: true, isMobile: true });

  test('the panel follows the finger, resists at the first tab, and a flick moves on', async ({ page }) => {
    const cdp = await page.context().newCDPSession(page);
    const box = (await panel(page, 'Pagi').boundingBox())!;
    const y = Math.min(600, box.y + 60);
    const x = box.x + box.width / 2;
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', atX?: number) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: atX === undefined ? [] : [{ x: atX, y }] });
    const moved = async () => (await panel(page, 'Pagi').boundingBox())!.x - box.x;

    await touch('touchStart', x);
    for (let step = 1; step <= 6; step++) await touch('touchMove', x + step * 20);
    await expect.poll(moved).toBeGreaterThan(10);
    expect(await moved()).toBeLessThan(40);
    await touch('touchEnd');
    await expect.poll(moved).toBe(0);
    await expect(tab(page, 'Pagi')).toHaveAttribute('aria-selected', 'true');

    await touch('touchStart', x);
    for (let step = 1; step <= 4; step++) await touch('touchMove', x - step * 10);
    await touch('touchEnd');
    await expect(tab(page, 'Siang')).toHaveAttribute('aria-selected', 'true');
  });
});
