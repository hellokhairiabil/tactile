import type { Guide } from '../../site/guide';
import { appears, inner } from '../../site/looks';

export const guide: Guide = {
  // On a phone the picture gets as narrow as a real table there, with its columns stacked.
  sample: '<tac-table style="width: min(33rem, 100vw - 5rem)" caption="Warung Kopi Tikungan"></tac-table>',
  setup: async el => {
    Object.assign(el, {
      columns: [
        { key: 'menu', label: 'Menu', sortable: true },
        { key: 'jenis', label: 'Jenis', sortable: true },
        { key: 'harga', label: 'Harga (Rp)', sortable: true, align: 'end', format: (value: number) => value.toLocaleString('id-ID') },
      ],
      rows: [
        { menu: 'Es Teh Jumbo', jenis: 'Teh', harga: 6000 },
        { menu: 'Pisang Goreng', jenis: 'Camilan', harga: 12000 },
        { menu: 'Kopi Susu', jenis: 'Kopi', harga: 18000 },
      ],
      sort: 'harga',
    });
    await appears(el, 'tbody td');
  },
  anatomy: [
    { name: 'Judul tabel', text: 'Dibaca duluan oleh screen reader.', find: el => inner(el, 'caption'), side: 'top', at: 0.1 },
    { name: 'Judul kolom', text: 'Tap untuk mengurutkan. Tetap menempel di atas selama halaman di-scroll.', find: el => inner(el, 'th button'), side: 'left' },
    { name: 'Panah', text: 'Arah urutannya. Tap lagi untuk membaliknya.', find: el => inner(el, 'th[aria-sort="ascending"] .mark'), side: 'top' },
    { name: 'Angka', text: 'Rata kanan dan sama lebar, jadi gampang dibandingkan.', find: el => inner(el, 'tbody td[data-align="end"]'), side: 'right' },
  ],
  access: [
    { name: 'Keyboard', text: 'Judul kolomnya tombol biasa: Tab untuk pindah, Enter atau Space untuk mengurutkan.' },
    { name: 'Screen reader', text: 'Urutan barunya langsung diumumkan, misalnya “Diurutkan menurut Harga”.' },
    { name: 'Layar sempit', text: 'Kolomnya disusun ke bawah, lengkap dengan namanya masing-masing.' },
  ],
  textOf: el => inner(el, 'tbody td'),
};
