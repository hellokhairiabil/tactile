import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

test('the first component can be played without scrolling', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('site-stage').first().getByRole('button').first()).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('opening a component and going back returns to the same place', async ({ page }) => {
  await page.goto('/');
  await page.locator('tac-toggle.hydrated').first().waitFor();
  const link = page.getByRole('link', { name: 'Toggle' });
  await link.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await link.click();
  await expect(page).toHaveURL('/toggle');
  await expect(page.getByRole('heading', { level: 1, name: 'Toggle' })).toBeVisible();
  await expect(page).toHaveTitle('Toggle | tactile');
  await expect(page.getByRole('heading', { level: 1, name: 'Toggle' })).toBeFocused();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Yang kuning');
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(before, -1);
  await expect(link).toBeFocused();
});

test('a page opens at once, both ways, even with slow motion on', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.locator('tac-toggle.hydrated').first().waitFor();
  await page.getByRole('button', { name: 'Slow-mo' }).click();
  const opens = async (act: () => Promise<unknown>, heading: string) => {
    const start = Date.now();
    await act();
    await page.getByRole('heading', { level: 1, name: heading }).waitFor();
    return Date.now() - start;
  };
  // Generous, for a busy test machine. Waiting inside the transition takes over four seconds.
  expect(await opens(() => page.getByRole('link', { name: 'Toggle' }).click(), 'Toggle')).toBeLessThan(3000);
  expect(await opens(() => page.goBack(), 'Yang kuning bisa dimainkan.')).toBeLessThan(3000);
  expect(errors).toEqual([]);
});

test('swiping back on an iPhone does not move the page a second time', async ({ page }) => {
  await page.goto('/toggle');
  await page.locator('site-stage tac-toggle.hydrated').waitFor();
  const back = (alreadyMoved: boolean) =>
    page.evaluate(async hasUAVisualTransition => {
      let moves = 0;
      const start = document.startViewTransition.bind(document);
      document.startViewTransition = update => (moves++, start(update));
      history.pushState(null, '', hasUAVisualTransition ? '/' : '/toggle');
      dispatchEvent(new PopStateEvent('popstate', { hasUAVisualTransition }));
      const name = hasUAVisualTransition ? '' : 'toggle';
      while (!document.querySelector(`[data-view="${name}"]:not([hidden]):not(.waiting)`)) await new Promise(requestAnimationFrame);
      document.startViewTransition = start;
      return moves;
    }, alreadyMoved);
  expect(await back(true)).toBe(0);
  expect(await back(false)).toBe(1);
});

test('controls change the component and the code sample together', async ({ page }) => {
  await page.goto('/button');
  await page.locator('.knobs label', { hasText: 'danger' }).click();
  await expect(page.locator('site-stage tac-button')).toHaveAttribute('variant', 'danger');
  await expect(page.getByLabel('Contoh kode')).toContainText('<tac-button variant="danger">Simpan</tac-button>');
  await page.reload(); // the address remembers it, so it can be shared
  await expect(page.locator('site-stage tac-button')).toHaveAttribute('variant', 'danger');
});

test('playing with the component moves its controls too', async ({ page }) => {
  await page.goto('/toggle');
  const control = page.getByRole('switch', { name: 'checked' });
  await expect(control).not.toBeChecked();
  await page.locator('site-stage').getByRole('switch').click();
  await expect(control).toBeChecked();
});

test('the test tools reach every component', async ({ page }) => {
  await page.goto('/button');
  const root = page.locator('html');
  await page.getByRole('button', { name: 'Slow-mo' }).click();
  await expect(page.locator('site-stage tac-button .face')).toHaveCSS('transition-duration', /^1\.1s/);
  await page.getByRole('button', { name: 'Ukuran teks 100%' }).click();
  await expect(root).toHaveCSS('font-size', '24px');
  await page.getByRole('button', { name: 'Gelap' }).click();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(root).toHaveAttribute('data-theme', 'dark');
});

test('the copied code works in an empty page somewhere else', async ({ page, baseURL }) => {
  await page.goto('/button');
  const code = (await page.getByLabel('Contoh kode').textContent())!;
  // To a browser, localhost and 127.0.0.1 are two different sites.
  await page.goto(`${baseURL!.replace('127.0.0.1', 'localhost')}/__empty`);
  await page.setContent(code.replaceAll(/https:\/\/tactile[^/]+/g, baseURL!));
  await expect(page.getByRole('button', { name: 'Simpan' })).toBeVisible();
  await expect(page.locator('tac-button .face')).toHaveCSS('background-color', 'rgb(255, 194, 26)');
});

test('an unknown address shows all components', async ({ page }) => {
  await page.goto('/tidak-ada');
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Yang kuning');
});

test('the index opens any component from anywhere', async ({ page }) => {
  await page.goto('/button');
  await page.getByRole('button', { name: 'Daftar' }).click();
  await expect(page.getByRole('dialog', { name: 'Semua komponen' })).toBeVisible();
  const index = page.locator('.index');
  await expect(index.getByRole('link', { name: 'Button', exact: true })).toHaveAttribute('aria-current', 'page');
  await index.getByRole('link', { name: 'Toggle' }).click();
  await expect(page).toHaveURL('/toggle');
  await expect(index).toBeHidden();
  await expect(page.getByRole('heading', { level: 1, name: 'Toggle' })).toBeVisible();
});

test('going back while a page is still opening ends on the right page', async ({ page }) => {
  await page.goto('/');
  await page.locator('tac-toggle.hydrated').first().waitFor();
  for (const wait of [0, 5, 10, 20, 40]) {
    await page.evaluate(async ms => {
      document.querySelector<HTMLElement>('.about a[href="/toggle"]')!.click();
      await new Promise(resolve => setTimeout(resolve, ms));
      history.back();
      await new Promise(resolve => setTimeout(resolve, 400));
    }, wait);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Yang kuning bisa dimainkan.');
  }
});

test('a tap while the page is still loading is not lost', async ({ page }) => {
  // Taps the first component the moment its link exists, before anything on the page is ready.
  await page.addInitScript(() => {
    const tap = new MutationObserver(() => {
      const link = document.querySelector<HTMLElement>('.about a');
      if (!link) return;
      tap.disconnect();
      link.click();
    });
    tap.observe(document, { childList: true, subtree: true });
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Button' })).toBeVisible();
});

test.describe('on a wide screen', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('the menu is always there, marks the page and needs no index', async ({ page }) => {
    await page.goto('/');
    const menu = page.getByRole('navigation', { name: 'Komponen' });
    await expect(menu.locator('[aria-current=page]')).toHaveText('Semua komponen');
    await expect(page.getByRole('button', { name: 'Daftar' })).toBeHidden();
    for (const name of ['Slider', 'Table']) {
      await menu.getByRole('link', { name, exact: true }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
      await expect(menu.locator('[aria-current=page]')).toHaveText(name);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1280);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id }) => id)).toEqual([]);

    await page.evaluate(() => (document.documentElement.style.fontSize = '200%')); // the component keeps its room
    await expect.poll(async () => (await page.locator('.view:not([hidden]) .bench site-stage').boundingBox())!.width).toBeGreaterThan(700);
  });

  test('the menu of a long page marks the part you jumped to, however short or late it is', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 }); // so high that several titles fit in the upper part
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/icon');
    const links = page.getByRole('navigation', { name: 'Di halaman ini' }).getByRole('link');
    await expect(links.last()).toHaveText('API');
    for (const link of await links.all()) {
      await link.click();
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); // it has scrolled
      await expect(link).toHaveAttribute('aria-current', 'true');
    }
  });
});

test('the menu of a long page jumps to a part and follows along', async ({ page }) => {
  let load = () => {};
  const tapped = new Promise<void>(resolve => (load = resolve));
  await page.route('**/api.json', route => tapped.then(() => route.continue()));
  await page.goto('/button');
  const menu = page.getByRole('navigation', { name: 'Di halaman ini' });
  const link = (name: string) => menu.getByRole('link', { name });
  const title = page.getByRole('heading', { level: 2, name: 'State' });
  const isInPlace = async () => {
    await expect.poll(async () => (await title.boundingBox())!.y).toBeLessThan(120);
    expect((await title.boundingBox())!.y).toBeGreaterThan((await menu.boundingBox())!.height);
    await expect(link('State')).toHaveAttribute('aria-current', 'true');
  };
  await link('State').click();
  load(); // the controls push the title down while the page is on its way there
  await expect(title).toBeFocused();
  await expect(page.locator('.knobs tac-toggle').last()).toBeVisible();
  await isInPlace();
  await page.evaluate(() => (document.querySelector<HTMLElement>('.bench')!.style.marginBottom = '400px')); // and something else once it is there
  await isInPlace();

  await title.click(); // the visitor takes over
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(link('API')).toHaveAttribute('aria-current', 'true');
  await expect(link('API')).toBeInViewport({ ratio: 1 }); // the names don't fit on a phone, so they scroll along
  await expect(page).toHaveURL('/button');
});

test.describe('during a release', () => {
  // The way the real server answers for a file it doesn't have.
  const release = async (page: Page) => {
    let done = false;
    await page.route('**/build/**', route => (done ? route.continue() : route.fulfill({ contentType: 'text/html', body: '<!doctype html>' })));
    return { finish: () => (done = true), missed: page.waitForRequest('**/build/**') };
  };

  test('a page that opens empty loads itself again', async ({ page }) => {
    const { finish, missed } = await release(page);
    await page.goto('/toggle');
    await missed;
    finish();
    await expect(page.getByRole('switch').first()).toBeVisible();
  });

  test('a page that was already open gets the new files', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/toggle');
    await page.locator('site-stage tac-toggle.hydrated').first().waitFor();
    const { finish, missed } = await release(page);
    await page.getByRole('link', { name: 'Table' }).click();
    await missed;
    finish();
    await expect(page.getByRole('table').first()).toBeVisible();
  });
});
