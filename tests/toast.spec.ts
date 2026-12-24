import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const toasts = (page: Page) => page.locator('pamer-toaster li');
const trigger = (page: Page) => page.getByRole('button', { name: 'Tampilkan toast' });
let errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && !m.text().includes('favicon') && !m.location().url.includes('favicon') && errors.push(m.text()));
  await page.goto('/');
  await page.locator('pamer-toaster.hydrated').waitFor({ state: 'attached' });
});

test.afterEach(() => expect(errors).toEqual([]));

const setDuration = (page: Page, ms: number) =>
  page.locator('pamer-toaster').evaluate((el, value) => {
    Object.assign(el, { duration: value, hintAfter: 0 }); // timer tests are not about the hint
  }, ms);

async function settled(page: Page) {
  await toasts(page).first().waitFor();
  await page.locator('pamer-toaster').evaluate(el =>
    Promise.allSettled(el.shadowRoot!.getAnimations().map(a => a.finished)),
  );
}

async function drag(page: Page, dx: number, { rest = false } = {}) {
  const box = (await toasts(page).first().boundingBox())!;
  const x = box.x + 40;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y, { steps: 5 });
  if (rest) await page.waitForTimeout(150);
  await page.mouse.up();
}

test('trigger is visible without scrolling and one click shows a toast', async ({ page }) => {
  await expect(trigger(page)).toBeInViewport({ ratio: 1 });
  await trigger(page).click();
  await expect(toasts(page)).toHaveCount(1);
  await expect(page.getByRole('log')).toContainText('Perubahan disimpan');
});

test('ten fast clicks keep three toasts on screen', async ({ page }) => {
  for (let i = 0; i < 10; i++) await trigger(page).click();
  await expect(toasts(page)).toHaveCount(3);
  await settled(page);
  for (const toast of await toasts(page).all()) await expect(toast).toBeInViewport({ ratio: 0.99 });
});

for (const [name, dx] of [['right', 200], ['left', -200]] as const) {
  test(`long swipe ${name} closes`, async ({ page }) => {
    await trigger(page).click();
    await settled(page);
    await drag(page, dx, { rest: true });
    await expect(toasts(page)).toHaveCount(0);
  });
}

test('half swipe snaps back', async ({ page }) => {
  await trigger(page).click();
  await settled(page);
  const before = (await toasts(page).boundingBox())!.x;
  await drag(page, 60, { rest: true });
  await settled(page);
  await expect(toasts(page)).toHaveCount(1);
  expect((await toasts(page).boundingBox())!.x).toBeCloseTo(before, 0);
});

test('can be swiped while still entering', async ({ page }) => {
  await page.getByLabel('Slow motion (5×)').check();
  await trigger(page).click();
  await page.waitForTimeout(500);
  expect(await toasts(page).evaluate(el => el.getAnimations().length)).toBeGreaterThan(0);
  await drag(page, 220, { rest: true });
  await expect(toasts(page)).toHaveCount(0);
});

test('leaves by itself, but waits while hovered', async ({ page }) => {
  await setDuration(page, 600);
  await trigger(page).click();
  await settled(page);
  await toasts(page).hover();
  await page.waitForTimeout(1200);
  await expect(toasts(page)).toHaveCount(1);
  await page.mouse.move(0, 0);
  await expect(toasts(page)).toHaveCount(0);
});

test('waits while the tab is hidden', async ({ page }) => {
  const setHidden = (hidden: boolean) =>
    page.evaluate(value => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => value });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  await setDuration(page, 500);
  await setHidden(true);
  await trigger(page).click();
  await page.waitForTimeout(1000);
  await expect(toasts(page)).toHaveCount(1);
  await setHidden(false);
  await expect(toasts(page)).toHaveCount(0);
});

test('clicking a toast does not freeze its timer', async ({ page }) => {
  await setDuration(page, 600);
  await trigger(page).click();
  await settled(page);
  await toasts(page).click({ position: { x: 20, y: 20 } });
  await page.mouse.move(0, 0);
  await expect(toasts(page)).toHaveCount(0);
});

test('keyboard can focus, hold and close toasts, and focus lands somewhere useful', async ({ page }) => {
  await setDuration(page, 800);
  await trigger(page).focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(toasts(page)).toHaveCount(2);
  await page.keyboard.press('Tab'); // slow motion checkbox
  await page.keyboard.press('Tab'); // email switch
  await page.keyboard.press('Tab'); // pretend-failure checkbox
  await page.keyboard.press('Tab'); // repo link
  await page.keyboard.press('Tab'); // newest toast
  await expect(toasts(page).first()).toBeFocused();
  await page.waitForTimeout(1300);
  await expect(toasts(page)).toHaveCount(2);
  await page.keyboard.press('Escape');
  await expect(toasts(page)).toHaveCount(1);
  await expect(toasts(page)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(toasts(page)).toHaveCount(0);
  await expect(trigger(page)).toBeFocused();
});

test('close button works', async ({ page }) => {
  await trigger(page).click();
  await page.getByRole('button', { name: 'Tutup: Perubahan disimpan' }).click();
  await expect(toasts(page)).toHaveCount(0);
});

test('reduced motion has no sliding', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await trigger(page).click();
  await trigger(page).click();
  const moving = await page.locator('pamer-toaster').evaluate(el =>
    el.shadowRoot!.getAnimations().map(a => (a as CSSTransition).transitionProperty ?? 'glide'),
  );
  expect(moving.filter(property => property !== 'opacity')).toEqual([]);
});

test('no accessibility violations with toasts open', async ({ page }) => {
  await trigger(page).click();
  await settled(page);
  const result = await new AxeBuilder({ page }).analyze();
  expect(result.violations).toEqual([]);
});

test.describe('touch screen', () => {
  test.use({ hasTouch: true, isMobile: true });

  test('real finger swipe closes, and holding pauses the timer', async ({ page }) => {
    await setDuration(page, 600);
    await trigger(page).tap();
    await settled(page);
    const box = (await toasts(page).boundingBox())!;
    const x = box.x + 30;
    const y = box.y + box.height / 2;
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', atX?: number) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: atX === undefined ? [] : [{ x: atX, y }] });

    await touch('touchStart', x);
    await page.waitForTimeout(1000);
    await expect(toasts(page)).toHaveCount(1); // held past its duration
    for (let step = 1; step <= 6; step++) await touch('touchMove', x + step * 35);
    await touch('touchEnd');
    await expect(toasts(page)).toHaveCount(0);
  });
});

const listHeight = (page: Page) =>
  page.locator('pamer-toaster ol').evaluate(el => el.getBoundingClientRect().height);

test.describe('stack', () => {
  test('toasts overlap until hovered, then fan out', async ({ page }) => {
    for (let i = 0; i < 3; i++) await trigger(page).click();
    await settled(page);
    expect(await listHeight(page)).toBeLessThan(80);
    await toasts(page).first().hover();
    await expect.poll(() => listHeight(page)).toBeGreaterThan(150);
    await page.mouse.move(0, 0);
    await expect.poll(() => listHeight(page)).toBeLessThan(80);
  });

  test('the oldest fades out instead of vanishing', async ({ page }) => {
    await page.getByLabel('Slow motion (5×)').check();
    for (let i = 0; i < 4; i++) await trigger(page).click();
    await expect(page.locator('pamer-toaster li[data-leaving]')).toHaveCount(1);
    await expect(toasts(page)).toHaveCount(3);
  });
});

test.describe('stack on touch', () => {
  test.use({ hasTouch: true, isMobile: true });

  test('tap fans the stack out, tapping elsewhere folds it', async ({ page }) => {
    for (let i = 0; i < 3; i++) await trigger(page).tap();
    await settled(page);
    await toasts(page).first().tap({ position: { x: 20, y: 20 } });
    await expect.poll(() => listHeight(page)).toBeGreaterThan(150);
    await page.getByRole('heading', { level: 1 }).tap();
    await expect.poll(() => listHeight(page)).toBeLessThan(80);
  });
});

const hinting = (page: Page) =>
  toasts(page).first().evaluate(el => el.getAnimations().some(a => a.id === 'hint'));
const left = async (page: Page) => (await toasts(page).first().boundingBox())!.x;

test('left alone, the toast peeks after a few seconds and only then closes', async ({ page }) => {
  await page.locator('pamer-toaster').evaluate(el => ((el as any).duration = 2000));
  await trigger(page).click();
  await toasts(page).first().waitFor();
  await page.waitForTimeout(2000);
  expect(await hinting(page)).toBe(false); // not right away
  await expect.poll(() => hinting(page), { timeout: 3000, intervals: [50] }).toBe(true);
  await page.waitForTimeout(1200);
  await expect(toasts(page)).toHaveCount(1); // time to react after the peek
  await expect(toasts(page)).toHaveCount(0);
});

test('holding the pointer on the toast postpones the peek', async ({ page }) => {
  await trigger(page).click();
  await settled(page);
  await toasts(page).hover();
  await page.waitForTimeout(3600);
  expect(await hinting(page)).toBe(false);
  await page.mouse.move(0, 0);
  await expect.poll(() => hinting(page), { timeout: 4000, intervals: [50] }).toBe(true);
});

test('a newer toast takes over the peek', async ({ page }) => {
  await trigger(page).click();
  await trigger(page).click();
  await expect.poll(() => hinting(page), { timeout: 4500, intervals: [50] }).toBe(true);
});

test('no peek for someone who has already swiped', async ({ page }) => {
  await trigger(page).click();
  await settled(page);
  await drag(page, 200, { rest: true });
  await expect(toasts(page)).toHaveCount(0);
  await trigger(page).click();
  await page.waitForTimeout(3600);
  expect(await hinting(page)).toBe(false);
});

test('grabbing the toast mid-peek does not make it jump', async ({ page }) => {
  await page.locator('pamer-toaster').evaluate(el => ((el as any).duration = 60_000));
  await page.getByLabel('Slow motion (5×)').check();
  await trigger(page).click();
  await toasts(page).first().waitFor();
  const resting = await (async () => {
    await page.waitForTimeout(1800); // entrance is over, peek not yet started
    return left(page);
  })();
  await expect.poll(async () => (await left(page)) - resting, { timeout: 8000 }).toBeGreaterThan(15);
  const box = (await toasts(page).first().boundingBox())!;
  await page.mouse.move(box.x + 40, box.y + box.height / 2);
  await page.mouse.down();
  expect((await left(page)) - resting).toBeGreaterThan(10);
  await page.mouse.up();
});

test('no peek with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await trigger(page).click();
  await page.waitForTimeout(3600);
  expect(await hinting(page)).toBe(false);
});

test('keeps peeking on later toasts until the visitor swipes', async ({ page }) => {
  await page.locator('pamer-toaster').evaluate(el => ((el as any).duration = 1000));
  for (let round = 0; round < 2; round++) {
    await trigger(page).click();
    await expect.poll(() => hinting(page), { timeout: 4500, intervals: [50] }).toBe(true);
    await expect(toasts(page)).toHaveCount(0);
  }
});

for (const kind of ['closing it', 'adding another'] as const) {
  test(`${kind} mid-peek does not make the toast jump`, async ({ page }) => {
    await page.locator('pamer-toaster').evaluate(el => Object.assign(el, { duration: 60_000, hintAfter: 2000 }));
    await page.getByLabel('Slow motion (5×)').check();
    await trigger(page).click();
    await toasts(page).first().waitFor();
    await page.waitForTimeout(1800); // entrance is over, peek not yet started
    const resting = await left(page);
    await expect.poll(async () => (await left(page)) - resting, { timeout: 8000, intervals: [50] }).toBeGreaterThan(20);
    const moved = await toasts(page).first().evaluate(async (li, kind) => {
      const before = li.getBoundingClientRect().left;
      if (kind === 'closing it') li.querySelector('button')!.click();
      else (document.querySelector('#show') as HTMLElement).click();
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
      return li.getBoundingClientRect().left - before;
    }, kind);
    expect(Math.abs(moved)).toBeLessThan(10);
  });
}

test('follows the browser font size without clipping the message', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Page.enable');
  await cdp.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 32 } });
  await page.reload();
  await page.locator('pamer-toaster.hydrated').waitFor({ state: 'attached' });
  await trigger(page).click();
  await settled(page);
  const toast = await toasts(page).evaluate(li => {
    const text = li.querySelector('span')!;
    return {
      font: getComputedStyle(li).fontSize,
      clipped: text.scrollHeight > text.clientHeight || text.offsetHeight > li.clientHeight,
    };
  });
  expect(toast).toEqual({ font: '28px', clipped: false });
  const status = page.locator('pamer-toggle').getByRole('status');
  expect(await status.evaluate(el => getComputedStyle(el).fontSize)).toBe('28px');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('everything tappable is at least 44px tall', async ({ page }) => {
  await trigger(page).click();
  await settled(page);
  const targets = [
    trigger(page),
    page.locator('label').first(),
    page.locator('label').last(),
    page.getByRole('switch'),
    page.getByRole('button', { name: /^Tutup/ }),
    page.getByRole('link', { name: 'Lihat source code' }),
  ];
  for (const target of targets) expect((await target.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});

test.describe('tap without a stack', () => {
  test.use({ hasTouch: true, isMobile: true });

  test('tapping a lone toast does not freeze it: it still peeks and closes', async ({ page }) => {
    await page.locator('pamer-toaster').evaluate(el => ((el as any).duration = 1500));
    await trigger(page).tap();
    await settled(page);
    await toasts(page).tap({ position: { x: 20, y: 20 } });
    await expect.poll(() => hinting(page), { timeout: 4500, intervals: [50] }).toBe(true);
    await expect(toasts(page)).toHaveCount(0);
  });

  test('an opened stack lets go once only one toast is left', async ({ page }) => {
    await page.locator('pamer-toaster').evaluate(el => Object.assign(el, { duration: 2000, hintAfter: 0 }));
    await trigger(page).tap();
    await trigger(page).tap();
    await expect(toasts(page)).toHaveCount(2); // the second one renders a moment later
    await settled(page);
    await toasts(page).first().tap({ position: { x: 20, y: 20 } });
    await expect.poll(() => listHeight(page)).toBeGreaterThan(80);
    await toasts(page).first().getByRole('button').tap();
    await expect(toasts(page)).toHaveCount(0);
  });
});
