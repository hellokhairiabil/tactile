import { expect, test } from '@playwright/test';
import { slugOf } from '../src/site/demo';
import { guides } from '../src/site/guides';
import { demos } from '../src/site/registry';

const LOOK = ['display', 'opacity', 'visibility', 'color', 'background-color', 'border-color', 'box-shadow', 'outline', 'clip-path', 'scale', 'translate', 'rotate', 'transform', 'width', 'height'];

// The pictures are the real components, so what can go wrong is that they no longer show what the words next to them say.
for (const demo of demos.filter(({ tag }) => guides[tag])) {
  const { anatomy, states = [], textOf } = guides[demo.tag];

  test(`the reference of ${demo.name} shows what it says`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`/${slugOf(demo)}`);
    const guide = page.locator('site-guide');
    await expect(guide.locator('.pin')).toHaveCount(anatomy.length);

    const strays = await guide.evaluate(el => {
      const picture = el.querySelector('.anatomy')!.getBoundingClientRect();
      return Array.from(el.querySelectorAll('.pin'), (pin, i) => ({ nr: i + 1, box: pin.getBoundingClientRect() }))
        .filter(({ box }) => !box.width || !box.height || box.left < picture.left || box.right > picture.right || box.top < picture.top || box.bottom > picture.bottom)
        .map(({ nr }) => nr);
    });
    expect(strays, 'numbers that point at nothing').toEqual([]);

    const pictures = guide.locator((await guide.locator('.matrix').count()) ? '.matrix > div > div' : '.states .sample');
    const looks = await pictures.evaluateAll((all, shown) => {
      const parts = (el: Element): Element[] => [el, ...[...(el.shadowRoot?.children ?? []), ...el.children].flatMap(parts)];
      return all.map(picture =>
        parts(picture)
          .map(part => {
            const styles = ['', '::before', '::after'].flatMap(pseudo => shown.map(name => getComputedStyle(part, pseudo).getPropertyValue(name)));
            return [...styles, part.childElementCount ? '' : part.textContent, (part as HTMLInputElement).value].join();
          })
          .join('\n'),
      );
    }, LOOK);
    expect(looks).toHaveLength(states.length);
    states.slice(1).forEach(({ name }, i) => expect(looks[i + 1] !== looks[0], `${name} looks different from ${states[0].name}`).toBe(true));

    for (const colorScheme of ['light', 'dark'] as const) {
      if (!textOf) break;
      await page.emulateMedia({ colorScheme });
      const contrasts = async () => ((await guide.innerText()).match(/Kontras [\d,]+|[\d,]+ banding 1 di tema/g) ?? []).map(text => Number(text.match(/[\d,]+/)![0].replace(',', '.')));
      await expect.poll(async () => Math.min(...(await contrasts())), { message: `contrast in the ${colorScheme} theme` }).toBeGreaterThanOrEqual(4.5);
    }
    expect(errors).toEqual([]);
  });
}

test('the sizes in the table are measured, not written down', async ({ page }) => {
  await page.goto('/button');
  const row = page.locator('site-guide').getByRole('row', { name: 'Tinggi' });
  await expect(row).toHaveText(/37\s*49\s*59/);
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
  await expect(row).not.toHaveText(/37\s*49\s*59/);
});
