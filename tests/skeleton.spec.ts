import { expect, test, type Page } from '@playwright/test';

async function open(page: Page) {
  await page.goto('/skeleton');
  const skeleton = page.locator('site-stage tac-skeleton.hydrated').first();
  await expect(skeleton).toHaveAttribute('aria-busy', 'false');
  await page.getByRole('button', { name: 'Muat ulang' }).click(); // also ends the demo's own first load
  await expect(skeleton).toHaveAttribute('aria-busy', 'false');
  return skeleton;
}

test('nothing below moves while it reloads', async ({ page }) => {
  const skeleton = await open(page);
  const button = page.getByRole('button', { name: 'Muat ulang' });
  const top = async () => (await button.boundingBox())!.y;
  const before = await top();
  await button.click();
  await expect(skeleton.locator('.lines')).toHaveClass(/shown/);
  expect(await top()).toBe(before);
  await expect(skeleton).toHaveAttribute('aria-busy', 'false');
  expect(await top()).toBe(before);
});

test('a load shorter than the grace period shows no placeholder at all', async ({ page }) => {
  const skeleton = await open(page);
  const seen = await skeleton.evaluate(async (el: HTMLElement & { loading: boolean }) => {
    el.loading = true;
    await new Promise(resolve => setTimeout(resolve, 60));
    el.loading = false;
    let shown = false;
    for (const end = performance.now() + 250; performance.now() < end; ) {
      shown ||= el.shadowRoot!.querySelector('.lines')!.classList.contains('shown');
      await new Promise(requestAnimationFrame);
    }
    return shown;
  });
  expect(seen).toBe(false);
});
