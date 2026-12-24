import type { Guide } from '../../site/guide';
import { force, inner, wordsOf, xray } from '../../site/looks';

export const guide: Guide = {
  sample: '<tac-checkbox label="Jas hujan" checked></tac-checkbox>',
  short: '<tac-checkbox label="Topi"></tac-checkbox>',
  anatomy: [
    { name: 'Kotak', text: 'Gelap kalau dicentang.', find: el => inner(el, '.box'), side: 'bottom' },
    { name: 'Centang', text: 'Digambar dalam satu goresan.', find: el => inner(el, 'path'), side: 'top' },
    { name: 'Label', text: 'Bisa di-tap juga, dan kotaknya sejajar dengan baris pertamanya.', find: el => wordsOf(inner(el, '.text')), side: 'top' },
  ],
  values: [{ name: 'kosong' }, { name: 'dicentang', attrs: 'checked' }, { name: 'sebagian', attrs: 'indeterminate' }],
  states: [
    { name: 'Default', text: 'Siap dicentang.' },
    { name: 'Fokus', text: 'Muncul saat dipilih lewat keyboard.', show: el => force(el, 'focus') },
    { name: 'Ditekan', text: 'Kotaknya mengecil sedikit.', show: el => force(el, 'active', inner(el, '.box')) },
    { name: 'Disabled', text: 'Tidak bisa diubah.', attrs: 'disabled' },
  ],
  access: [
    { name: 'Area tap', text: 'Kotak dan teksnya, setinggi 44px. Di gambar warnanya pink.', show: xray },
    { name: 'Keyboard', text: 'Space untuk mencentang. Hasilnya langsung muncul, tanpa animasi.' },
    { name: 'Screen reader', text: 'Status “sebagian dicentang” juga dibaca.' },
  ],
  textOf: el => inner(el, '.text'),
};
