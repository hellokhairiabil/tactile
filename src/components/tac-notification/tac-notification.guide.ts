import type { Guide } from '../../site/guide';
import { force, inner, wordsOf } from '../../site/looks';

export const guide: Guide = {
  sample: `<tac-notification style="width: 19rem" heading="Paket di pos satpam" time="10.42" unread>
  <tac-icon slot="icon" name="house"></tac-icon>
  Dititip ke Pak Darto.
  <tac-button slot="actions" variant="secondary" size="sm">Sudah diambil</tac-button>
</tac-notification>`,
  short: `<tac-notification style="width: 14rem" heading="Futsal pindah" time="08.15">
  <tac-icon slot="icon" name="calendar"></tac-icon>
  Mulai jam 19.30.
</tac-notification>`,
  anatomy: [
    { name: 'Icon', text: 'Dari mana kabarnya.', find: el => inner(el, '.icon'), side: 'bottom' },
    { name: 'Titik', text: 'Tanda belum dibaca. Judulnya juga lebih tebal, jadi tidak cuma soal warna.', find: el => inner(el, '.dot'), side: 'top' },
    { name: 'Judul', text: 'Intinya, supaya cukup dibaca sekilas.', find: el => wordsOf(inner(el, 'button')), side: 'top' },
    { name: 'Waktu', text: 'Pindah ke bawah pesan kalau tempatnya kurang.', find: el => inner(el, '.time'), side: 'top' },
    { name: 'Aksi', text: 'Opsional, dengan area tap sendiri.', find: el => el.querySelector('tac-button')!, side: 'bottom' },
  ],
  values: [{ name: 'belum dibaca', attrs: 'unread' }, { name: 'sudah dibaca' }],
  states: [
    { name: 'Default', text: 'Tap di mana saja untuk menandai terbaca.' },
    { name: 'Fokus', text: 'Mengelilingi seluruh kartunya, sama dengan area tap-nya.', show: el => force(el, 'focus') },
    { name: 'Ditekan', text: 'Mengecil sedikit, selama belum dibaca.', show: el => force(el, 'active') },
  ],
  access: [
    { name: 'Screen reader', text: 'Judul, status, pesan, dan waktunya dibaca berurutan.' },
    { name: 'Fokus', text: 'Tetap di tempatnya setelah notifikasi ditandai terbaca.' },
    { name: 'Teks besar', text: 'Icon-nya tidak ikut membesar, jadi tempatnya dipakai untuk teks.' },
  ],
  textOf: el => inner(el, '#message'),
};
