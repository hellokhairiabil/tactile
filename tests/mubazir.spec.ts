import { expect, test, type Page } from '@playwright/test';

const field = (page: Page) => page.getByRole('textbox', { name: 'Tulisan' });

// The lines are drawn by the font, so only pixels can tell whether they are there.
async function redPixels(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  const png = (await field(page).screenshot({ caret: 'hide' })).toString('base64');
  return page.evaluate(async data => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0);
    const px = context.getImageData(0, 0, image.width, image.height).data;
    let red = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i] > 180 && px[i + 1] < 80 && px[i + 2] < 90) red++;
    return red;
  }, png);
}

test('the font underlines redundant phrases only, and can be switched off', async ({ page }) => {
  await page.goto('/mubazir');
  await page.locator('tac-mubazir.hydrated').waitFor();
  for (const text of ['sangat bagus sekali', 'agar supaya', 'Ini adalah merupakan']) {
    await field(page).fill(text);
    await expect.poll(() => redPixels(page), { message: text }).toBeGreaterThan(20);
  }
  await page.getByRole('switch', { name: 'Garisi kata mubazir' }).click();
  await expect.poll(() => redPixels(page)).toBe(0);
  await page.getByRole('switch', { name: 'Garisi kata mubazir' }).click();
  for (const text of ['sangat bagus', 'sangat bagus sekalipun', 'pagar supaya']) {
    await field(page).fill(text);
    await expect.poll(() => redPixels(page), { message: text }).toBe(0);
  }
});
