import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-dialog',
  name: 'Dialog',
  group: 'Overlay',
  width: 'small',
  summary: 'Dialog di layar lebar, bottom sheet yang bisa ditarik di HP.',
  html: `<tac-button variant="secondary">Hapus catatan</tac-button>
<tac-dialog heading="Hapus catatan ini?">
  <p>Catatan “Belanja mingguan di pasar” hilang dari semua perangkatmu.</p>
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
      title: 'Di HP jadi bottom sheet',
      text: 'Tarik bagian judulnya ke bawah. Swipe pendek yang cepat cukup untuk menutup, dan ditarik ke atas terasa tertahan.',
    },
    {
      title: 'Latar ikut jarimu',
      text: 'Gelapnya latar dihitung dari posisi sheet yang sama, jadi keduanya tidak pernah jalan sendiri-sendiri.',
    },
    {
      title: 'Bisa dibatalkan di tengah jalan',
      text: 'Tutup saat dialog masih muncul, geraknya berbalik dari posisi itu. Halaman di belakang langsung bisa dipakai lagi.',
    },
  ],
};
