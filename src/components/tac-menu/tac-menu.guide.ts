import type { Guide } from '../../site/guide';
import { force, inner, restyle } from '../../site/looks';

export const guide: Guide = {
  sample: `<tac-menu label="Aksi file">
  <tac-button slot="trigger" size="sm" variant="secondary">Aksi</tac-button>
  <tac-menu-item icon="pencil">Ubah nama…</tac-menu-item>
  <tac-menu-item icon="link">Salin link</tac-menu-item>
  <tac-menu-item icon="trash" variant="danger">Hapus</tac-menu-item>
</tac-menu>`,
  short: '<tac-menu-item style="width: 9rem" icon="link">Salin link</tac-menu-item>',
  // Open, but in its place in the picture.
  setup: el => {
    if (!el.matches('tac-menu')) return;
    restyle(el, '.menu { position: static; display: block; margin-top: 8px; opacity: 1; scale: 1; }');
  },
  anatomy: [
    { name: 'Tombol', text: 'Tekan, geser ke pilihan, lalu lepas. Atau tap seperti biasa.', find: el => el.children[0], side: 'left' },
    { name: 'Pilihan', text: 'Titik tiga di belakangnya berarti masih ada langkah berikutnya.', find: el => el.children[1], side: 'right' },
    { name: 'Icon', text: 'Opsional, untuk membantu mata mencari.', find: el => inner(el.children[2], 'tac-icon'), side: 'left' },
    { name: 'Pilihan berbahaya', text: 'Merah, dan paling bawah.', find: el => el.children[3], side: 'right' },
  ],
  values: [{ name: 'default' }, { name: 'danger', attrs: 'variant="danger"' }],
  states: [
    { name: 'Default', text: 'Siap dipilih.' },
    { name: 'Ditunjuk', text: 'Penuh warna, supaya jelas mana yang akan dipilih.', show: el => force(el, 'focus', el) },
    { name: 'Keyboard', text: 'Ditambah garis tepi.', show: el => (el.setAttribute('data-keys', ''), force(el, 'focus', el)) },
    { name: 'Ditekan', text: 'Mengecil sedikit.', show: el => force(el, 'active', el) },
    { name: 'Disabled', text: 'Tetap terlihat, tapi tidak bisa dipilih.', attrs: 'disabled' },
  ],
  access: [
    { name: 'Keyboard', text: 'Enter, Space, atau panah membuka menu. Panah pindah pilihan, Escape menutup.' },
    { name: 'Ketik huruf', text: 'Ketik awal katanya untuk langsung melompat ke pilihan itu.' },
    { name: 'Fokus', text: 'Kembali ke tombolnya setelah menu ditutup.' },
  ],
  textOf: el => el.children[3],
};
