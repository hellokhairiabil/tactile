import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/icon-button');
  await page.locator('site-stage tac-icon-button.hydrated').last().waitFor();
});

test('a tap between two icons always lands on the nearest one', async ({ page }) => {
  const landed = await page.locator('site-stage tac-icon-button').evaluateAll(buttons =>
    buttons.slice(1).map((right, i) => {
      const left = buttons[i];
      const { left: edge, top, height } = right.getBoundingClientRect();
      const at = (x: number) => document.elementFromPoint(x, top + height / 2);
      return [left.getBoundingClientRect().right - edge, at(edge - 1) === left, at(edge + 1) === right];
    }),
  );
  for (const [gap, before, after] of landed) {
    expect(gap).toBeCloseTo(0, 1);
    expect([before, after]).toEqual([true, true]);
  }
});

test('a toggle flips by tap, keyboard and code, and only tells about the first two', async ({ page }) => {
  const save = page.getByRole('button', { name: 'Simpan' });
  const host = page.locator('tac-icon-button[label="Simpan"]');
  await host.evaluate(el => el.addEventListener('tacChange', event => ((el as any).heard = [...((el as any).heard ?? []), (event as CustomEvent).detail])));
  await save.click();
  await expect(save).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Space');
  await expect(save).toHaveAttribute('aria-pressed', 'false');
  await host.evaluate(el => ((el as HTMLTacIconButtonElement).pressed = true));
  await expect(save).toHaveAttribute('aria-pressed', 'true');
  expect(await host.evaluate(el => (el as any).heard)).toEqual([true, false]);
});
