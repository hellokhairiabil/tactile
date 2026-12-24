import { expect, test } from '@playwright/test';

const names = (page: import('@playwright/test').Page) => page.locator('site-stage tac-table tbody th').allTextContents();
const header = (page: import('@playwright/test').Page, name: string) => page.locator('site-stage tac-table').getByRole('button', { name });

test('a second sort halfway carries on from where each row is', async ({ page }) => {
  await page.goto('/table');
  await page.locator('site-stage tac-table tbody th').first().waitFor();
  await page.evaluate(() => document.documentElement.style.setProperty('--tac-speed', '20'));
  const row = page.locator('site-stage tac-table tbody tr', { hasText: 'Mi Rebus Begadang' });
  const top = () => row.evaluate(el => el.getBoundingClientRect().top - el.closest('table')!.getBoundingClientRect().top);
  const start = await top();

  await header(page, 'Harga (Rp)').click();
  await expect.poll(async () => Math.abs((await top()) - start)).toBeGreaterThan(30);
  // Read and tap in one go, so no time passes between the two.
  const jump = await row.evaluate(async el => {
    const y = () => el.getBoundingClientRect().top - el.closest('table')!.getBoundingClientRect().top;
    const before = y();
    const button = (el.getRootNode() as ShadowRoot).querySelector<HTMLButtonElement>('th button')!;
    button.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true }));
    await new Promise(requestAnimationFrame);
    return Math.abs(y() - before);
  });
  expect(jump).toBeLessThan(25);
});

test('tapping a header goes ascending, descending, then back, and the keyboard is instant', async ({ page }) => {
  await page.goto('/table');
  await page.locator('site-stage tac-table tbody th').first().waitFor();
  const original = await names(page);
  const column = page.locator('site-stage tac-table th', { hasText: 'Terjual' });

  await header(page, 'Terjual').press('Enter');
  await expect(column).toHaveAttribute('aria-sort', 'ascending');
  expect((await names(page))[0]).toBe('Roti Bakar Kesiangan');
  expect(await page.locator('site-stage tac-table').evaluate(el => el.shadowRoot!.getAnimations().filter(a => !(a instanceof CSSTransition)).length)).toBe(0);
  await header(page, 'Terjual').press('Enter');
  await expect(column).toHaveAttribute('aria-sort', 'descending');
  await header(page, 'Terjual').press('Enter');
  await expect(column).toHaveAttribute('aria-sort', 'none');
  expect(await names(page)).toEqual(original);
});

test('the header stays at the top of the page while the rows scroll under it', async ({ page }) => {
  await page.goto('/table');
  const table = page.locator('site-stage tac-table');
  await table.locator('tbody th').nth(3).evaluate(el => el.scrollIntoView({ block: 'start' }));
  await expect.poll(() => table.locator('thead').evaluate(el => Math.round(el.getBoundingClientRect().top))).toBe(0);
});
