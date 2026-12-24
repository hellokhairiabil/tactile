import type { Guide } from '../../site/guide';
import { inner } from '../../site/looks';

export const guide: Guide = {
  sample: '<tac-skeleton style="width: 16rem" lines="3" loading>Kerja bakti hari Minggu.<br />Kumpul jam 07.00 di balai RW.<br />Bawa sarung tangan.</tac-skeleton>',
  short: '<tac-skeleton style="width: 15rem" lines="3">Kerja bakti hari Minggu.<br />Kumpul jam 07.00 di balai RW.<br />Bawa sarung tangan.</tac-skeleton>',
  anatomy: [
    { name: 'Garis', text: 'Setinggi satu baris teks di sekitarnya, jadi ikut membesar bersama teksnya.', find: el => inner(el, 'i'), side: 'left' },
    { name: 'Garis terakhir', text: 'Lebih pendek, seperti akhir paragraf.', find: el => inner(el, 'i:last-child'), side: 'bottom' },
  ],
  states: [
    { name: 'Memuat', text: 'Muncul kalau isinya belum siap setelah 150ms.', attrs: 'loading' },
    { name: 'Selesai', text: 'Isinya muncul di tempat yang sama, jadi halaman tidak loncat.' },
  ],
  access: [
    { name: 'Screen reader', text: 'Garisnya dilewati, dan bagian itu ditandai sedang sibuk.' },
    { name: 'Keyboard', text: 'Link di dalamnya baru bisa dipilih setelah selesai dimuat.' },
    { name: 'Reduced motion', text: 'Garisnya diam, tanpa kilau.' },
  ],
};
