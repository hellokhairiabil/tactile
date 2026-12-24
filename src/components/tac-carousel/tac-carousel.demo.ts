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
  summary: 'Slide berikutnya mengintip sedikit, jadi kamu tahu masih ada lanjutannya.',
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
      title: 'Potongan kartu jadi petunjuk',
      text: 'Kartu yang terpotong di tepi memberi tahu bahwa masih ada lanjutannya, tanpa panah atau tulisan. Coba geser peek ke 0 di pengaturan: kartunya jadi terlihat seperti satu gambar yang berdiri sendiri.',
    },
    {
      title: 'Scroll-nya milik browser',
      text: 'Di layar sentuh ini scroll biasa dengan scroll snap, jadi rasanya sama dengan aplikasi lain di HP kamu. JavaScript baru ikut bekerja untuk mouse dan pegangan kuning.',
    },
    {
      title: 'Satu pegangan, bukan deretan titik',
      text: 'Titik kecil susah ditekan dan tidak bisa digeser. Pegangan ini selalu ikut posisi scroll, dan bisa kamu tarik untuk melewati banyak gambar sekaligus.',
    },
    {
      title: 'Lemparan pendek tetap dihitung',
      text: 'Saat mouse dilepas, kecepatannya diteruskan ke gerakan berikutnya. Geseran cepat yang cuma sedikit tetap pindah satu kartu, dan tidak pernah dianggap klik.',
    },
  ],
};
