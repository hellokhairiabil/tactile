import type { Guide } from '../../site/guide';
import { appears, force, inner, restyle } from '../../site/looks';

const toast = async (el: HTMLElement, message: string) => {
  const shown = el.shadowRoot!.querySelectorAll('li').length;
  await (el as HTMLTacToasterElement).show(message);
  await appears(el, `li:nth-child(${shown + 1})`);
};

const stack = async (el: HTMLElement) => {
  await toast(el, 'Undangan terkirim');
  await toast(el, 'Perubahan disimpan');
};

export const guide: Guide = {
  // Stays, and doesn't nudge.
  sample: '<tac-toaster duration="999999999" hint-after="999999999"></tac-toaster>',
  setup: async el => {
    el.showPopover = () => {}; // or it would cover the page
    restyle(el, ':host { position: relative; left: auto; bottom: auto; translate: none; width: 15rem; }');
    await toast(el, 'Link disalin');
  },
  anatomy: [
    { name: 'Pegangan', text: 'Garis kuning ini tanda toast-nya bisa digeser.', find: el => inner(el, '.grip'), side: 'bottom' },
    { name: 'Pesan', text: 'Pendek saja, paling banyak dua baris.', find: el => inner(el, 'li span'), side: 'top', at: 0.2 },
    { name: 'Tombol tutup', text: 'Untuk yang tidak bisa atau tidak mau swipe.', find: el => inner(el, 'li button'), side: 'bottom' },
  ],
  states: [
    { name: 'Satu', text: 'Hilang sendiri setelah beberapa detik.' },
    { name: 'Menumpuk', text: 'Yang terbaru di depan, dan paling banyak tiga yang tampil.', show: stack },
    {
      name: 'Terbuka',
      text: 'Tap atau hover untuk membaca semuanya. Timer-nya ikut berhenti.',
      show: async el => {
        await stack(el);
        const list = inner(el, 'ol');
        list.matches = () => true; // it checks whether the mouse is really there
        list.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
      },
    },
    { name: 'Digeser', text: 'Ikut jari ke kiri atau ke kanan, lalu menutup.', show: el => inner(el, 'li').style.setProperty('--drag', '1.5rem') },
    { name: 'Fokus', text: 'Muncul saat dipilih lewat keyboard.', show: el => force(el, 'focus', inner(el, 'li')) },
  ],
  access: [
    { name: 'Screen reader', text: 'Pesannya dibaca begitu muncul, tanpa memindahkan fokus.' },
    { name: 'Keyboard', text: 'Escape atau Delete menutup toast yang sedang fokus.' },
    { name: 'Waktu baca', text: 'Timer-nya berhenti selama tumpukannya terbuka, atau kamu pindah ke tab lain.' },
  ],
  textOf: el => inner(el, 'li span'),
};
