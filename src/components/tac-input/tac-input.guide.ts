import type { Guide } from '../../site/guide';
import { force, inner, wordsOf } from '../../site/looks';

export const guide: Guide = {
  sample: `<tac-input style="width: 17rem" label="Harga sepeda lipat" format="rupiah" value="750000" hint="Pembeli masih bisa menawar." clearable></tac-input>`,
  short: '<tac-input style="width: 13rem" label="Email" type="email" placeholder="nama@contoh.id"></tac-input>',
  anatomy: [
    { name: 'Label', text: 'Selalu terlihat, juga setelah field-nya diisi.', find: el => wordsOf(inner(el, '.label')), side: 'top' },
    { name: 'Awalan', text: 'Cuma untuk dibaca, tidak ikut terkirim.', find: el => inner(el, '.prefix'), side: 'left' },
    { name: 'Isi', text: 'Titik ribuannya muncul selagi mengetik.', find: el => inner(el, 'input'), side: 'top', at: 0.75 },
    { name: 'Tombol kosongkan', text: 'Cuma ada kalau field-nya berisi.', find: el => inner(el, 'button'), side: 'right' },
    { name: 'Pesan', text: 'Petunjuk, atau error kalau isinya salah.', find: el => inner(el, 'p'), side: 'bottom', at: 0.2 },
  ],
  states: [
    { name: 'Kosong', text: 'Placeholder cuma contoh, bukan pengganti label.' },
    { name: 'Fokus', text: 'Garisnya mengelilingi seluruh kotak.', show: el => force(el, 'focus') },
    { name: 'Terisi', text: 'Belum diperiksa selama kamu masih mengetik.', attrs: 'value="sari@contoh.id"' },
    { name: 'Error', text: 'Muncul setelah kamu pindah dari field itu.', attrs: 'value="sari@" error="Emailnya belum lengkap."' },
    { name: 'Disabled', text: 'Tidak bisa diisi.', attrs: 'value="sari@contoh.id" disabled' },
  ],
  access: [
    { name: 'Label', text: 'Tap di label langsung memindahkan fokus ke field-nya.' },
    { name: 'Screen reader', text: 'Error dibaca begitu muncul, tanpa memindahkan fokus.' },
    { name: 'Keyboard HP', text: 'Menyesuaikan isinya: angka untuk rupiah, dan ada @ untuk email.' },
    { name: 'Ukuran teks', text: 'Minimal 16px, supaya iPhone tidak zoom sendiri.' },
  ],
  textOf: el => inner(el, 'p'),
};
