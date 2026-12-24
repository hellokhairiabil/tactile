import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-toggle',
  name: 'Toggle',
  group: 'Kontrol',
  fill: true,
  summary: 'Langsung pindah, disimpan di belakang, balik sendiri kalau gagal.',
  html: `<tac-toggle label="Notifikasi email"></tac-toggle>
<tac-checkbox data-demo label="Pura-pura server gagal"></tac-checkbox>`,
  setup(stage) {
    const fail = stage.querySelector('tac-checkbox')!;
    // A made-up server. It only fails when the visitor asks for it.
    stage.querySelector('tac-toggle')!.save = () => {
      const shouldFail = fail.checked;
      return new Promise((resolve, reject) => setTimeout(() => (shouldFail ? reject(new Error('server')) : resolve()), 900));
    };
  },
  notes: [
    {
      title: 'Tidak menunggu server',
      text: 'Posisinya pindah saat itu juga. Kalau server menolak, switch balik ke semula dan memberi tahu alasannya.',
    },
    {
      title: 'Satu request dalam satu waktu',
      text: 'Tap berkali-kali tidak mengirim banyak request. Setelah yang pertama selesai, yang dikirim cuma pilihan terakhir.',
    },
    {
      title: 'Tap atau geser',
      text: 'Geseran pendek yang cepat dihitung dari kecepatannya, bukan cuma dari jaraknya.',
    },
  ],
};
