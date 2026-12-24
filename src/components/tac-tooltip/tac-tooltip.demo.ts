import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-tooltip',
  name: 'Tooltip',
  group: 'Overlay',
  width: 'small',
  summary: 'Menunggu sebentar di awal, lalu tetangganya langsung muncul.',
  html: `<div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 0.75rem">
  <tac-tooltip text="Simpan buat dibaca nanti">
    <tac-button variant="secondary" size="sm">Simpan</tac-button>
  </tac-tooltip>
  <tac-tooltip text="Kirim link ke teman kos">
    <tac-button variant="secondary" size="sm">Bagikan</tac-button>
  </tac-tooltip>
  <tac-tooltip text="Pindahkan ke arsip">
    <tac-button variant="secondary" size="sm">Arsipkan</tac-button>
  </tac-tooltip>
</div>`,
  notes: [
    {
      title: 'Tooltip kedua langsung muncul',
      text: 'Yang pertama menunggu supaya tidak muncul cuma karena pointer lewat. Setelah itu, pindah ke tombol sebelah tidak perlu menunggu lagi.',
    },
    {
      title: 'Di HP, tahan tombolnya',
      text: 'Long press menampilkan tooltip tanpa menjalankan tombolnya. Tap biasa tetap jadi tap.',
    },
    {
      title: 'Tidak bisa terpotong card',
      text: 'Tooltip dirender di top layer lewat Popover API, jadi overflow hidden dan z-index di sekitarnya tidak berpengaruh.',
    },
  ],
};
