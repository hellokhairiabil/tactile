import type { Guide } from '../../site/guide';
import { force, inner, wordsOf } from '../../site/looks';

export const guide: Guide = {
  sample: '<tac-segmented style="width: 17rem" label="Tampilan kalender" options="Hari, Minggu, Bulan" value="Bulan"></tac-segmented>',
  short: '<tac-segmented style="width: 14rem" label="Tampilan" options="Hari, Minggu, Bulan" value="Minggu"></tac-segmented>',
  anatomy: [
    { name: 'Label', text: 'Judul untuk semua pilihannya.', find: el => wordsOf(inner(el, '.label')), side: 'top' },
    { name: 'Pilihan', text: 'Dibagi sesuai panjang teksnya.', find: el => inner(el, 'label span'), side: 'bottom' },
    { name: 'Indikator', text: 'Satu-satunya yang bergerak, dan bisa digeser.', find: el => inner(el, 'label[data-checked]'), side: 'top' },
  ],
  states: [
    { name: 'Default', text: 'Selalu ada satu yang terpilih.' },
    { name: 'Fokus', text: 'Mengelilingi semuanya, karena panah memindahkan pilihannya.', show: el => force(el, 'focus') },
    { name: 'Ditekan', text: 'Teks yang ditekan mengecil sedikit.', show: el => force(el, 'active', inner(el, 'label')) },
    { name: 'Sempit', text: 'Pilihannya disusun ke bawah, jadi tidak ada yang terpotong.', attrs: 'style="width: 8rem"' },
    { name: 'Disabled', text: 'Tidak bisa diubah.', attrs: 'disabled' },
  ],
  access: [
    { name: 'Area tap', text: 'Tiap pilihan minimal 44 × 44px.' },
    { name: 'Keyboard', text: 'Sekali Tab untuk semuanya, lalu panah untuk pindah pilihan.' },
    { name: 'Screen reader', text: 'Aslinya radio button, jadi dibaca sebagai satu grup pilihan.' },
  ],
  textOf: el => inner(el, '.thumb span'),
};
