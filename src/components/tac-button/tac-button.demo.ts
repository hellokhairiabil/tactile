import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-button',
  name: 'Button',
  group: 'Kontrol',
  summary: 'Turun saat ditekan seperti tombol sungguhan.',
  html: '<tac-button>Simpan</tac-button>',
  setup(stage) {
    const button = stage.querySelector('tac-button')!;
    let timer = 0;
    // Pretends to save, so the waiting state can be seen without touching the controls.
    const save = () => {
      button.busy = true;
      timer = window.setTimeout(() => (button.busy = false), 1400);
    };
    button.addEventListener('click', save);
    return () => clearTimeout(timer);
  },
  notes: [
    {
      title: 'Yang turun cuma permukaannya',
      text: 'Kalau seluruh tombol ikut turun, tepi atasnya lepas dari pointer dan tombolnya bergetar. Di sini area tap-nya diam.',
    },
    {
      title: 'Tap sekilat apa pun tetap terlihat',
      text: 'Tap cepat bisa selesai sebelum animasinya mulai. Posisi tertekan ditahan minimal 90ms.',
    },
    {
      title: 'Selama menunggu, tombolnya tetap tertekan',
      text: 'Teksnya tidak diganti spinner, jadi kamu tetap tahu apa yang sedang diproses. Begitu selesai, tombolnya naik lagi.',
    },
  ],
};
