import type { Guide } from '../../site/guide';
import { force, inner, xray } from '../../site/looks';

const FOLD = `<tac-fold style="width: 13rem">
  <img src="/assets/scenes/hujan.svg" alt="" />
  <img src="/assets/scenes/kereta.svg" alt="" />
  <img src="/assets/scenes/jembatan.svg" alt="" />
  <img src="/assets/scenes/pohon.svg" alt="" />
  <img src="/assets/scenes/gerobak.svg" alt="" />
  <img src="/assets/scenes/halte.svg" alt="" />
</tac-fold>`;

export const guide: Guide = {
  sample: FOLD.replace('<tac-fold', '<tac-fold folded'),
  short: FOLD,
  anatomy: [
    { name: 'Tumpukan foto', text: 'Yang pertama ada di paling atas.', find: el => el.children[0], side: 'top' },
    { name: 'Track', text: 'Kiri untuk mengumpulkan, kanan untuk menyebar.', find: el => inner(el, '.track'), side: 'bottom', at: 0.85 },
    { name: 'Pegangan', text: 'Bisa di-tap atau digeser. Semua foto ikut bergerak sejauh pegangannya.', find: el => inner(el, '.handle'), side: 'bottom' },
  ],
  states: [
    { name: 'Terkumpul', text: 'Tumpukannya juga bisa di-tap untuk menyebar.', attrs: 'folded' },
    { name: 'Menyebar', text: 'Kolomnya jadi enam kalau tempatnya cukup.' },
    { name: 'Fokus', text: 'Muncul saat dipilih lewat keyboard.', attrs: 'folded', show: el => force(el, 'focus') },
  ],
  access: [
    { name: 'Keyboard', text: 'Enter atau Space menyebar dan mengumpulkan foto.' },
    { name: 'Screen reader', text: 'Dibaca sebagai switch bernama “Sebar foto”.' },
    { name: 'Area tap', text: 'Seluruh track, setinggi 44px. Di gambar warnanya pink.', attrs: 'folded', show: xray },
  ],
};
