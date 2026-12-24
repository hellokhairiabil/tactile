import type { Guide } from '../../site/guide';
import { force, inner, wordsOf } from '../../site/looks';

/** As if a mouse had just gone down on it. */
const press = (el: HTMLElement) => inner(el, 'input').dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', bubbles: true }));

export const guide: Guide = {
  sample: '<tac-slider style="width: 17rem" label="Volume" value="65" unit="%"></tac-slider>',
  short: '<tac-slider style="width: 13rem" label="Volume" value="65" unit="%"></tac-slider>',
  anatomy: [
    { name: 'Label', text: 'Apa yang sedang diatur.', find: el => wordsOf(inner(el, '.label')), side: 'top' },
    { name: 'Nilai', text: 'Ikut berubah selama digeser, lengkap dengan satuannya.', find: el => wordsOf(inner(el, 'output')), side: 'top' },
    { name: 'Track', text: 'Terisi dari nilai terkecil sampai handle.', find: el => inner(el, '.track'), side: 'bottom', at: 0.25 },
    { name: 'Handle', text: 'Satu-satunya yang kuning, karena ini yang digeser.', find: el => inner(el, '.thumb'), side: 'bottom' },
  ],
  states: [
    { name: 'Default', text: 'Nilainya selalu terlihat di kanan atas.' },
    { name: 'Fokus', text: 'Muncul saat dipilih lewat keyboard.', show: el => force(el, 'focus') },
    { name: 'Digeser', text: 'Angkanya juga muncul di atas jari, supaya tidak tertutup.', show: press },
    { name: 'Bertitik', text: 'Kalau cuma ada 12 langkah atau kurang.', attrs: 'max="5" value="3" unit=""' },
    { name: 'Disabled', text: 'Tidak bisa digeser.', attrs: 'disabled' },
  ],
  access: [
    { name: 'Area geser', text: 'Setinggi 44px, jauh lebih tebal dari garisnya.' },
    { name: 'Keyboard', text: 'Panah untuk satu langkah. Home dan End ke ujungnya.' },
    { name: 'Screen reader', text: 'Nilainya dibaca dengan satuannya, misalnya “20 detik”.' },
  ],
  textOf: el => inner(el, '.label'),
};
