import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-notification',
  name: 'Notification',
  group: 'Data',
  fill: true,
  summary: 'Satu tap menandai terbaca, dan layout menyesuaikan ukuran teks.',
  html: `<tac-notification heading="Paket di pos satpam" time="10.42" unread>
  <tac-icon slot="icon" name="house"></tac-icon>
  Kardus cokelat atas namamu, dititip ke Pak Darto.
  <tac-button slot="actions" variant="secondary" size="sm">Sudah diambil</tac-button>
</tac-notification>
<tac-notification heading="Futsal pindah jam" time="08.15" unread>
  <tac-icon slot="icon" name="calendar"></tac-icon>
  Malam ini mulai 19.30 di GOR RW 05, bukan 19.00.
</tac-notification>
<tac-notification heading="Tagihan air bulan ini" time="Kemarin">
  <tac-icon slot="icon" name="file-text"></tac-icon>
  Rp86.500, paling lambat tanggal 20.
</tac-notification>`,
  setup(stage) {
    const parcel = stage.querySelector('tac-notification')!;
    const button = parcel.querySelector('tac-button')!;
    button.addEventListener('click', () => {
      parcel.unread = false;
      // A disabled button drops the focus, so the row takes it. That needs a blur first: its own button counts as the row.
      button.blur();
      parcel.focus();
      button.textContent = 'Tercatat';
      button.disabled = true;
    });
  },
  notes: [
    {
      title: 'Jamnya pindah sendiri',
      text: 'Perbesar teks lewat tombol Teks di bawah. Begitu tempatnya kurang, jam pindah ke bawah pesan, padahal lebar layarnya tidak berubah.',
    },
    {
      title: 'Bisa di-tap di mana saja',
      text: 'Tap bagian mana pun untuk menandai terbaca. Tombol di dalamnya punya area tap sendiri, jadi tidak saling mengganggu.',
    },
    {
      title: 'Fokus tidak hilang',
      text: 'Untuk user keyboard dan screen reader, posisinya tidak loncat setelah notifikasi ditandai terbaca. Tombolnya cuma ditandai nonaktif, bukan dihilangkan.',
    },
  ],
};
