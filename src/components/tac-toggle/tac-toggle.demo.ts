import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-toggle',
  name: 'Toggle',
  group: 'Kontrol',
  fill: true,
  summary: 'Langsung pindah saat di-tap, dan balik sendiri kalau gagal disimpan.',
  html: `<tac-toggle label="Notifikasi email"></tac-toggle>
<label data-demo class="demo-check"><input type="checkbox" /> Pura-pura server gagal</label>`,
  setup(stage) {
    const fail = stage.querySelector('input')!;
    // A made-up server. It only fails when the visitor asks for it.
    stage.querySelector('tac-toggle')!.save = () => {
      const shouldFail = fail.checked;
      return new Promise((resolve, reject) => setTimeout(() => (shouldFail ? reject(new Error('server')) : resolve()), 900));
    };
  },
  notes: [
    {
      title: 'Tidak menunggu server',
      text: 'Posisinya langsung pindah, baru disimpan ke server. Kalau gagal, toggle balik ke posisi semula dan muncul pesan gagal.',
    },
    {
      title: 'Request tidak menumpuk',
      text: 'Walau di-tap berkali-kali, request-nya dikirim satu per satu. Setelah yang pertama selesai, yang dikirim cuma pilihan terakhir.',
    },
    {
      title: 'Tap atau geser',
      text: 'Tidak harus digeser sampai ujung. Swipe pendek yang cepat sudah cukup untuk memindahkannya.',
    },
  ],
};
