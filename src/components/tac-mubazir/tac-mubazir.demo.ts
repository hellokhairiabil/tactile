import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-mubazir',
  name: 'Mubazir',
  group: 'Form',
  fill: true,
  summary: 'Menggarisi frasa yang mubazir, digambar oleh font-nya sendiri.',
  html: `<tac-mubazir value="Filmnya sangat bagus sekali. Kita kumpul agar supaya jelas. Ini sangat bagus, sekali lagi."></tac-mubazir>`,
  notes: [
    {
      title: 'Bukan JavaScript',
      text: 'Aturannya ada di dalam file font. Saat font menemukan "agar supaya", hurufnya diganti versi yang bergaris. Ukurannya cuma sekitar 8KB.',
    },
    {
      title: 'Tahu batas kata',
      text: '"Sangat bagus sekali" digaris, "sangat bagus, sekali lagi" tidak. Coba ketik "agar supaya" atau "adalah merupakan".',
    },
    {
      title: 'Cuma untuk ditampilkan',
      text: 'Halaman tidak tahu kata mana yang digaris, jadi jangan dipakai untuk validasi.',
    },
  ],
};
