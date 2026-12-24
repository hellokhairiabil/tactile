import type { Demo } from '../../site/demo';
import { drawScenes, scenes } from '../tac-carousel/scenes';

const picture = (file: string) => `<img src="${file}" alt="${scenes.find(scene => scene.file === file)!.alt}" />`;

export const demo: Demo = {
  tag: 'tac-tabs',
  name: 'Tabs',
  group: 'Layout',
  fill: true,
  summary: 'Tanda kuningnya melar ke tab berikutnya, isinya ikut dari arah yang sama.',
  html: `<tac-tabs label="Jalan kaki sepanjang hari">
  <tac-tab heading="Pagi">
    ${picture('gerobak.svg')}
    <p>Udara masih enak dan trotoar masih lega. Kalau bisa memilih, ini jam terbaik untuk jalan kaki.</p>
  </tac-tab>
  <tac-tab heading="Siang">
    <p>Cari sisi jalan yang teduh, bawa minum, dan jangan buru-buru. Lima menit di bawah pohon rasanya jauh berbeda.</p>
  </tac-tab>
  <tac-tab heading="Sore">
    ${picture('kereta.svg')}
    <p>Semua orang pulang di jam yang sama. Kalau tidak dikejar waktu, tunggu sebentar sampai agak sepi.</p>
  </tac-tab>
  <tac-tab heading="Malam">
    <p>Pilih jalan yang terang dan pakai baju berwarna cerah supaya kelihatan dari jauh.</p>
    <p>Saat musim hujan, simpan payung lipat di tas. Hati-hati, ubin yang basah itu licin.</p>
  </tac-tab>
</tac-tabs>
<style data-demo>tac-tabs { margin-bottom: auto } tac-tab img { display: block; width: 100%; aspect-ratio: 2; object-fit: cover; object-position: 50% 40%; margin-bottom: 0.75rem; border-radius: var(--tac-radius-s); outline: 1px solid color-mix(in srgb, var(--tac-ink) 10%, transparent); outline-offset: -1px } tac-tab p { margin: 0; text-wrap: pretty } tac-tab p + p { margin-top: 0.75em }</style>`,
  setup: drawScenes,
  notes: [
    {
      title: 'Tandanya melar, bukan cuma geser',
      text: 'Tepi depannya sampai lebih dulu, tepi belakangnya menyusul. Arahnya jadi terbaca bahkan kalau kamu cuma melihat sekilas.',
    },
    {
      title: 'Warna teks berubah tepat di tepinya',
      text: 'Ada salinan label dengan gaya aktif di atasnya, dan clip-path hanya memperlihatkan bagian di bawah tanda. Satu huruf bisa setengah biasa dan setengah aktif.',
    },
    {
      title: 'Jari yang memimpin',
      text: 'Swipe panelnya dan isi, tanda kuning, serta tingginya bergerak sejauh jarimu. Di ujung terasa berat, karena memang sudah tidak ada tab lagi.',
    },
    {
      title: 'Label tidak bergeser',
      text: 'Teks tebal lebih lebar dari teks biasa. Tempatnya sudah disiapkan dari awal, jadi tab di sebelahnya diam saat pilihan berubah.',
    },
  ],
};
