import { expect, test } from '@playwright/test';

test('tapping the message marks it read once, and focus stays for the keyboard', async ({ page }) => {
  await page.goto('/notification');
  const row = page.locator('site-stage tac-notification.hydrated').nth(1);
  await row.evaluate(el => {
    el.addEventListener('tacChange', () => el.setAttribute('data-changes', String(Number(el.getAttribute('data-changes')) + 1)));
  });
  await row.getByText('Malam ini').click({ force: true }); // the stretched button lies over the text on purpose
  await expect(row).not.toHaveAttribute('unread');
  const button = row.getByRole('button', { name: 'Badminton pindah jam' });
  await button.press('Enter');
  await expect(button).toBeFocused();
  await expect(row).toHaveAttribute('data-changes', '1');
});

test('an action that is done hands the focus to its row', async ({ page }) => {
  await page.goto('/notification');
  await page.getByRole('button', { name: 'Sudah kuambil' }).press('Enter');
  await expect(page.getByRole('button', { name: 'Paket di pos satpam' })).toBeFocused();
});

test('the time moves below the message when the text grows', async ({ page }) => {
  await page.goto('/notification');
  const row = page.locator('site-stage tac-notification.hydrated').nth(1);
  const below = () =>
    row.evaluate(el => {
      const [text, time] = ['.text', '.time'].map(part => el.shadowRoot!.querySelector(part)!.getBoundingClientRect());
      return time.top >= text.bottom - 1;
    });
  expect(await below()).toBe(false);
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
  await expect.poll(below).toBe(true);
});
