import type { Demo } from '../../site/demo';

const messages = ['Perubahan disimpan', 'Link disalin', 'Undangan terkirim', 'File diarsipkan'];

export const demo: Demo = {
  tag: 'tac-toaster',
  name: 'Toast',
  group: 'Overlay',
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
    { title: 'Layar tetap lega', text: 'Paling banyak tiga toast yang tampil, dan yang terbaru ada di depan. Tap atau hover untuk melihat semuanya.' },
    { title: 'Swipe pendek sudah cukup', text: 'Toast bisa digeser ke kiri atau ke kanan. Tidak perlu jauh, asal cepat.' },
    { title: 'Tidak hilang saat dibaca', text: 'Timer-nya berhenti selama tumpukannya terbuka, toast-nya ditahan, atau kamu pindah ke tab lain.' },
  ],
};
