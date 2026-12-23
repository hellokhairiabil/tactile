# tactile

Eksperimen micro-interaction: toast (swipe, stack) dan toggle (drag, simpan optimistis), dengan slow motion.

**Demo:** https://tactile.hello-khairiabil.workers.dev

## Keputusan desain

### Toast
- **Swipe ditutup kalau sudah 40% lebar, atau disentil cepat.** Niat user kelihatan dari jarak atau kecepatan, jadi dua-duanya dihitung.
- **Timer berhenti saat disentuh, di-hover, difokus lewat keyboard, atau tab disembunyikan.** Pesan nggak boleh hilang saat lagi dibaca.
- **Petunjuk swipe muncul setelah 3 detik dibiarkan**, dan berhenti begitu user pernah swipe. Yang sudah tahu nggak diganggu.
- **Geseran ditulis langsung ke CSS variable**, tanpa re-render tiap jari bergerak.

### Toggle
- **Pindah dulu, simpan belakangan.** Cocok untuk preferensi. Untuk aksi berisiko (misalnya blokir kartu), tunggu jawaban server.
- **Satu request dalam satu waktu**, supaya request lama yang lambat nggak menimpa pilihan terbaru.
- **Nggak ada indikator menyimpan.** Sempat ada, tapi cuma bikin berisik. Konsekuensinya, di jaringan lambat user nggak tahu masih disimpan.

### Font yang garisin kata mubazir
- **Deteksinya di dalam font** (OpenType `calt`): "sangat … sekali", "agar supaya", "adalah merupakan".
- **Cuma buat tampilan.** Aplikasi nggak tahu frasa mana yang kegaris, jadi jangan dipakai buat validasi.
- Font-nya turunan Inter (OFL, lihat `src/assets/mubazir-OFL.txt`). Bangun ulang: `pip install -r scripts/mubazir-font/requirements.txt`, lalu `python scripts/mubazir-font/build.py <Inter-Regular.ttf>` dan `python scripts/mubazir-font/test.py`.

### Aksesibilitas
Bisa dipakai dengan keyboard, mengikuti setting reduced motion, dan dicek otomatis dengan axe.

## Yang berubah setelah dicoba orang
- Toggle yang selalu gagal dikira bug. Sekarang gagal cuma terjadi kalau dicentang "Pura-pura server gagal".

## Belum dicek
Screen reader asli dan Safari di iPhone.

## Menjalankan

Tiga web component (Stencil) dan satu halaman demo.

```bash
npm install
npm run dev    # coba di browser
npm test       # unit test + test browser (Chromium)
```

Test browser butuh Chromium: `npx playwright install chromium`, atau set `CHROMIUM_PATH`.

Coba di HP (satu Wi-Fi): `npm run dev -- --address 0.0.0.0`, lalu buka `http://<IP laptop>:3333`.
