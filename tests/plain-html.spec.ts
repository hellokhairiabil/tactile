import { expect, test, type Page } from '@playwright/test';
import { demos } from '../src/site/registry';

// The components the way a stranger uses them: plain HTML on an empty page, without the playground around them.

async function embed(page: Page, html: string) {
  await page.goto('/__empty');
  await page.setContent(`<!doctype html><meta name="viewport" content="width=device-width" /><link rel="stylesheet" href="/build/tactile.css" /><script type="module" src="/build/tactile.esm.js"></script>${html}`);
  await page.waitForFunction(() => Array.from(document.querySelectorAll('*')).every(el => !el.localName.startsWith('tac-') || el.classList.contains('hydrated')));
}

test('a page with one button does not download the playground', async ({ page }) => {
  const scripts: Promise<number>[] = [];
  page.on('response', response => response.url().endsWith('.js') && scripts.push(response.body().then(body => body.length)));
  await embed(page, '<tac-button>Simpan</tac-button>');
  const total = (await Promise.all(scripts)).reduce((sum, size) => sum + size, 0);
  expect(total).toBeLessThan(45_000);
});

test('hidden hides any component', async ({ page }) => {
  await embed(page, demos.map(({ tag }) => `<${tag} hidden></${tag}>`).join(''));
  const visible = await page.locator('[hidden]').evaluateAll(all => all.filter(el => getComputedStyle(el).display !== 'none').map(el => el.localName));
  expect(visible).toEqual([]);
});

test('every field is sent, reset without an event, and switched off by its fieldset', async ({ page }) => {
  await embed(
    page,
    `<form><fieldset>
      <tac-input label="Nama" name="nama" value="Sari"></tac-input>
      <tac-mubazir label="Catatan" name="catatan" value="agar supaya"></tac-mubazir>
      <tac-toggle label="Kabari" name="kabari" checked></tac-toggle>
      <tac-checkbox label="Bungkus" name="bungkus" checked></tac-checkbox>
      <tac-slider label="Pedas" name="pedas" value="30"></tac-slider>
      <tac-stepper label="Porsi" name="porsi" value="2"></tac-stepper>
      <tac-segmented label="Jadwal" name="jadwal" options="Siang, Malam" value="Siang"></tac-segmented>
      <tac-button type="submit">Pesan</tac-button>
      <tac-icon-button icon="trash" label="Batal"></tac-icon-button>
    </fieldset></form>`,
  );
  const sent = () => page.locator('form').evaluate((form: HTMLFormElement) => Object.fromEntries(new FormData(form)));
  const start = { nama: 'Sari', catatan: 'agar supaya', kabari: 'on', bungkus: 'on', pedas: '30', porsi: '2', jadwal: 'Siang' };
  expect(await sent()).toEqual(start);

  await page.locator('fieldset > *').evaluateAll(([nama, catatan, kabari, bungkus, pedas, porsi, jadwal]) => {
    [nama, catatan].forEach(el => Object.assign(el, { value: 'Budi' }));
    [kabari, bungkus].forEach(el => Object.assign(el, { checked: false }));
    [pedas, porsi].forEach(el => Object.assign(el, { value: 5 }));
    Object.assign(jadwal, { value: 'Malam' });
  });
  await expect.poll(sent).toEqual({ nama: 'Budi', catatan: 'Budi', pedas: '5', porsi: '5', jadwal: 'Malam' });

  const heard = await page.locator('form').evaluate(async (form: HTMLFormElement) => {
    const from: string[] = [];
    form.addEventListener('tacChange', event => from.push((event.target as Element).localName));
    form.reset();
    await new Promise(resolve => setTimeout(resolve, 100));
    return from;
  });
  expect(heard).toEqual([]);
  expect(await sent()).toEqual(start);

  const usable = () =>
    page.locator('fieldset > *').evaluateAll(all => all.filter(el => el.shadowRoot!.querySelector(':is(input, textarea, button):enabled')).map(el => el.localName));
  expect(await usable()).toHaveLength(9);
  await page.locator('fieldset').evaluate((el: HTMLFieldSetElement) => (el.disabled = true));
  await expect.poll(usable).toEqual([]);
});

test('data that is not there yet breaks nothing, and shows once it arrives', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => message.type() === 'error' && errors.push(message.text()));
  await embed(page, '<tac-input label="Nama"></tac-input><tac-segmented label="Jadwal"></tac-segmented><tac-table></tac-table>');
  errors.length = 0; // the empty page has no icon
  const give = (data: Record<string, unknown>) =>
    page.locator('tac-input, tac-segmented, tac-table').evaluateAll(async (all, given) => {
      all.forEach(el => Object.assign(el, given));
      await new Promise(resolve => setTimeout(resolve, 60));
    }, data);
  await give({ value: undefined, options: undefined, columns: undefined, rows: undefined });
  expect(errors).toEqual([]);
  await give({ value: 'Siang', options: ['Siang', 'Malam'], columns: [{ key: 'menu', label: 'Menu' }], rows: [{ menu: 'Kopi' }] });
  await expect(page.getByRole('textbox', { name: 'Nama' })).toHaveValue('Siang');
  await expect(page.getByRole('radio', { name: 'Siang' })).toBeChecked();
  await expect(page.getByRole('rowheader', { name: 'Kopi' })).toBeVisible();
});

test('a submit button answers click() from a script, but not while it is busy', async ({ page }) => {
  await embed(page, '<form><tac-button type="submit">Kirim</tac-button></form>');
  const submits = await page.locator('tac-button').evaluate(async (button: HTMLTacButtonElement) => {
    let count = 0;
    button.parentElement!.addEventListener('submit', event => {
      event.preventDefault();
      count++;
    });
    button.click();
    button.busy = true;
    button.click();
    return count;
  });
  expect(submits).toBe(1);
});

test('what is moved to another place on the page halfway through still finishes', async ({ page }) => {
  await embed(
    page,
    `<tac-checkbox label="Beli galon"></tac-checkbox><tac-stepper label="Galon" value="9"></tac-stepper><tac-fold></tac-fold>
     <tac-dialog heading="Catatan">Isi</tac-dialog><tac-toaster duration="600" hint-after="0"></tac-toaster><main></main>`,
  );
  await page.evaluate(async () => {
    const [box, stepper, fold, dialog, toaster] = Array.from(document.body.children).filter(el => el.localName.startsWith('tac-')) as [
      HTMLTacCheckboxElement, HTMLTacStepperElement, HTMLTacFoldElement, HTMLTacDialogElement, HTMLTacToasterElement,
    ];
    Object.assign(box, { checked: true });
    Object.assign(stepper, { value: 10 });
    Object.assign(fold, { folded: true });
    await Promise.all([dialog.show(), toaster.show('Tersimpan')]);
    for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
    document.querySelector('main')!.append(box, stepper, fold, dialog, toaster);
  });
  await expect(page.locator('tac-checkbox path')).toHaveCSS('stroke-dashoffset', '0px');
  await expect(page.locator('tac-stepper .digits')).toHaveText('01'); // right to left, and nothing left behind
  await expect(page.locator('tac-fold .root')).toHaveAttribute('style', /--fold: 1\.0000/);
  expect(await page.locator('tac-dialog dialog').evaluate(el => el.matches(':modal'))).toBe(true);
  await expect(page.locator('tac-toaster li')).toHaveCount(0);
});

test.describe('touch', () => {
  test.use({ hasTouch: true, isMobile: true });

  test('dragging a control inside a tab does not turn to the next tab', async ({ page }) => {
    await embed(page, '<tac-tabs><tac-tab heading="Suara"><tac-slider label="Volume" value="80"></tac-slider></tac-tab><tac-tab heading="Lain">Isi</tac-tab></tac-tabs>');
    const thumb = (await page.locator('tac-slider .thumb').boundingBox())!;
    const y = thumb.y + thumb.height / 2;
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x?: number) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x, y }] });
    await touch('touchStart', thumb.x + thumb.width / 2);
    for (let step = 1; step <= 6; step++) await touch('touchMove', thumb.x - step * 20);
    await touch('touchEnd');
    await expect.poll(() => page.locator('tac-slider').evaluate((el: HTMLTacSliderElement) => el.value)).toBeLessThan(60);
    await expect(page.getByRole('tab', { name: 'Suara' })).toHaveAttribute('aria-selected', 'true');
  });
});
