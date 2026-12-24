import type { Guide } from '../../site/guide';
import { appears, inner } from '../../site/looks';

/** The bit of the second slide that shows. */
const peek = (el: HTMLElement) => ({
  getBoundingClientRect() {
    const { left, top, height } = el.children[1].getBoundingClientRect();
    return new DOMRect(left, top, el.getBoundingClientRect().right - left, height);
  },
});

export const guide: Guide = {
  sample: `<tac-carousel style="width: 17rem" label="Trotoar">
  <div><img src="/assets/scenes/halte.svg" alt="" /></div>
  <div><img src="/assets/scenes/pohon.svg" alt="" /></div>
  <div><img src="/assets/scenes/kereta.svg" alt="" /></div>
</tac-carousel>`,
  setup: el => appears(el, '.handle'),
  anatomy: [
    { name: 'Slide', text: 'Isinya bebas: gambar, teks, atau gabungannya.', find: el => el.children[0], side: 'top' },
    { name: 'Slide berikutnya', text: 'Sengaja terlihat sedikit, tanda masih ada lanjutannya.', find: peek, side: 'top' },
    { name: 'Pegangan', text: 'Menunjukkan posisi slide. Bisa digeser untuk melewati banyak slide.', find: el => inner(el, '.handle'), side: 'bottom' },
    { name: 'Track', text: 'Tap di mana saja untuk langsung ke sana.', find: el => inner(el, '.track'), side: 'bottom', at: 0.85 },
  ],
  access: [
    { name: 'Keyboard', text: 'Panah kiri dan kanan pindah slide. Home dan End ke ujungnya.' },
    { name: 'Screen reader', text: 'Tiap slide dibaca dengan urutannya, misalnya “2 dari 6”.' },
    { name: 'Tanpa swipe', text: 'Pegangannya juga slider, jadi slide bisa pindah tanpa menggeser gambarnya.' },
  ],
};
