import type { Demo } from '../../site/demo';
import { drawScenes, scenes } from '../tac-carousel/scenes';

const IN_SAMPLE = 3; // the code sample needs no more to make its point
const latestFirst = [...scenes].reverse();

export const demo: Demo = {
  tag: 'tac-fold',
  name: 'Fold',
  group: 'Layout',
  fill: true,
  width: 'wide',
  summary: 'Geser pegangannya untuk menyebar foto, atau mengumpulkannya lagi.',
  html: `<tac-fold folded>
${latestFirst.map(({ file, alt }, i) => `  <img${i < IN_SAMPLE ? '' : ' data-demo'} src="${file}" alt="${alt}" />`).join('\n')}
</tac-fold>`,
  setup: drawScenes,
  notes: [
    {
      title: 'Satu angka untuk semuanya',
      text: 'Posisi, ukuran, dan kemiringan setiap foto dihitung dari satu variabel CSS yang bergerak dari 0 ke 1. Jadi semuanya selalu berpindah bersamaan.',
    },
    {
      title: 'Foto mengikuti pegangan',
      text: 'Geser pelan-pelan, dan semua foto bergerak sejauh pegangannya. Saat dilepas, posisi dan kecepatan terakhir yang menentukan foto menyebar atau terkumpul.',
    },
    {
      title: 'Bisa dibalik kapan saja',
      text: 'Tap lagi sebelum animasinya selesai, dan semua foto berbalik dari posisi terakhir.',
    },
    {
      title: 'Memantul cuma setelah swipe',
      text: 'Kalau di-tap, foto berhenti tanpa pantulan. Pantulan kecil baru muncul setelah swipe cepat, karena ada kecepatan yang diteruskan.',
    },
  ],
};
