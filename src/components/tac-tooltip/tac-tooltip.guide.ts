import type { Guide } from '../../site/guide';
import { inner, restyle } from '../../site/looks';

export const guide: Guide = {
  sample: `<tac-tooltip text="Simpan buat dibaca nanti">
  <tac-button size="sm" variant="secondary">Simpan</tac-button>
</tac-tooltip>`,
  // Open, but in its place in the picture.
  setup: el => {
    const side = el.getAttribute('side') ?? 'top';
    inner(el, '.tip').dataset.side = side;
    restyle(
      el,
      `:host { position: relative; margin: 0 3rem; margin-${side}: 2.75rem; }
      .tip { --origin-x: 50%; position: absolute; ${side === 'top' ? 'bottom' : 'top'}: calc(100% + 10px); left: 50%; display: block; translate: -50% 0; opacity: 1; scale: 1; }`,
    );
  },
  anatomy: [
    { name: 'Teks', text: 'Satu kalimat pendek.', find: el => inner(el, '.tip'), side: 'top' },
    { name: 'Panah', text: 'Selalu menunjuk ke tombolnya.', find: el => inner(el, '.arrow'), side: 'right', at: 0.85 },
    { name: 'Tombol', text: 'Tetap jalan seperti biasa, dengan atau tanpa tooltip.', find: el => el.children[0], side: 'left' },
  ],
  chooseBy: 'Pilih sisi yang lebih lega. Kalau tidak muat, tooltip-nya pindah sendiri.',
  variants: [
    { name: 'top', text: 'Tidak tertutup jari atau pointer.' },
    { name: 'bottom', text: 'Untuk tombol di bagian atas layar.', attrs: 'side="bottom"' },
  ],
  access: [
    { name: 'Keyboard', text: 'Muncul saat tombolnya fokus, dan hilang dengan Escape.' },
    { name: 'Layar sentuh', text: 'Tahan tombolnya untuk melihatnya.' },
    { name: 'Screen reader', text: 'Dibaca sebagai deskripsi, setelah nama tombolnya.' },
    { name: 'Info penting', text: 'Jangan cuma ditaruh di tooltip, karena tidak semua orang akan menemukannya.' },
  ],
  textOf: el => inner(el, '.tip'),
};
