import type { Guide } from '../../site/guide';
import { force, inner, rendered } from '../../site/looks';

const TABS = `<tac-tabs style="width: 13rem" label="Waktu">
  <tac-tab heading="Pagi"><p>Udaranya masih sejuk.</p></tac-tab>
  <tac-tab heading="Siang"><p>Cari sisi yang teduh.</p></tac-tab>
  <tac-tab heading="Sore"><p>Semua orang pulang.</p></tac-tab>
</tac-tabs>`;

export const guide: Guide = {
  sample: TABS.replace('13rem', '17rem'),
  short: TABS,
  setup: rendered, // the tabs come from its children, one render later
  anatomy: [
    { name: 'Tab', text: 'Tempat untuk teks tebalnya disiapkan dari awal, jadi tidak pernah bergeser.', find: el => inner(el, '.tab:nth-child(3) span'), side: 'top' },
    { name: 'Indikator', text: 'Melar ke arah tab yang dipilih.', find: el => inner(el, '.tab'), side: 'top' },
    { name: 'Isi', text: 'Bisa di-swipe di layar sentuh.', find: el => el.children[0].children[0], side: 'bottom', at: 0.3 },
  ],
  states: [
    { name: 'Default', text: 'Tab yang aktif kuning dan teksnya tebal.' },
    { name: 'Hover', text: 'Teksnya jadi lebih jelas. Cuma untuk mouse.', show: el => force(el, 'hover', inner(el, '.tab:nth-child(2)')) },
    { name: 'Fokus', text: 'Muncul saat dipilih lewat keyboard.', show: el => force(el, 'focus') },
    { name: 'Ditekan', text: 'Teksnya mengecil sedikit.', show: el => force(el, 'active', inner(el, '.tab:nth-child(2) span')) },
  ],
  access: [
    { name: 'Keyboard', text: 'Panah kiri dan kanan pindah tab, dan berputar di ujungnya. Home dan End juga bisa.' },
    { name: 'Screen reader', text: 'Dibaca sebagai tab, lengkap dengan urutannya.' },
    { name: 'Area tap', text: 'Tiap tab minimal 44 × 44px.' },
  ],
  textOf: el => inner(el, '.mark span span'),
};
