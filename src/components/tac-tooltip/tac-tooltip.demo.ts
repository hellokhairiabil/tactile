import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-tooltip',
  name: 'Tooltip',
  group: 'Overlay',
  width: 'small',
  summary: 'Yang pertama muncul setelah jeda, yang berikutnya langsung.',
  html: `<div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem">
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
      text: 'Yang pertama diberi jeda, supaya tidak muncul cuma karena pointer lewat. Setelah itu, tombol sebelah tidak perlu menunggu lagi.',
    },
    {
      title: 'Di HP, tahan tombolnya',
      text: 'Kalau ditahan, tooltip muncul tanpa menjalankan tombolnya. Kalau di-tap, tombolnya jalan seperti biasa.',
    },
    {
      title: 'Tidak terpotong card',
      text: 'Tooltip tampil di top layer lewat Popover API, jadi tidak terpengaruh overflow hidden atau z-index di sekitarnya.',
    },
  ],
};
