import type { Demo } from '../../site/demo';

const messages = ['Perubahan disimpan', 'Link disalin', 'Undangan terkirim', 'File diarsipkan'];

export const demo: Demo = {
  tag: 'tac-toaster',
  name: 'Toast',
  group: 'Overlay',
  width: 'small',
  summary: 'Menumpuk rapi, swipe untuk menutup.',
  html: `<tac-button>Tampilkan toast</tac-button>
<tac-toaster></tac-toaster>`,
  setup(stage) {
    const button = stage.querySelector('tac-button')!;
    const toaster = stage.querySelector('tac-toaster')!;
    let count = 0;
    button.addEventListener('click', () => toaster.show(messages[count++ % messages.length]));
    toaster.addEventListener('tacEmpty', () => button.focus());
  },
  notes: [
    { title: 'Layar tetap lega', text: 'Toast terbaru ada di depan. Tap atau hover untuk melihat semuanya.' },
    { title: 'Swipe pendek juga bisa', text: 'Tidak perlu digeser jauh. Swipe pendek yang cepat sudah cukup untuk menutup toast.' },
    { title: 'Tidak hilang saat dibaca', text: 'Timer berhenti selama stack terbuka, toast sedang ditahan, atau kamu pindah tab.' },
  ],
};
