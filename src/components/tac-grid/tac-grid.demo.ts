import type { Demo } from '../../site/demo';

const districts = [
  ['Menteng', 'Pusat'],
  ['Tebet', 'Selatan'],
  ['Rawamangun', 'Timur'],
  ['Cikini', 'Pusat'],
  ['Sunter', 'Utara'],
  ['Palmerah', 'Barat'],
  ['Kemang', 'Selatan'],
  ['Cakung', 'Timur'],
  ['Pluit', 'Utara'],
  ['Kalideres', 'Barat'],
];

const STEP = 24;
const NARROWEST = 150;

/** A box with a handle on its right edge, so the width can be changed without resizing the window. */
function resizable(content: HTMLElement): void {
  const box = document.createElement('div');
  box.className = 'demo-resize';
  const handle = document.createElement('div');
  handle.className = 'demo-handle';
  handle.tabIndex = 0;
  handle.setAttribute('role', 'slider');
  handle.setAttribute('aria-label', 'Lebar kotak');
  content.replaceWith(box);
  box.append(content, handle);

  const widest = () => {
    const { paddingLeft, paddingRight } = getComputedStyle(box.parentElement!);
    const room = box.parentElement!.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
    return Math.min(room, parseFloat(getComputedStyle(box).maxWidth));
  };
  const report = () => {
    const width = Math.round(box.offsetWidth);
    handle.setAttribute('aria-valuemin', String(NARROWEST));
    handle.setAttribute('aria-valuemax', String(Math.round(widest())));
    handle.setAttribute('aria-valuenow', String(width));
    handle.setAttribute('aria-valuetext', `${width} piksel`);
  };
  // The full width is left to CSS, so the box still follows the window.
  const resize = (width: number) => {
    box.style.width = width >= widest() ? '' : `${Math.max(NARROWEST, width)}px`;
    report();
  };

  handle.addEventListener('pointerdown', down => {
    if (down.button !== 0 || handle.onpointermove) return; // a second finger is ignored
    const { pointerId, clientX } = down;
    const start = box.offsetWidth;
    handle.setPointerCapture(pointerId);
    // The box is centred, so it grows on both sides: twice the distance keeps the handle under the finger.
    handle.onpointermove = move => move.pointerId === pointerId && resize(start + (move.clientX - clientX) * 2);
    handle.onlostpointercapture = () => (handle.onpointermove = null);
  });
  handle.addEventListener('keydown', event => {
    const to: Record<string, number> = {
      ArrowLeft: box.offsetWidth - STEP,
      ArrowDown: box.offsetWidth - STEP,
      ArrowRight: box.offsetWidth + STEP,
      ArrowUp: box.offsetWidth + STEP,
      Home: NARROWEST,
      End: widest(),
    };
    if (!(event.key in to)) return;
    event.preventDefault();
    resize(to[event.key]);
  });
  handle.addEventListener('focus', report);
  requestAnimationFrame(report);
}

export const demo: Demo = {
  tag: 'tac-grid',
  name: 'Grid',
  group: 'Data',
  fill: true,
  width: 'wide',
  summary: 'Menentukan sendiri jumlah kolomnya, dan itemnya meluncur ke tempat baru.',
  html: `<tac-grid min="7" gap="8">
${districts.map(([name, city]) => `  <div class="district"><b>${name}</b><small>Jakarta ${city}</small></div>`).join('\n')}
</tac-grid>
<style data-demo>.stage.fill>.demo-resize{max-width:44rem}.demo-resize{position:relative;box-sizing:border-box;margin-inline:auto;padding:.5rem 1.75rem .5rem .5rem;border:1.5px dashed var(--tac-outline);border-radius:calc(var(--tac-radius) + .5rem)}.demo-handle{position:absolute;top:0;bottom:0;right:-8px;display:grid;place-items:center;width:44px;border-radius:var(--tac-radius);cursor:ew-resize;touch-action:none}.demo-handle::after{content:'';width:12px;height:56px;border:1.5px solid var(--tac-yellow-edge);border-radius:6px;background:var(--tac-yellow);transition:scale var(--tac-fast) ease-out}.demo-handle:active::after{scale:1.15}@media (prefers-reduced-motion:reduce){.demo-handle::after{transition:none}}tac-grid>.district{display:flex;flex-direction:column;justify-content:end;min-height:3.75rem;padding:.5rem;font-size:.9375rem;border-radius:var(--tac-radius);background:var(--tac-layer-2);line-height:1.3}tac-grid>.district small{color:var(--tac-ink-2);font-size:.75rem}</style>`,
  setup(stage) {
    resizable(stage.querySelector('tac-grid')!);
  },
  notes: [
    {
      title: 'Tanpa media query',
      text: 'Jumlah kolom datang dari lebar grid dan lebar minimal item dalam em. Teks diperbesar pun kolomnya ikut berkurang.',
    },
    {
      title: 'Meluncur cuma saat kolomnya berubah',
      text: 'Selama jumlah kolom tetap, item mengikuti ukuran kotak apa adanya, jadi resize tidak terasa tertinggal.',
    },
    {
      title: 'Teksnya tidak pernah gepeng',
      text: 'Item yang melebar dibuka pelan-pelan, bukan di-scale, jadi huruf di dalamnya tetap utuh.',
    },
  ],
};
