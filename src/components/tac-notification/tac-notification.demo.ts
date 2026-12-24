import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-notification',
  name: 'Notification',
  group: 'Data',
  fill: true,
  summary: 'Satu baris kotak masuk yang menata ulang diri saat teksnya membesar.',
  html: `<tac-notification heading="Paket di pos satpam" time="10.42" unread>
  <tac-icon slot="icon" name="house"></tac-icon>
  Dititip Pak Darto, kardus cokelat atas namamu.
  <tac-button slot="actions" variant="secondary" size="sm">Sudah kuambil</tac-button>
</tac-notification>
<tac-notification heading="Badminton pindah jam" time="08.15" unread>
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
      title: 'Waktunya turun sendiri',
      text: 'Coba tombol Teks di bawah. Begitu pesannya butuh tempat, jam pindah ke bawah, padahal lebar layarnya tidak berubah.',
    },
    {
      title: 'Satu baris, satu target',
      text: 'Tap di mana saja menandai terbaca. Tombol di dalamnya tetap punya target sendiri dan tidak ikut memicu baris.',
    },
    {
      title: 'Fokus tidak hilang',
      text: 'Setelah terbaca, tombolnya tetap ada untuk keyboard dan screen reader, cuma ditandai tidak aktif.',
    },
  ],
};
