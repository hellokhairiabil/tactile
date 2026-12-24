import type { Guide } from '../../site/guide';
import { inner, restyle, wordsOf } from '../../site/looks';

export const guide: Guide = {
  sample: `<tac-dialog heading="Hapus catatan ini?">
  <p>Catatan “Belanja” akan hilang dari semua perangkatmu.</p>
  <tac-button slot="actions" size="sm" variant="secondary">Batal</tac-button>
  <tac-button slot="actions" size="sm" variant="danger">Hapus</tac-button>
</tac-dialog>`,
  // Only the panel, without covering the page.
  setup: el =>
    restyle(
      el,
      `:host { display: block; width: 17rem; }
      dialog { position: static; display: block; height: auto; padding: 0; overflow: visible; }
      .scrim { display: none; }
      .panel { width: auto; opacity: 1; scale: 1; translate: none; }`,
    ),
  anatomy: [
    { name: 'Judul', text: 'Langsung menyebut apa yang akan terjadi.', find: el => wordsOf(inner(el, 'h2')), side: 'top' },
    { name: 'Isi', text: 'Akibatnya, dalam satu atau dua kalimat.', find: el => el.children[0], side: 'left' },
    { name: 'Aksi', text: 'Namanya kata kerja, bukan “OK”.', find: el => el.children[2], side: 'right' },
    { name: 'Batal', text: 'Selalu ada jalan keluar yang aman.', find: el => el.children[1], side: 'left' },
  ],
  access: [
    { name: 'Fokus', text: 'Pindah ke dalam dialog saat terbuka, dan kembali ke tombol semula saat ditutup.' },
    { name: 'Keyboard', text: 'Escape untuk menutup.' },
    { name: 'Screen reader', text: 'Judulnya dibaca begitu terbuka, ditambah isinya kalau pendek.' },
  ],
  textOf: el => inner(el, '.body'),
};
