import type { Guide } from '../../site/guide';
import { force, inner, wordsOf, xray } from '../../site/looks';

export const guide: Guide = {
  sample: '<tac-stepper style="width: 16rem" label="Nasi goreng" value="2" max="20" unit="piring"></tac-stepper>',
  short: '<tac-stepper style="width: 12rem" label="Nasi goreng" value="2" max="20" unit="piring"></tac-stepper>',
  anatomy: [
    { name: 'Label', text: 'Apa yang sedang dihitung.', find: el => wordsOf(inner(el, '.label')), side: 'top' },
    { name: 'Tombol', text: 'Tahan untuk mengulang. Makin lama, makin cepat.', find: el => inner(el, 'button'), side: 'bottom' },
    { name: 'Angka', text: 'Yang bergulir cuma digit yang berubah. Bisa juga diketik.', find: el => inner(el, '.digits'), side: 'bottom' },
    { name: 'Satuan', text: 'Opsional, dan ikut dibaca screen reader.', find: el => inner(el, '.unit'), side: 'top' },
  ],
  states: [
    { name: 'Default', text: 'Kedua tombolnya aktif.' },
    { name: 'Hover', text: 'Cuma untuk mouse.', show: el => force(el, 'hover') },
    { name: 'Fokus', text: 'Muncul saat dipilih lewat keyboard.', show: el => force(el, 'focus', inner(el, 'input')) },
    { name: 'Mentok', text: 'Tombolnya jadi abu-abu, tapi fokusnya tidak hilang.', attrs: 'value="0"' },
    { name: 'Disabled', text: 'Tidak bisa diubah.', attrs: 'disabled' },
  ],
  access: [
    { name: 'Area tap', text: 'Tiap tombol minimal 44 × 44px. Di gambar warnanya pink.', show: xray },
    { name: 'Keyboard', text: 'Panah untuk satu langkah, Page Up dan Page Down untuk sepuluh, Home dan End ke batasnya.' },
    { name: 'Screen reader', text: 'Angkanya dibaca dengan satuannya, misalnya “2 piring”.' },
  ],
  textOf: el => inner(el, '.unit'),
};
