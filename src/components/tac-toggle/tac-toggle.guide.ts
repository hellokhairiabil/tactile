import type { Guide } from '../../site/guide';
import { force, inner, wordsOf, xray } from '../../site/looks';

export const guide: Guide = {
  sample: '<tac-toggle style="width: 16rem" label="Notifikasi email" checked></tac-toggle>',
  short: '<tac-toggle style="width: 8.5rem" label="Suara"></tac-toggle>',
  anatomy: [
    { name: 'Label', text: 'Ikut menerima tap, jadi tidak harus tepat di toggle-nya.', find: el => wordsOf(inner(el, '.label')), side: 'top' },
    { name: 'Track', text: 'Abu-abu saat off, gelap saat on.', find: el => inner(el, '.track'), side: 'bottom', at: 0.25 },
    { name: 'Handle', text: 'Kuning saat on. Bisa di-tap atau digeser.', find: el => inner(el, '.knob'), side: 'top' },
  ],
  values: [{ name: 'off' }, { name: 'on', attrs: 'checked' }],
  states: [
    { name: 'Default', text: 'Pindah saat itu juga, tanpa menunggu server.' },
    { name: 'Fokus', text: 'Muncul saat dipilih lewat keyboard.', show: el => force(el, 'focus') },
    { name: 'Ditekan', text: 'Handle-nya membesar sedikit.', show: el => force(el, 'active') },
    {
      name: 'Gagal',
      text: 'Toggle balik ke posisi semula, dan pesannya muncul di bawah.',
      show: el => (inner(el, 'p').textContent = 'Gagal menyimpan. Dikembalikan ke semula.'),
    },
    { name: 'Disabled', text: 'Tidak bisa diubah.', attrs: 'disabled' },
  ],
  access: [
    { name: 'Area tap', text: 'Seluruh barisnya, setinggi 48px. Di gambar warnanya pink.', show: xray },
    { name: 'Keyboard', text: 'Space atau Enter untuk mengubahnya.' },
    { name: 'Screen reader', text: 'Dibaca sebagai switch yang on atau off. Kalau gagal disimpan, pesannya ikut dibaca.' },
  ],
  textOf: el => inner(el, '.label'),
};
