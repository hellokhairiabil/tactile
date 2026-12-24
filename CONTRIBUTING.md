# Ikut bikin tactile

Siapa pun boleh ikut, dari benerin typo sampai nambah komponen.

## Sebelum mulai

- **Perbaikan kecil:** langsung buka pull request.
- **Komponen baru atau perubahan besar:** buka issue dulu, ceritakan masalah yang mau diselesaikan. Jadi arahnya cocok sebelum kamu kerja banyak.

## Menjalankan

```bash
npm install
npm run dev    # coba di browser
npm test       # unit test + tes browser
```

## Nambah komponen

Bikin folder `src/components/tac-nama/` berisi `tac-nama.tsx`, `tac-nama.css`, dan `tac-nama.demo.ts`. Halaman, pengaturan, daftar API, dan tes umumnya muncul sendiri. Contoh yang paling gampang ditiru: `tac-button` dan `tac-toggle`.

Bagian Anatomi, Variasi, State, Ukuran, dan Aksesibilitas muncul kalau ada file `tac-nama.guide.ts`. Contohnya `tac-button.guide.ts`.

Tes tambahan cukup untuk yang khas di komponen itu.

## Yang dilihat waktu review

- Kuning cuma buat yang bisa disentuh.
- Bisa dipakai dengan jari, mouse, dan keyboard. Area tap minimal 44px.
- Gerakannya bisa berbalik di tengah jalan, dan diam saat reduced motion.
- Warna, radius, dan durasi diambil dari token di [`tactile.css`](src/global/tactile.css).
- Teks yang dibaca pengunjung pakai bahasa Indonesia santai. Istilah teknis tetap bahasa Inggris.
- Tes lolos di Chromium dan WebKit. GitHub menjalankannya sendiri di setiap pull request.

## Siapa yang merge

Abil. Commit-mu tetap atas namamu, jadi kamu ikut muncul di daftar kontributor.
