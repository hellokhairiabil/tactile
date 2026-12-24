import type { Guide } from '../../site/guide';
import { force, inner } from '../../site/looks';

const DOCK = `<tac-dock style="width: 17rem; margin-top: 2.25rem" label="Menu utama">
  <tac-icon-button icon="house" label="Beranda" pressed></tac-icon-button>
  <tac-icon-button icon="map-pin" label="Peta"></tac-icon-button>
  <tac-icon-button icon="train-front" label="Kereta"></tac-icon-button>
  <tac-icon-button icon="ticket" label="Tiket"></tac-icon-button>
  <tac-icon-button icon="bell" label="Notifikasi"></tac-icon-button>
</tac-dock>`;

/** As if a mouse were over the third item. */
const point = (el: HTMLElement) => {
  const { offsetLeft, offsetWidth } = el.children[2] as HTMLElement;
  const clientX = el.getBoundingClientRect().left + offsetLeft + offsetWidth / 2;
  inner(el, '.bar').dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', clientX, bubbles: true, composed: true }));
};

export const guide: Guide = {
  sample: DOCK.replace('<tac-dock', '<tac-dock data-pointed'),
  short: DOCK,
  setup: el => {
    if ('pointed' in el.dataset) point(el);
  },
  anatomy: [
    { name: 'Nama', text: 'Muncul di atas item yang ditunjuk, karena icon saja bisa salah tebak.', find: el => inner(el, '.tip'), side: 'top' },
    { name: 'Bar', text: 'Melebar sedikit supaya semua item tetap di dalam.', find: el => inner(el, '.face'), side: 'bottom', at: 0.94 },
    { name: 'Item', text: 'Makin dekat ke pointer, makin besar.', find: el => el.children[2], side: 'bottom' },
    { name: 'Item aktif', text: 'Kuning, dan cuma satu.', find: el => el.children[0], side: 'bottom' },
  ],
  states: [
    { name: 'Default', text: 'Semua item sama besar.' },
    { name: 'Ditunjuk', text: 'Item di bawah pointer membesar, sebelahnya ikut sedikit.', show: point },
    {
      name: 'Fokus',
      text: 'Lewat keyboard pun item-nya membesar dan namanya muncul.',
      show: el => (point(el), force(el.children[2] as HTMLElement, 'focus')),
    },
  ],
  access: [
    { name: 'Keyboard', text: 'Panah kiri dan kanan pindah item. Home dan End ke ujungnya.' },
    { name: 'Screen reader', text: 'Membaca nama tiap item. Nama yang muncul di atasnya cuma untuk dilihat.' },
    { name: 'Reduced motion', text: 'Item tidak membesar, cukup diberi latar.' },
  ],
  textOf: el => inner(el, '.tip'),
};
