import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-slider',
  name: 'Slider',
  group: 'Form',
  fill: true,
  summary: 'Selama digeser, angkanya ikut di atas jari.',
  html: `<tac-slider label="Volume pengumuman halte" value="65" unit="%"></tac-slider>
<tac-slider label="Lama lampu hijau pejalan kaki" min="10" max="40" step="5" value="20" unit="detik"></tac-slider>`,
  notes: [
    {
      title: 'Miring sesuai kecepatan',
      text: 'Makin cepat digeser, angkanya makin miring, lalu tegak lagi begitu berhenti. Di ujung pun angkanya tidak keluar dari slider.',
    },
    {
      title: 'Ada titik kalau langkahnya sedikit',
      text: 'Dengan 12 langkah atau kurang, pegangannya pindah dari titik ke titik, disertai getaran kecil di Android. Kalau lebih, pegangannya persis mengikuti jari.',
    },
    {
      title: 'Aslinya tetap input range',
      text: 'Keyboard, sentuhan, dan screen reader tetap ditangani input bawaan browser. Yang diganti cuma tampilannya.',
    },
  ],
};
