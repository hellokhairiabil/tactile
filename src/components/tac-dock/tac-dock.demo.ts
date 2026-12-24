import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-dock',
  name: 'Dock',
  group: 'Icon',
  fill: true,
  width: 'wide',
  summary: 'Item di sekitar pointer ikut membesar sebelum kamu sampai.',
  html: `<style data-demo>.stage.fill > tac-dock { width: calc(100% + 2rem); margin-inline: -1rem; }</style>
<tac-dock aria-label="Menu utama">
  <tac-icon-button icon="house" label="Beranda" pressed></tac-icon-button>
  <tac-icon-button icon="map-pin" label="Peta"></tac-icon-button>
  <tac-icon-button icon="train-front" label="Kereta"></tac-icon-button>
  <tac-icon-button icon="ticket" label="Tiket"></tac-icon-button>
  <tac-icon-button icon="message-circle" label="Pesan"></tac-icon-button>
  <tac-icon-button icon="bell" label="Notifikasi"></tac-icon-button>
</tac-dock>`,
  setup(stage) {
    const items = Array.from(stage.querySelectorAll('tac-icon-button'));
    stage.querySelector('tac-dock')!.addEventListener('click', event => {
      const tapped = items.find(item => item === event.target);
      if (!tapped) return;
      items.forEach(item => (item.pressed = item === tapped));
      tapped.swing();
    });
  },
  notes: [
    {
      title: 'Tetangganya bergerak duluan',
      text: 'Ukuran setiap item dihitung dari jaraknya ke pointer, mengikuti kurva lonceng. Item sebelah sudah mulai membesar sebelum kamu sampai, jadi arah gerakmu terasa dijawab.',
    },
    {
      title: 'Yang kamu tunjuk tidak kabur',
      text: 'Saat satu item membesar, yang lain memberi tempat. Titik tepat di bawah pointer tetap diam, dan tidak ada item yang bertumpuk.',
    },
    {
      title: 'Geser, baca, lepas',
      text: 'Layar sentuh tidak punya hover. Jadi geser jari di sepanjang dock, baca label di atas jarimu, lalu lepas di item yang kamu mau. Batal? Jauhkan jari dari dock sebelum melepasnya.',
    },
    {
      title: 'Diukur saat diam',
      text: 'Jarak dihitung dari posisi item sebelum membesar. Kalau dari kotak yang sedang membesar, hasilnya memengaruhi hitungan berikutnya dan item-nya bergetar.',
    },
  ],
};
