import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-stepper',
  name: 'Stepper',
  group: 'Form',
  fill: true,
  summary: 'Tambah dan kurangi, tahan kalau mau cepat.',
  html: `<tac-stepper label="Nasi goreng gerobak" value="2" max="20" unit="piring"></tac-stepper>
<tac-stepper label="Uang patungan" value="95000" max="200000" step="5000" unit="rupiah"></tac-stepper>`,
  notes: [
    {
      title: 'Cuma digit yang berubah yang bergerak',
      text: 'Dari 19 ke 20 dua-duanya bergulir, dari 20 ke 21 cuma satuannya. Naik bergulir ke atas, turun ke bawah, dan tap beruntun tidak mengantre.',
    },
    {
      title: 'Tahan untuk mengulang',
      text: 'Makin lama ditahan makin cepat. Berhenti seketika saat jari diangkat atau keluar dari tombol.',
    },
    {
      title: 'Mentok terasa mentok',
      text: 'Di batas, angkanya mendorong balik sedikit dan tombolnya meredup, tapi fokus keyboard tidak hilang.',
    },
    {
      title: 'Bisa diketik langsung',
      text: 'Tap angkanya lalu ketik. Tombol panah, Page Up, Page Down, Home, dan End juga jalan, tanpa animasi.',
    },
  ],
};
