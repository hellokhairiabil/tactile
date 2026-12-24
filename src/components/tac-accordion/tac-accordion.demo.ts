import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-accordion',
  name: 'Accordion',
  group: 'Layout',
  fill: true,
  summary: 'Buka satu, yang lain menutup sendiri.',
  html: `<tac-accordion>
  <tac-accordion-item heading="Kenapa ada ubin kuning di trotoar?" open>
    <p>Itu jalur pemandu untuk tunanetra. Ubin bergaris artinya jalan terus, ubin bertitik artinya berhenti atau waspada. Jangan berdiri atau parkir di atasnya, ya.</p>
  </tac-accordion-item>
  <tac-accordion-item heading="Cara menyeberang yang aman?">
    <p>Cari zebra cross, lampu penyeberangan, atau jembatan. Lihat kanan dulu, karena di sini kendaraan melaju di lajur kiri. Tunggu sampai semuanya berhenti, termasuk motor yang menyelip di antara mobil.</p>
  </tac-accordion-item>
  <tac-accordion-item heading="Kalau trotoarnya tiba-tiba habis?">
    <p>Berhenti dan lihat sekeliling sebelum turun ke jalan. Kalau terpaksa jalan di tepi, pilih sisi yang menghadap arah datangnya kendaraan supaya kalian bisa saling melihat.</p>
  </tac-accordion-item>
  <tac-accordion-item heading="Naik bus atau kereta, siapa duluan?">
    <p>Yang turun duluan. Tunggu di samping pintu, bukan di depannya, lalu masuk setelah penumpang keluar.</p>
  </tac-accordion-item>
</tac-accordion>
<style data-demo>tac-accordion { margin-bottom: auto }</style>`,
  setup(stage) {
    // On its own page the questions come right after the h1.
    if (stage.closest('site-detail')) stage.querySelectorAll('tac-accordion-item').forEach(item => (item.level = 2));
  },
  notes: [
    {
      title: 'Judulnya tidak lari dari jari',
      text: 'Kalau item di atasnya menutup, halaman ikut di-scroll supaya judul yang kamu tap tetap di tempatnya. Kecuali halamannya sudah mentok di atas.',
    },
    {
      title: 'Yang tertutup tetap bisa dicari',
      text: 'Cari kata lewat Ctrl+F, dan item yang isinya cocok terbuka sendiri. Di browser yang belum mendukung, isinya cuma tersembunyi seperti biasa.',
    },
    {
      title: 'Berbalik tanpa loncat',
      text: 'Tap lagi sebelum animasinya selesai, dan gerakannya berbalik dari posisi terakhir. Tingginya diatur CSS grid dari 0fr ke 1fr, jadi tidak perlu diukur JavaScript.',
    },
    {
      title: 'Tombolnya tetap tertekan',
      text: 'Selama item terbuka, tombol kuningnya tetap turun dan tanda plusnya jadi minus. Statusnya terbaca tanpa bergantung pada warna.',
    },
  ],
};
