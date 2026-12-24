import type { Demo } from '../../site/demo';
import { speedOf } from '../../utils/motion';

// The buttons sit so that their icons line up with the text above, and the yellow stays 6px from the edge.
const style = [
  '.post { max-width: 19rem; border-radius: var(--tac-radius-l); background: var(--tac-layer-2); }',
  '.post p { margin: 0; padding: 1rem 1rem 0.25rem; text-wrap: pretty; }',
  '.post div { display: flex; flex-wrap: wrap; padding: 4px; }',
].join(' ');

export const demo: Demo = {
  tag: 'tac-icon-button',
  name: 'Icon Button',
  group: 'Icon',
  summary: 'Icon-nya kecil, area tap-nya selebar jempol.',
  html: `<style data-demo>${style}</style>
<article class="post" data-demo>
<p data-demo>Hujan dari Subuh. Halte sudah penuh, tapi busnya baru lewat Semanggi.</p>
<div role="group" aria-label="Aksi" data-demo>
<tac-icon-button icon="heart" label="Suka" pressed></tac-icon-button>
<tac-icon-button icon="bookmark" label="Simpan" pressed="false"></tac-icon-button>
<tac-icon-button icon="bell" label="Ingatkan" pressed="false"></tac-icon-button>
<tac-icon-button icon="copy" label="Salin link"></tac-icon-button>
</div><!-- data-demo -->
</article><!-- data-demo -->
<p role="status" class="sr-only" data-demo></p>`,
  setup(stage) {
    const [, , bell, copy] = Array.from(stage.querySelectorAll('tac-icon-button'));
    const status = stage.querySelector('[role=status]')!;
    let timer = 0;
    bell.addEventListener('tacChange', event => (event as CustomEvent<boolean>).detail && bell.swing());
    copy.addEventListener('click', () => {
      clearTimeout(timer);
      const show = (icon: string, said: string) => {
        copy.icon = icon;
        status.textContent = said; // the button keeps its name, the result is said separately
      };
      show('check', 'Link tersalin.');
      timer = window.setTimeout(() => show('copy', ''), 1600 * speedOf(copy));
    });
    return () => clearTimeout(timer);
  },
  notes: [
    {
      title: 'Yang dibesarkan area tap-nya',
      text: 'Jempol jarang mendarat tepat di icon 20px, biasanya di dekatnya. Yang menangkap tap adalah kotak 44px di sekelilingnya. Nyalakan Area tap di bawah untuk melihatnya.',
    },
    {
      title: 'Rapat tanpa rebutan',
      text: 'Kotak 44px itu ikut dihitung di layout. Tombol bisa berjajar rapat dan areanya tetap tidak bertumpuk, jadi tap di antara dua icon tidak salah sasaran.',
    },
    {
      title: 'Aktif tidak cuma soal warna',
      text: 'Hati, bookmark, dan lonceng ikut terisi saat aktif. Statusnya tetap kelihatan buat yang sulit membedakan warna.',
    },
  ],
};
