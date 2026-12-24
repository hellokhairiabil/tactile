import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-slider',
  name: 'Slider',
  group: 'Form',
  fill: true,
  summary: 'Geser, dan angkanya ikut di atas jari kamu.',
  html: `<tac-slider label="Volume bunyi penyeberangan" value="65" unit="%"></tac-slider>
<tac-slider label="Lama lampu hijau pejalan kaki" min="10" max="40" step="5" value="20" unit="detik"></tac-slider>`,
  notes: [
    {
      title: 'Balon yang ketinggalan sedikit',
      text: 'Balon angkanya miring berlawanan arah geser, sesuai kecepatan jari, lalu tegak lagi saat berhenti. Di ujung track dia tetap di dalam komponen.',
    },
    {
      title: 'Detent kalau pilihannya sedikit',
      text: 'Sampai 12 langkah, thumb meluncur pendek dari titik ke titik dengan getaran kecil. Lebih dari itu, dia menempel persis di bawah jari.',
    },
    {
      title: 'Aslinya tetap input range',
      text: 'Keyboard, touch, dan screen reader pakai perilaku bawaan browser. Yang kamu lihat cuma digambar di atasnya, dengan lebar thumb yang sama supaya ujungnya pas.',
    },
  ],
};
