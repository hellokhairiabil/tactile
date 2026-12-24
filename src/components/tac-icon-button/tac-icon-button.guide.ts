import type { Guide } from '../../site/guide';
import { force, inner, px, xray } from '../../site/looks';

export const guide: Guide = {
  sample: '<tac-icon-button style="outline: 1px dashed var(--tac-outline)" icon="bookmark" label="Simpan" pressed></tac-icon-button>',
  short: '<tac-icon-button icon="bookmark" label="Simpan"></tac-icon-button>',
  anatomy: [
    { name: 'Icon', text: 'Terisi penuh saat aktif, kalau bentuknya bisa diisi.', find: el => inner(el, 'tac-icon'), side: 'top' },
    { name: 'Permukaan', text: 'Kuning saat aktif, transparan saat tidak.', find: el => inner(el, '.face'), side: 'left' },
    { name: 'Area tap', text: 'Kotak 44px di sekelilingnya. Ikut dihitung di layout, jadi tidak pernah tumpang tindih.', find: el => el, side: 'right' },
  ],
  values: [{ name: 'off', attrs: 'pressed="false"' }, { name: 'on', attrs: 'pressed' }],
  states: [
    { name: 'Default', text: 'Cuma icon-nya yang terlihat.' },
    { name: 'Hover', text: 'Latarnya muncul. Cuma untuk mouse.', show: el => force(el, 'hover') },
    { name: 'Fokus', text: 'Muncul saat dipilih lewat keyboard.', show: el => force(el, 'focus') },
    { name: 'Ditekan', text: 'Permukaannya mengecil sedikit.', show: el => force(el, 'active') },
    { name: 'Disabled', text: 'Tidak bisa ditekan.', attrs: 'disabled' },
  ],
  sizes: [{ name: 'sm', attrs: 'size="sm"' }, { name: 'md' }],
  measures: [
    { name: 'Area tap', of: el => el.offsetWidth },
    { name: 'Permukaan', of: el => inner(el, '.face').offsetWidth },
    { name: 'Icon', of: el => px(getComputedStyle(inner(el, 'tac-icon')).width) },
    { name: 'Radius', of: el => px(getComputedStyle(inner(el, 'button')).borderTopLeftRadius) },
  ],
  access: [
    { name: 'Area tap', text: 'Tetap 44px, juga di ukuran sm. Di gambar warnanya pink.', attrs: 'size="sm"', show: xray },
    { name: 'Label', text: 'Wajib diisi, karena screen reader tidak bisa membaca gambar.' },
    { name: 'Screen reader', text: 'Membaca label-nya, ditambah statusnya kalau tombol itu bisa aktif.' },
  ],
};
