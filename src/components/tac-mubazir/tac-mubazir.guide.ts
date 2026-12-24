import type { Guide } from '../../site/guide';
import { inner } from '../../site/looks';

export const guide: Guide = {
  sample: '<tac-mubazir style="width: 17rem" value="Ini adalah merupakan contoh."></tac-mubazir>',
  anatomy: [
    { name: 'Tulisan', text: 'Textarea biasa. Isinya tidak diubah sama sekali.', find: el => inner(el, 'textarea'), side: 'top', at: 0.8 },
    { name: 'Garis merah', text: 'Bagian dari hurufnya, digambar oleh font.', find: el => inner(el, 'textarea'), side: 'left', at: 0.25 },
    { name: 'Toggle', text: 'Mematikan garisnya, kalau kamu cuma mau membaca.', find: el => inner(el, 'tac-toggle'), side: 'bottom', at: 0.9 },
  ],
  access: [{ name: 'Screen reader', text: 'Membaca tulisannya saja. Garisnya tidak disebut, karena cuma ada di font.' }],
  textOf: el => inner(el, 'textarea'),
};
