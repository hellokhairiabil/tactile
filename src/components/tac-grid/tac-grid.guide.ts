import type { Guide } from '../../site/guide';

const items = ['Tebet', 'Cikini', 'Pluit', 'Sunter', 'Kemang', 'Cakung']
  .map(name => `<div style="padding: 0.75rem 0; border-radius: var(--tac-radius-s); background: var(--tac-layer-1); text-align: center">${name}</div>`)
  .join('');

export const guide: Guide = {
  sample: `<tac-grid style="width: 17rem" column-width="5" gap="8">${items}</tac-grid>`,
  anatomy: [
    { name: 'Item', text: 'Isinya bebas, tinggi satu baris disamakan.', find: el => el.children[0], side: 'top' },
    { name: 'Kolom', text: 'Selebar column-width atau lebih, sampai barisnya penuh.', find: el => el.children[2], side: 'top' },
    { name: 'Jarak', text: 'Sama ke samping dan ke bawah.', find: el => el.children[0], side: 'bottom', at: 1.05 },
  ],
  sizes: [
    { name: 'sempit', attrs: 'style="width: 6rem"' },
    { name: 'sedang', attrs: 'style="width: 11rem"' },
    { name: 'lebar', attrs: 'style="width: 16rem"' },
  ],
  measures: [
    { name: 'Lebar grid', of: el => el.offsetWidth },
    { name: 'Lebar item', of: el => (el.children[0] as HTMLElement).offsetWidth },
    { name: 'Jumlah kolom', of: el => new Set(Array.from(el.children, item => (item as HTMLElement).offsetLeft)).size },
  ],
  access: [
    { name: 'Urutan baca', text: 'Sama dengan urutan di HTML, berapa pun kolomnya.' },
    { name: 'Teks besar', text: 'Kolomnya berkurang sendiri, jadi teksnya tidak terpotong.' },
    { name: 'Reduced motion', text: 'Item langsung pindah, tanpa bergeser.' },
  ],
};
