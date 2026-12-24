import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/stepper');
  await page.locator('tac-stepper.hydrated').first().waitFor();
});

test('holding repeats until the finger leaves the button', async ({ page }) => {
  const number = page.getByRole('spinbutton', { name: 'Nasi goreng gerobak' });
  const plus = page.getByRole('button', { name: 'Tambah Nasi goreng gerobak' });
  await plus.scrollIntoViewIfNeeded();
  const box = (await plus.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect.poll(async () => Number(await number.inputValue())).toBeGreaterThan(5);
  await page.mouse.move(box.x + box.width / 2, box.y - 60);
  const left = await number.inputValue();
  await page.waitForTimeout(300);
  expect(await number.inputValue()).toBe(left);
  await page.mouse.up();
  expect(await number.inputValue()).toBe(left);
});

test('takes typing and keys, stops at the limit and keeps focus', async ({ page }) => {
  const host = page.locator('site-stage tac-stepper').first();
  const number = host.getByRole('spinbutton');
  const digits = () => host.locator('.digits').evaluate(el => Array.from(el.children, c => c.textContent).reverse().join(''));
  await number.fill('35');
  await number.press('Enter');
  await expect(number).toHaveAttribute('aria-valuenow', '20');
  await expect.poll(digits).toBe('20');
  const plus = host.getByRole('button', { name: /^Tambah/ });
  await plus.focus();
  await plus.press('Enter');
  await expect(plus).toBeFocused();
  await expect(plus).toHaveAttribute('aria-disabled', 'true');
  await number.press('Home');
  await expect.poll(digits).toBe('0');
  await host.getByRole('button', { name: /^Tambah/ }).click();
  await expect.poll(digits).toBe('1');
  await expect(host.getByRole('status')).toHaveText(/^1\s/); // said out loud, because the focus is not on the number
});
