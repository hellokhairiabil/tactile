import type { Demo } from '../../site/demo';
import { force } from '../../site/looks';

const inner = (el: HTMLElement, selector: string) => el.shadowRoot!.querySelector<HTMLElement>(selector)!;
const px = (value: string) => Math.round(parseFloat(value));

/** The words in the button, without its icon. */
const wordsOf = (el: HTMLElement) => {
  const range = document.createRange();
  range.selectNode(el.lastChild!);
  return range;
};

export const demo: Demo = {
  tag: 'tac-button',
  name: 'Button',
  group: 'Kontrol',
  summary: 'Turun saat ditekan, seperti tombol sungguhan.',
  html: '<tac-button>Simpan</tac-button>',
  setup(stage) {
    const button = stage.querySelector('tac-button')!;
    let timer = 0;
    // Pretends to save, so the waiting state can be seen without touching the controls.
    const save = () => {
      button.busy = true;
      timer = window.setTimeout(() => (button.busy = false), 1400);
    };
    button.addEventListener('click', save);
    return () => clearTimeout(timer);
  },
  guide: {
    sample: '<tac-button><tac-icon name="bookmark"></tac-icon>Simpan</tac-button>',
    short: '<tac-button size="sm">Oke</tac-button>',
    anatomy: [
      { name: 'Icon', text: 'Opsional, selalu di depan teks.', find: el => el.querySelector('tac-icon')!, side: 'top' },
      { name: 'Teks', text: 'Kata kerja, sesuai apa yang akan terjadi.', find: wordsOf, side: 'top' },
      { name: 'Permukaan', text: 'Satu-satunya bagian yang turun saat ditekan.', find: el => inner(el, '.face'), side: 'bottom', at: 0.25 },
      { name: 'Tepi bawah', text: 'Tertutup permukaannya saat turun, jadi tombol terlihat tertekan.', find: el => inner(el, 'button'), side: 'bottom', at: 0.75 },
    ],
    variants: [
      { name: 'primary', text: 'Aksi utama. Cukup satu dalam satu layar.' },
      { name: 'secondary', text: 'Aksi lain di sebelahnya.', attrs: 'variant="secondary"' },
      { name: 'ghost', text: 'Aksi kecil yang tidak perlu menonjol.', attrs: 'variant="ghost"' },
      { name: 'danger', text: 'Menghapus, atau yang susah dibatalkan.', attrs: 'variant="danger"' },
    ],
    states: [
      { name: 'Default', text: 'Siap ditekan.' },
      { name: 'Hover', text: 'Cuma untuk mouse.', show: el => force(el, 'hover') },
      { name: 'Fokus', text: 'Muncul saat dipilih lewat keyboard.', show: el => force(el, 'focus-visible') },
      { name: 'Ditekan', text: 'Turun, dan ditahan minimal 90ms.', show: el => inner(el, 'button').setAttribute('data-pressed', '') },
      { name: 'Busy', text: 'Tetap turun sampai prosesnya selesai.', attrs: 'busy' },
      { name: 'Disabled', text: 'Tidak bisa ditekan.', attrs: 'disabled' },
    ],
    sizes: [
      { name: 'sm', text: '', attrs: 'size="sm"' },
      { name: 'md', text: '' },
      { name: 'lg', text: '', attrs: 'size="lg"' },
    ],
    measures: [
      { name: 'Tinggi', of: el => el.offsetHeight },
      { name: 'Area tap', of: el => px(getComputedStyle(inner(el, 'button'), '::before').height) },
      { name: 'Jarak kiri dan kanan', of: el => px(getComputedStyle(inner(el, '.face')).paddingLeft) },
      { name: 'Teks', of: el => px(getComputedStyle(inner(el, 'button')).fontSize) },
      { name: 'Radius', of: el => px(getComputedStyle(inner(el, 'button')).borderTopLeftRadius) },
    ],
    access: [
      {
        name: 'Area tap',
        text: 'Minimal 44px, walaupun tombolnya lebih pendek. Di gambar warnanya pink.',
        show: el => el.style.setProperty('--tac-xray', '#d6006e'),
      },
      { name: 'Keyboard', text: 'Enter dan Space menekannya, lengkap dengan gerakannya.', show: el => force(el, 'focus-visible') },
      { name: 'Screen reader', text: 'Dibaca sesuai teksnya. Saat busy, ada kabar “Sedang diproses…”.', attrs: 'busy' },
    ],
    textOf: el => inner(el, '.face'),
  },
  notes: [
    {
      title: 'Yang turun cuma permukaannya',
      text: 'Kalau seluruh tombol ikut turun, klik di tepi atasnya bisa tidak terhitung, karena tombolnya sudah pindah dari bawah pointer. Di sini area tap-nya diam.',
    },
    {
      title: 'Tap cepat tetap terlihat',
      text: 'Tap yang sangat cepat bisa selesai sebelum tombolnya sempat terlihat turun. Jadi posisi tertekannya ditahan minimal 90ms.',
    },
    {
      title: 'Tetap tertekan selama proses',
      text: 'Teksnya tidak diganti spinner, jadi kamu tetap tahu apa yang sedang diproses. Begitu selesai, tombolnya naik lagi.',
    },
  ],
};
