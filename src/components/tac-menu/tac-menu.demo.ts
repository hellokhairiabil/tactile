import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-menu',
  name: 'Menu',
  group: 'Overlay',
  width: 'small',
  summary: 'Tekan, geser ke pilihan, lepas. Atau tap seperti biasa.',
  html: `<div style="overflow: hidden; opacity: 0.99; padding: 1rem; border-radius: var(--tac-radius-l); background: var(--tac-layer-2)">
  <p style="margin: 0 0 0.75rem; overflow-wrap: anywhere">Kuitansi kos Juni.pdf</p>
  <tac-menu label="Aksi file">
    <tac-button slot="trigger" variant="secondary">Aksi</tac-button>
    <tac-menu-item icon="pencil" value="Ubah nama">Ubah nama…</tac-menu-item>
    <tac-menu-item icon="link">Salin link</tac-menu-item>
    <tac-menu-item icon="share-2" value="Bagikan">Bagikan…</tac-menu-item>
    <tac-menu-item icon="download" disabled>Unduh</tac-menu-item>
    <tac-menu-item icon="trash" variant="danger">Hapus</tac-menu-item>
  </tac-menu>
  <p data-demo role="status" style="margin: 0.75rem 0 0; min-height: 1.5em; color: var(--tac-ink-2)">Belum ada yang dipilih.</p>
</div>`,
  setup(stage) {
    const status = stage.querySelector('[role=status]')!;
    stage.querySelector('tac-menu')!.addEventListener('tacSelect', event => {
      status.textContent = `Kamu pilih ${(event as CustomEvent<string>).detail}.`;
    });
  },
  notes: [
    {
      title: 'Tidak terpotong card',
      text: 'Card di demo ini memakai overflow hidden dan opacity 0.99, yang biasanya membuat dropdown terpotong atau tertutup. Menunya tetap utuh karena tampil di top layer.',
    },
    {
      title: 'Arahnya menyesuaikan ruang',
      text: 'Kalau ruang di bawah kurang, menu terbuka ke atas dan tetap membesar dari tombolnya. Jadi pilihannya tidak tertutup tepi layar.',
    },
    {
      title: 'Tidak perlu menunggu animasi',
      text: 'Kalau ditutup sebelum selesai terbuka, gerakannya berbalik dari posisi terakhir. Lewat keyboard, menu langsung muncul tanpa animasi.',
    },
  ],
};
