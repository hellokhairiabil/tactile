import type { Guide } from '../../site/guide';
import { force, inner, px, wordsOf, xray } from '../../site/looks';

export const guide: Guide = {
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
  chooseBy: 'Pilih dari seberapa penting aksinya.',
  states: [
    { name: 'Default', text: 'Siap ditekan.' },
    { name: 'Hover', text: 'Cuma untuk mouse.', show: el => force(el, 'hover') },
    { name: 'Fokus', text: 'Muncul saat dipilih lewat keyboard.', show: el => force(el, 'focus') },
    { name: 'Ditekan', text: 'Turun, dan ditahan minimal 90ms.', show: el => inner(el, 'button').setAttribute('data-pressed', '') },
    { name: 'Busy', text: 'Tetap turun sampai prosesnya selesai.', attrs: 'busy' },
    { name: 'Disabled', text: 'Tidak bisa ditekan.', attrs: 'disabled' },
  ],
  sizes: [
    { name: 'sm', attrs: 'size="sm"' },
    { name: 'md' },
    { name: 'lg', attrs: 'size="lg"' },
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
      show: xray,
    },
    { name: 'Keyboard', text: 'Enter dan Space menekannya, lengkap dengan gerakannya.', show: el => force(el, 'focus') },
    { name: 'Screen reader', text: 'Dibaca sesuai teksnya. Saat busy, ada kabar “Sedang diproses…”.', attrs: 'busy' },
  ],
  textOf: el => inner(el, '.face'),
};
