import type { Demo } from '../../site/demo';
import { speedOf } from '../../utils/motion';

type Look = [name: string, label: string];

const way = (icon: string, motion: string, when: string) => `<div data-demo>
<tac-button size="lg">${icon}</tac-button>
<p data-demo><b>${motion}</b> ${when}</p>
</div><!-- data-demo -->`;

// Four in a row, or two, or one when the text is large. Never three.
const style = [
  '.icon-ways { display: flex; flex-wrap: wrap; gap: 1.5rem 1rem; text-align: center; }',
  '.icon-ways > div { flex: 1 1 max(7.5rem, min(40%, (33rem - 100%) * 999)); }',
  '.icon-ways tac-icon { font-size: 1.8rem; }',
  '.icon-ways p { max-width: 8.5em; margin: 0.75rem auto 0; font-size: 0.875rem; line-height: 1.4; color: var(--tac-ink-2); text-wrap: balance; }',
  '.icon-ways b { display: block; font-size: 1rem; color: var(--tac-ink); }',
].join(' ');

export const demo: Demo = {
  tag: 'tac-icon',
  name: 'Icon',
  group: 'Dasar',
  fill: true,
  width: 'wide',
  summary: 'Empat cara bergerak, tergantung apa yang berubah.',
  html: `<style data-demo>${style}</style>
<div class="icon-ways" data-demo>
${way('<tac-icon name="play" motion="morph" label="Putar"></tac-icon>', 'Morph', 'Tombol sama, status baru')}
${way('<tac-icon name="copy" motion="swap" label="Salin link"></tac-icon>', 'Swap', 'Artinya berubah')}
${way('<tac-icon name="download" motion="draw" label="Unduh"></tac-icon>', 'Draw', 'Ada yang baru selesai')}
${way('<tac-icon name="bell" label="Notifikasi"></tac-icon>', 'Swing', 'Ada yang perlu dilihat')}
</div><!-- data-demo -->
<p role="status" class="sr-only" data-demo></p>`,
  setup(stage) {
    const [media, copy, download, bell] = Array.from(stage.querySelectorAll('tac-icon'));
    const status = stage.querySelector('[role=status]')!;
    const onTap = (icon: HTMLElement, tap: () => void) => icon.closest('tac-button')!.addEventListener('click', tap);

    /** Every tap goes to the other look. With `stay`, it returns by itself after that many ms. */
    const flip = (icon: HTMLTacIconElement, rest: Look, other: Look, stay = 0) => {
      let timer = 0;
      const show = ([name, label]: Look) => {
        Object.assign(icon, { name, label });
        if (stay) status.textContent = name === other[0] ? `${label}.` : '';
      };
      onTap(icon, () => {
        clearTimeout(timer);
        const atRest = icon.name === rest[0];
        show(atRest ? other : rest);
        if (atRest && stay) timer = window.setTimeout(() => show(rest), stay * speedOf(stage));
      });
      return () => clearTimeout(timer);
    };

    const undo = [
      flip(media, ['play', 'Putar'], ['pause', 'Jeda']),
      flip(copy, ['copy', 'Salin link'], ['check', 'Tersalin'], 1600),
      flip(download, ['download', 'Unduh'], ['check', 'Selesai diunduh'], 1600),
    ];
    onTap(bell, () => bell.swing());
    return () => undo.forEach(stop => stop());
  },
  notes: [
    {
      title: 'Gerakannya punya arti',
      text: 'Morph kalau cuma statusnya yang berganti, swap kalau artinya sudah lain, draw kalau ada yang selesai. Swing untuk icon yang perlu dilihat, misalnya lonceng notifikasi.',
    },
    {
      title: 'Bisa dibalik kapan saja',
      text: 'Icon lama disimpan sampai pergantiannya selesai. Kalau di-tap lagi sebelum itu, gerakannya berbalik dari posisi terakhir.',
    },
    {
      title: 'Morph juga jalan di Safari',
      text: 'Safari belum bisa menganimasikan path lewat CSS. Jadi bentuk setiap garis dihitung ulang di setiap frame, dari titik, sudut, dan panjangnya.',
    },
    {
      title: 'Digambar seperti pakai pena',
      text: 'Garisnya muncul satu per satu, mulai dari kiri. Jadi tanda centang digambar searah orang menulisnya.',
    },
  ],
};
