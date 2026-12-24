import type { Guide } from '../../site/guide';
import { inner, restyle } from '../../site/looks';

export const guide: Guide = {
  sample: '<tac-icon style="font-size: 2.5rem" name="bell"></tac-icon>',
  // Shows the square it is drawn in.
  setup: el => restyle(el, ':host { outline: 1px dashed var(--tac-outline); }'),
  anatomy: [
    { name: 'Kotak', text: 'Semua icon digambar di kotak 24 × 24, jadi besarnya terlihat sama.', find: el => el, side: 'left', at: 0.15 },
    { name: 'Garis', text: 'Tebalnya 2 dari 24, dengan ujung yang bulat.', find: el => inner(el, 'path:last-of-type'), side: 'top' },
    { name: 'Isi', text: 'Heart, bookmark, star, dan bell bisa diisi warna, misalnya saat aktif.', find: el => inner(el, 'path:last-of-type'), side: 'right' },
  ],
  sizes: [
    { name: 'Teks 16', attrs: 'style="font-size: 1rem"' },
    { name: 'Teks 24', attrs: 'style="font-size: 1.5rem"' },
    { name: 'Teks 32', attrs: 'style="font-size: 2rem"' },
  ],
  measures: [{ name: 'Lebar dan tinggi', of: el => el.offsetWidth }],
  access: [
    { name: 'Hiasan', text: 'Tanpa label, icon-nya dilewati screen reader. Pas untuk icon di sebelah teks.' },
    { name: 'Berarti', text: 'Isi label kalau icon-nya berdiri sendiri, supaya ada yang dibaca.' },
    { name: 'Reduced motion', text: 'Icon langsung berganti, tanpa gerakan.' },
  ],
};
