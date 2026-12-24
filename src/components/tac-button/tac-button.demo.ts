import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-button',
  name: 'Button',
  group: 'Kontrol',
  summary: 'Turun saat ditekan, seperti tombol sungguhan.',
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
      text: 'Kalau seluruh tombol ikut turun, klik di tepi atasnya bisa tidak terhitung, karena tombolnya sudah pindah dari bawah pointer. Di sini area tap-nya diam.',
    },
    {
      title: 'Tap cepat tetap terlihat',
      text: 'Tap yang sangat cepat bisa selesai sebelum tombolnya sempat terlihat turun. Jadi posisi tertekannya ditahan minimal 90ms.',
    },
    {
      title: 'Tetap tertekan selama proses',
      text: 'Teksnya tidak diganti spinner, jadi kamu tetap tahu apa yang sedang diproses. Begitu selesai, tombolnya naik lagi.',
    },
  ],
};
