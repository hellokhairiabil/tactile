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
  summary: 'Foto terkumpul jadi satu tumpukan, lalu menyebar lagi ke tempatnya.',
  html: `<tac-fold folded>
${latestFirst.map(({ file, alt }, i) => `  <img${i < IN_SAMPLE ? '' : ' data-demo'} src="${file}" alt="${alt}" />`).join('\n')}
</tac-fold>`,
  setup: drawScenes,
  notes: [
    {
      title: 'Satu angka untuk semuanya',
      text: 'Posisi, ukuran, kemiringan, sudut, dan tinggi komponen dihitung CSS dari satu variabel yang bergerak antara 0 dan 1. Karena sumbernya satu, tidak ada yang tertinggal.',
    },
    {
      title: 'Bisa berhenti di tengah',
      text: 'Tarik pegangannya pelan-pelan dan setiap foto ikut persis. Saat dilepas, posisi dan kecepatan jarimu menentukan arahnya.',
    },
    {
      title: 'Berubah pikiran itu biasa',
      text: 'Tap lagi sebelum selesai dan semua foto berbalik dari tempatnya sekarang, tanpa lompat dan tanpa menunggu animasinya habis.',
    },
    {
      title: 'Memantul cuma kalau dilempar',
      text: 'Tap biasa berhenti dengan tenang. Pantulan kecil baru muncul kalau pegangannya kamu lempar, karena baru saat itu ada tenaga yang diteruskan.',
    },
  ],
};
