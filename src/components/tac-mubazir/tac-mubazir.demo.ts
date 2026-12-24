import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-mubazir',
  name: 'Mubazir',
  group: 'Form',
  fill: true,
  summary: 'Kata mubazir otomatis digarisi, langsung oleh font-nya.',
  html: `<tac-mubazir value="Filmnya sangat bagus sekali. Datang lebih awal agar supaya dapat kursi. Ini sangat bagus, sekali lagi."></tac-mubazir>`,
  notes: [
    {
      title: 'Tanpa JavaScript',
      text: 'Aturannya ada di dalam file font. Begitu font menemukan “agar supaya”, hurufnya diganti versi yang bergaris. Ukurannya cuma sekitar 8KB.',
    },
    {
      title: 'Baru kenal tiga pola',
      text: 'Polanya “agar supaya”, “adalah merupakan”, dan “sangat … sekali”. Kalimat “sangat bagus, sekali lagi” tidak digarisi, karena ada komanya.',
    },
    {
      title: 'Cuma untuk tampilan',
      text: 'Yang tahu kata mana yang mubazir cuma font-nya. Halaman tidak bisa membacanya, jadi jangan dipakai untuk validasi.',
    },
  ],
};
