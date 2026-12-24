import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-stepper',
  name: 'Stepper',
  group: 'Form',
  fill: true,
  summary: 'Tap untuk menambah atau mengurangi, tahan kalau mau cepat.',
  html: `<tac-stepper label="Nasi goreng gerobak" value="2" max="20" unit="piring"></tac-stepper>
<tac-stepper label="Uang patungan" value="95000" max="200000" step="5000" unit="rupiah"></tac-stepper>`,
  notes: [
    {
      title: 'Cuma digit baru yang bergulir',
      text: 'Dari 18 ke 19, yang bergulir cuma angka belakangnya. Dari 19 ke 20, dua-duanya. Kalau di-tap beruntun, angkanya langsung menyusul tanpa mengantre.',
    },
    {
      title: 'Tahan untuk mengulang',
      text: 'Makin lama ditahan, makin cepat. Begitu jari diangkat atau keluar dari tombol, langsung berhenti.',
    },
    {
      title: 'Terasa kalau sudah mentok',
      text: 'Di angka paling kecil dan paling besar, angkanya terdorong sedikit lalu kembali, dan tombolnya jadi abu-abu. Fokus keyboard tetap di tombol itu.',
    },
    {
      title: 'Bisa diketik langsung',
      text: 'Tap angkanya, lalu ketik. Tombol panah, Page Up, Page Down, Home, dan End juga bisa dipakai.',
    },
  ],
};
