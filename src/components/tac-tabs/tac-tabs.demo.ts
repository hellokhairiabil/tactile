import type { Demo } from '../../site/demo';
import { scenes } from '../tac-carousel/scenes';

const picture = (file: string) => {
  const { src, alt } = scenes.find(scene => scene.src.endsWith(file))!;
  return `<img src="${src}" alt="${alt}" />`;
};

export const demo: Demo = {
  tag: 'tac-tabs',
  name: 'Tabs',
  group: 'Layout',
  fill: true,
  summary: 'Indikatornya melar ke tab yang dipilih, dan isinya masuk dari arah yang sama.',
  html: `<tac-tabs label="Jalan kaki sepanjang hari">
  <tac-tab heading="Pagi">
    ${picture('gerobak.svg')}
    <p>Udaranya masih sejuk dan trotoarnya masih lega. Kalau bisa memilih, ini jam terbaik untuk jalan kaki.</p>
  </tac-tab>
  <tac-tab heading="Siang">
    <p>Cari sisi jalan yang teduh, bawa minum, dan jangan buru-buru. Lima menit di bawah pohon rasanya jauh berbeda.</p>
  </tac-tab>
  <tac-tab heading="Sore">
    ${picture('kereta.svg')}
    <p>Semua orang pulang di jam yang sama. Kalau tidak dikejar waktu, tunggu sebentar sampai agak sepi.</p>
  </tac-tab>
  <tac-tab heading="Malam">
    <p>Pilih jalan yang terang dan pakai baju berwarna cerah supaya terlihat dari jauh.</p>
    <p>Saat musim hujan, simpan payung lipat di tas. Hati-hati, ubin yang basah itu licin.</p>
  </tac-tab>
</tac-tabs>
<style data-demo>tac-tabs { margin-bottom: auto } tac-tab img { display: block; width: 100%; aspect-ratio: 2; object-fit: cover; object-position: 50% 40%; margin-bottom: 0.75rem; border-radius: var(--tac-radius-s); outline: 1px solid color-mix(in srgb, var(--tac-ink) 10%, transparent); outline-offset: -1px } tac-tab p { margin: 0; text-wrap: pretty } tac-tab p + p { margin-top: 0.75em }</style>`,
  notes: [
    {
      title: 'Melar, bukan cuma geser',
      text: 'Tepi depan indikator sampai duluan, tepi belakangnya menyusul. Dilihat sekilas pun jelas pindahnya ke kiri atau ke kanan.',
    },
    {
      title: 'Warna berubah tepat di tepinya',
      text: 'Labelnya ada dua lapis, dan lapis yang aktif cuma terlihat di dalam indikator. Satu huruf bisa setengah biasa dan setengah aktif.',
    },
    {
      title: 'Isinya bisa di-swipe',
      text: 'Di layar sentuh, indikator dan tinggi panel ikut bergerak sejauh jari. Di tab pertama dan terakhir geserannya terasa berat, tanda tidak ada tab lagi.',
    },
    {
      title: 'Label tidak bergeser',
      text: 'Teks tebal lebih lebar dari teks biasa. Tempatnya disiapkan dari awal, jadi tab di sebelahnya diam saat pilihan berubah.',
    },
  ],
};
