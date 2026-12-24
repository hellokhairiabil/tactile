import type { Demo } from '../../site/demo';
import { drawScenes, type Scene, scenes } from './scenes';

const IN_SAMPLE = 2; // the code sample needs no more to make its point

const slide = ({ file, time, caption, alt }: Scene) => [
  '<div>',
  `  <img src="${file}" alt="${alt}" />`,
  `  <p><b>${time}</b> ${caption}</p>`,
  '</div>',
];

export const demo: Demo = {
  tag: 'tac-carousel',
  name: 'Carousel',
  group: 'Layout',
  fill: true,
  width: 'wide',
  summary: 'Slide berikutnya terlihat sedikit di tepi, jadi kamu tahu masih ada lanjutannya.',
  html: `<tac-carousel label="Satu trotoar dari pagi sampai malam">
${scenes
  .map(slide)
  .flatMap((lines, i) => (i < IN_SAMPLE ? lines : [lines.map(line => line.trim()).join('').replace('<div', '<div data-demo')]))
  .map(line => `  ${line}`)
  .join('\n')}
</tac-carousel>
<style data-demo>tac-carousel img { display: block; width: 100%; aspect-ratio: 4 / 3 } tac-carousel p { margin: 0; padding: 0.75rem 1rem 0.875rem; line-height: 1.4 } tac-carousel b { margin-right: 0.375rem; font-variant-numeric: tabular-nums }</style>`,
  setup: drawScenes,
  notes: [
    {
      title: 'Sengaja terpotong',
      text: 'Slide yang terpotong di tepi jadi petunjuk bahwa masih ada lanjutannya, tanpa panah atau teks. Coba ubah peek ke 0 di pengaturan, dan petunjuknya hilang.',
    },
    {
      title: 'Scroll-nya bawaan browser',
      text: 'Di layar sentuh ini scroll biasa dengan scroll snap, jadi rasanya sama seperti aplikasi lain di HP. JavaScript cuma dipakai untuk mouse, keyboard, dan pegangan kuning.',
    },
    {
      title: 'Satu pegangan, bukan deretan titik',
      text: 'Titik kecil susah di-tap dan tidak bisa digeser. Pegangan ini selalu menunjukkan posisi slide, dan bisa digeser untuk melewati banyak slide sekaligus.',
    },
    {
      title: 'Swipe pendek sudah cukup',
      text: 'Dengan mouse pun, swipe pendek yang cepat sudah pindah ke slide berikutnya. Link di dalam slide tidak ikut terbuka setelah digeser.',
    },
  ],
};
