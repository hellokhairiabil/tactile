import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-dialog',
  name: 'Dialog',
  group: 'Overlay',
  width: 'small',
  summary: 'Di layar lebar jadi dialog, di HP jadi bottom sheet yang bisa digeser.',
  html: `<tac-button variant="secondary">Hapus catatan</tac-button>
<tac-dialog heading="Hapus catatan ini?">
  <p>Catatan “Belanja mingguan di pasar” akan hilang dari semua perangkatmu.</p>
  <tac-button slot="actions" variant="secondary">Batal</tac-button>
  <tac-button slot="actions" variant="danger">Hapus</tac-button>
</tac-dialog>
<p data-demo role="status" style="margin: 0 0 -2.5rem; min-height: 1.5rem"></p>`,
  setup(stage) {
    const dialog = stage.querySelector('tac-dialog')!;
    const status = stage.querySelector('[role=status]')!;
    const [opener, cancel, remove] = Array.from(stage.querySelectorAll('tac-button'));
    opener.addEventListener('click', () => {
      status.textContent = '';
      void dialog.show();
    });
    cancel.addEventListener('click', () => void dialog.close());
    remove.addEventListener('click', () => {
      status.textContent = 'Catatan dihapus.';
      void dialog.close();
    });
  },
  notes: [
    {
      title: 'Geser ke bawah untuk menutup',
      text: 'Di HP, geser bagian judulnya ke bawah. Swipe pendek yang cepat sudah cukup, tidak perlu digeser sampai bawah.',
    },
    {
      title: 'Latar mengikuti sheet',
      text: 'Makin jauh sheet digeser, makin terang latarnya. Dua-duanya dihitung dari posisi jari, jadi selalu bergerak bersamaan.',
    },
    {
      title: 'Halaman langsung bisa dipakai',
      text: 'Begitu dialog ditutup, halaman di belakangnya langsung bisa di-tap, tanpa menunggu animasinya. Kalau ditutup saat masih muncul, gerakannya berbalik dari posisi terakhir.',
    },
  ],
};
