import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-segmented',
  name: 'Segmented',
  group: 'Form',
  fill: true,
  summary: 'Pilih satu, dengan thumb yang bisa digeser seperti saklar.',
  html: `<tac-segmented label="Jadwal ronda" options="Hari, Minggu, Bulan" value="Minggu"></tac-segmented>
<tac-segmented label="Bayar iuran lewat" options="Tunai ke bendahara, Transfer bank, Dompet digital" value="Transfer bank"></tac-segmented>`,
  notes: [
    {
      title: 'Warnanya berubah persis di tepi thumb',
      text: 'Ada salinan teks dengan warna terpilih yang dipotong seukuran thumb. Saat thumb lewat di tengah kata, separuh hurufnya sudah ganti warna.',
    },
    {
      title: 'Bisa digeser seperti saklar',
      text: 'Tahan thumb lalu geser. Dia menempel di jari, ukurannya menyesuaikan teks yang dilewati, dan lemparan pendek cukup untuk pindah.',
    },
    {
      title: 'Turun jadi daftar kalau sempit',
      text: 'Yang diukur lebar teksnya, bukan lebar layar. Label panjang atau teks 200% membuat pilihannya tersusun ke bawah, bukan terpotong.',
    },
    {
      title: 'Keyboard tanpa animasi',
      text: 'Aslinya radio button, jadi tombol panah jalan seperti biasa. Thumb langsung pindah karena tombol panah sering ditekan berkali-kali.',
    },
  ],
};
