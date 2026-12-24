# tactile

Design system kecil dari web component, dibuat dengan [Stencil](https://stenciljs.com). Situsnya berupa playground, jadi semua komponen bisa langsung dimainkan.

**Demo:** https://tactile.hello-khairiabil.workers.dev

Namanya dari *tactile paving*, ubin kuning bertekstur di trotoar. Garis artinya jalan terus, titik artinya berhenti dulu. Jalur yang sama menuntun halaman demonya.

## Prinsip

1. **Yang kuning bisa disentuh.** Kuning nggak pernah dipakai buat hiasan, jadi orang tahu mana yang bisa ditekan atau digeser.
2. **Nggak perlu nunggu animasi selesai.** Kalau arahnya berubah di tengah jalan, gerakannya lanjut dari posisi terakhir. Nggak ada tap yang diabaikan karena animasi belum selesai.
3. **Tetap jalan tanpa mouse, tanpa animasi, dan dengan teks besar.** Reduced motion dan teks 200% dites di semua komponen, keyboard di sebagian besar.

Panel di bawah halaman demo dipakai untuk membuktikannya: slow motion 5×, area tap yang biasanya nggak kelihatan, ukuran teks, dan mode gelap.

## Isinya

23 komponen:

- **Kontrol:** Button, Toggle, Icon Button
- **Icon:** Icon, Dock
- **Layout:** Carousel, Accordion, Tabs, Fold
- **Overlay:** Toast, Dialog, Menu, Tooltip
- **Data:** Grid, Skeleton, Notification, Table
- **Form:** Input, Segmented, Checkbox, Slider, Stepper, Mubazir

## Pakai di halaman kamu

```html
<link rel="stylesheet" href="https://tactile.hello-khairiabil.workers.dev/build/tactile.css" />
<script type="module" src="https://tactile.hello-khairiabil.workers.dev/build/tactile.esm.js"></script>

<tac-button>Simpan</tac-button>
```

Aturannya sama di semua komponen:

- Teksnya lewat `label` (nama kontrol) atau `heading` (judul).
- Perubahan dikirim lewat `tacChange`, cuma kalau yang mengubah orangnya, bukan kode. Isi `event.detail` adalah nilai barunya.
- Event-nya ikut naik (bubble), jadi cek `event.target` kalau ada komponen di dalam komponen.
- Index mulai dari 0.
- Teks bawaan dan format angkanya bahasa Indonesia.

Cocok buat coba-coba. Isinya selalu ikut versi terbaru, jadi jangan dipakai di production. Warna dan ukuran bisa diganti lewat CSS variable di [`tactile.css`](src/global/tactile.css).

## Cara kerjanya

- **Satu sumber.** Pengaturan dan daftar API di playground dibaca dari tipe dan komentar di kode komponennya, dan contoh kodenya dari demo yang tampil. Jadi nggak bisa beda.
- **Nambah komponen** cukup bikin folder `src/components/tac-nama` berisi komponen dan `tac-nama.demo.ts`. Halaman dan tesnya muncul sendiri.
- **Satu tes untuk semua komponen** ([`every-component.spec.ts`](tests/every-component.spec.ts)): tanpa error, lolos axe di mode terang dan gelap, area tap minimal 44px, muat di layar 360px dengan teks 200%, dan nggak ada yang bergerak saat reduced motion. Tes per komponen cuma mengecek yang khas.

## Yang berubah setelah dicoba orang

- Toggle yang selalu gagal dikira bug. Sekarang gagal cuma terjadi kalau dicentang "Pura-pura server gagal".
- Ada yang nggak sadar toast bisa di-swipe. Sekarang toast bergeser sedikit setelah dibiarkan 3 detik, sampai orangnya pernah swipe.

## Belum dicek

Screen reader asli dan iPhone asli. Mesin Safari (WebKit) sudah ikut dites di setiap push.

## Menjalankan

```bash
npm install
npm run dev    # coba di browser
npm test       # unit test + tes browser (Chromium)
npm run test:webkit
```

Tes browser butuh Chromium: `npx playwright install chromium`, atau set `CHROMIUM_PATH`.

Coba di HP (satu Wi-Fi): `npm run dev -- --address 0.0.0.0`, lalu buka `http://<IP laptop>:3333`.

## Mau ikut bikin?

Boleh. Caranya ada di [CONTRIBUTING.md](CONTRIBUTING.md).

## Lisensi pihak lain

Icon dari [Lucide](https://lucide.dev) (ISC). Font [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans) (OFL), termasuk turunannya untuk komponen Mubazir ([cara buatnya](scripts/mubazir-font/build.py)). Prinsip interaksinya banyak belajar dari [Emil Kowalski](https://github.com/emilkowalski/skills), [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines), dan [Jakub Krehel](https://github.com/jakubkrehel/make-interfaces-feel-better).
