import type { Guide } from '../../site/guide';
import { force, inner, wordsOf } from '../../site/looks';

const first = (el: HTMLElement) => el.children[0] as HTMLElement;

export const guide: Guide = {
  sample: `<tac-accordion style="width: 17rem">
  <tac-accordion-item heading="Cara menyeberang?" open><p>Lihat kanan dulu, lalu kiri.</p></tac-accordion-item>
  <tac-accordion-item heading="Naik bus?"><p>Yang turun duluan.</p></tac-accordion-item>
</tac-accordion>`,
  short: `<tac-accordion style="width: 14rem">
  <tac-accordion-item heading="Naik bus?"><p>Yang turun duluan.</p></tac-accordion-item>
</tac-accordion>`,
  anatomy: [
    { name: 'Judul', text: 'Seluruh barisnya bisa di-tap.', find: el => wordsOf(inner(first(el), 'button')), side: 'top' },
    { name: 'Tombol', text: 'Tetap turun selama terbuka, dan plusnya jadi minus.', find: el => inner(first(el), '.key'), side: 'top' },
    { name: 'Isi', text: 'Tingginya mengikuti isinya, tanpa perlu diatur.', find: el => first(el).children[0], side: 'left' },
  ],
  values: [{ name: 'tertutup' }, { name: 'terbuka', show: el => first(el).setAttribute('open', '') }],
  states: [
    { name: 'Default', text: 'Judulnya selalu terlihat.' },
    { name: 'Hover', text: 'Warna tombolnya berubah sedikit. Cuma untuk mouse.', show: el => force(first(el), 'hover') },
    { name: 'Fokus', text: 'Muncul saat dipilih lewat keyboard.', show: el => force(first(el), 'focus') },
    { name: 'Ditekan', text: 'Tombolnya turun.', show: el => force(first(el), 'active') },
  ],
  access: [
    { name: 'Keyboard', text: 'Tab pindah ke judul berikutnya, Enter atau Space untuk membuka.' },
    { name: 'Screen reader', text: 'Judulnya heading sungguhan, lengkap dengan status terbuka atau tertutup.' },
    { name: 'Cari di halaman', text: 'Ctrl+F juga menemukan isi yang tertutup, lalu membukanya.' },
  ],
  textOf: el => inner(first(el), '.text'),
};
