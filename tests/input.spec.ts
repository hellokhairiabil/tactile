import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/input');
  await page.locator('tac-input.hydrated').first().waitFor();
});

test('complains only after the field is left, and stops once fixed', async ({ page }) => {
  const email = page.getByRole('textbox', { name: 'Email kamu' });
  await email.pressSequentially('sari@');
  await expect(email).not.toHaveAttribute('aria-invalid');
  await email.blur();
  await expect(email).toHaveAttribute('aria-invalid', 'true');
  await expect(email).toHaveAccessibleDescription(/belum lengkap/);
  await email.pressSequentially('contoh.id');
  await expect(email).not.toHaveAttribute('aria-invalid');
});

test('keeps the caret in place while formatting rupiah', async ({ page }) => {
  const price = page.getByRole('textbox', { name: 'Harga sepeda lipat (rupiah)' });
  const field = () => price.evaluate((el: HTMLInputElement) => `${el.value.slice(0, el.selectionStart!)}|${el.value.slice(el.selectionStart!)}`);
  await price.fill('');
  await price.pressSequentially('1500000');
  expect(await field()).toBe('1.500.000|');
  for (let i = 0; i < 6; i++) await price.press('ArrowLeft');
  await price.press('2'); // 1.5|00.000
  expect(await field()).toBe('15.2|00.000');
  await price.press('Home');
  await price.press('ArrowRight');
  await price.press('ArrowRight');
  await price.press('ArrowRight'); // right after the separator
  await price.press('Backspace');
  expect(await field()).toBe('1|.200.000');
  await price.fill('Rp 1.500.000,00');
  await expect(price).toHaveValue('1.500.000');
  await expect(page.locator('tac-input').first()).toHaveJSProperty('value', '1500000');
  await expect(page.locator('site-stage [role=status]')).toContainText('harga=1500000');
});

test('submit points at the first wrong field, and password can be shown', async ({ page }) => {
  await page.getByRole('button', { name: 'Pasang iklan' }).click();
  await expect(page.getByRole('textbox', { name: 'Email kamu' })).toBeFocused();
  await page.locator('site-stage tac-input').last().evaluate(el => Object.assign(el, { type: 'password', label: 'Password percobaan' }));
  const password = page.getByLabel('Password percobaan', { exact: true });
  await password.pressSequentially('rahasia');
  await password.press('ArrowLeft');
  await page.getByRole('button', { name: 'Tampilkan password' }).click();
  await expect(password).toHaveAttribute('type', 'text');
  await expect(password).toBeFocused();
  expect(await password.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(6);
});
