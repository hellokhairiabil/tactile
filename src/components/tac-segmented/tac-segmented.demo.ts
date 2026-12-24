import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-segmented',
  name: 'Segmented',
  group: 'Form',
  fill: true,
  summary: 'Tap salah satu pilihan, atau geser indikator kuningnya.',
  html: `<tac-segmented label="Tampilan kalender" options="Hari, Minggu, Bulan" value="Minggu"></tac-segmented>
<tac-segmented label="Bayar iuran lewat" options="Tunai ke bendahara, Transfer bank, Dompet digital" value="Transfer bank"></tac-segmented>`,
  notes: [
    {
      title: 'Warna berubah tepat di tepinya',
      text: 'Teksnya ada dua lapis, dan lapis yang aktif cuma terlihat di dalam indikator. Saat indikator lewat di tengah kata, separuh hurufnya sudah ganti warna.',
    },
    {
      title: 'Bisa juga digeser',
      text: 'Tahan indikatornya, lalu geser. Lebarnya menyesuaikan pilihan yang dilewati, dan swipe pendek yang cepat sudah cukup untuk pindah.',
    },
    {
      title: 'Jadi daftar kalau sempit',
      text: 'Yang diukur lebar teksnya, bukan lebar layar. Kalau tidak muat sebaris, pilihannya disusun ke bawah, jadi tidak ada yang terpotong.',
    },
    {
      title: 'Keyboard tanpa animasi',
      text: 'Aslinya radio button, jadi tombol panah tetap bisa dipakai. Indikatornya langsung pindah, karena tombol panah sering ditekan berkali-kali.',
    },
  ],
};
