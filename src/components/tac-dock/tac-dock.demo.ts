import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-dock',
  name: 'Dock',
  group: 'Icon',
  fill: true,
  width: 'wide',
  summary: 'Icon membesar mengikuti pointer, atau mengikuti jari di HP.',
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
      title: 'Item sebelah ikut membesar',
      text: 'Ukuran tiap item dihitung dari jaraknya ke pointer: makin dekat, makin besar. Item sebelah sudah membesar duluan, jadi pindah ke sana terasa mulus.',
    },
    {
      title: 'Item tidak lari dari pointer',
      text: 'Saat satu item membesar, yang lain bergeser memberi tempat. Titik di bawah pointer tetap diam, jadi kliknya tidak meleset.',
    },
    {
      title: 'Geser, baca, lepas',
      text: 'Layar sentuh tidak punya hover. Jadi geser jari di sepanjang dock, baca labelnya, lalu lepas di item yang kamu mau. Kalau batal, jauhkan jari dari dock sebelum dilepas.',
    },
    {
      title: 'Dihitung dari ukuran awal',
      text: 'Jarak ke pointer dihitung dari posisi item sebelum membesar. Kalau dihitung dari ukuran yang sedang berubah, item-nya akan bergetar.',
    },
  ],
};
