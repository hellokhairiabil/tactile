# Changelog

## 0.9.4
- Semua 23 komponen sekarang punya bagian Anatomi dan Aksesibilitas, ditambah Variasi, State, dan Ukuran kalau memang ada bedanya.
- Dialog, Menu, Tooltip, dan Toast tampil terbuka di gambarnya, jadi bagian-bagiannya bisa dilihat tanpa dibuka dulu.
- Halaman komponen punya menu bagian yang menempel di atas, jadi bisa langsung lompat ke State atau API.
- Di desktop, komponennya sekarang di tengah panggung, sejajar sama pengaturannya.
- Halaman yang dibuka tepat saat rilis nggak kosong lagi. Halamannya memuat ulang sendiri sampai file barunya siap.
- Tab yang sudah terbuka sebelum rilis juga tetap jalan. Kalau butuh file yang sudah diganti, halamannya memuat ulang sendiri.
- Scrollbar di sidebar nggak mencolok lagi.

## 0.9.3
- Menu di desktop sekarang seperti sidebar dokumentasi pada umumnya, dan judul grupnya jelas beda dari isinya.
- Grup Kontrol dan Icon digabung jadi Dasar, supaya nggak ada grup yang namanya sama dengan isinya.
- Jalur ubin kuning dilepas dari semua halaman, karena bikin bingung. Tinggal jadi logo di sebelah nama.
- Halaman Button punya bagian baru: Anatomi, Variasi, State, Ukuran, dan Aksesibilitas. Angkanya diukur langsung dari komponennya.
- Button: tombol danger nggak memudar lagi saat hover, jadi teksnya tetap terbaca.

## 0.9.2
Tampilan desktop.
- Sekarang seperti website dokumentasi: menu semua komponen selalu ada di kiri.
- Jalur kuningnya lewat di antara menu dan isi, dan bercabang ke halaman yang lagi dibuka.
- Komponen dan pengaturannya tersusun ke bawah kalau teksnya besar, bukan cuma kalau layarnya sempit.
- Ada panduan buat yang mau ikut bikin, di `CONTRIBUTING.md`.

## 0.9.1
Semua 23 komponen dicek ulang. API-nya masih bisa berubah sampai 1.0.0. Sempat keluar sebagai 1.0.0, lalu nomornya diturunkan.
- iPhone: Slider bisa digeser dari titik mana pun, teks nggak ikut terseleksi waktu tombol ditahan, tombol kelihatan tertekan, dan halaman nggak ketutup notch.
- Keyboard dan screen reader: fokus balik ke link terakhir waktu kembali, perubahan penting dibacakan, dan semua status kelihatan di mode high contrast.
- Tampilan: baris di halaman utama rata dan penuh, gerakan yang sejenis terasa sama, dan dialog nggak loncat lagi waktu ditutup.
- Dock: tap tepat setelah menggeser nggak hilang lagi.
- Copywriting ditulis ulang, dan klaimnya dicocokkan sama kodenya.
- Contoh kode semua komponen bisa ditempel di halaman kosong, lengkap dengan gambarnya.
- Halaman yang cuma pakai `tac-button` turun dari 81KB jadi 43KB.
- API disamakan: `min` di `tac-grid` jadi `column-width`, `danger` di `tac-menu-item` jadi `variant="danger"`, `tacSort` di `tac-table` jadi `tacChange`, `aria-label` di `tac-dock` jadi `label`, dan `tacEmpty` di `tac-toaster` dihapus.

## 0.9.0
Layout.
- Carousel: slide berikutnya mengintip di tepi. Di HP memakai scroll bawaan, di desktop bisa dilempar pakai mouse.
- Fold: enam foto terkumpul jadi satu tumpukan, semuanya dari satu angka.
- Accordion: header yang kamu tap tetap di tempatnya, walaupun jawaban di atasnya menutup.
- Tabs: tanda kuningnya melar ke tab berikutnya, isinya ikut waktu di-swipe.
- Enam ilustrasi satu trotoar Jakarta dari pagi sampai malam, dengan satu kucing oranye.

## 0.8.0
Icon.
- Icon: empat cara bergerak, yaitu morph, swap, draw, dan swing. Semuanya bisa berbalik di tengah jalan.
- Icon Button: icon-nya kecil, area tap-nya tetap 44px dan nggak tumpang tindih.
- Dock: item di sekitar pointer ikut membesar. Di HP, geser jari, baca label, lepas buat memilih.
- Semua komponen sekarang diuji juga di WebKit, mesin yang dipakai Safari.
- Kartu Menu nggak meluber lagi di layar sempit.
- Kembali waktu halaman baru setengah terbuka nggak bikin isi dan alamatnya beda lagi.

## 0.7.1
- Halaman komponen terbuka seketika. Sejak 0.4.0, pindah halaman bisa beku sekitar 4 detik karena animasinya menahan render.
- Halaman utama tetap hidup di belakang, jadi waktu kembali nggak ada yang ke-reset.
- Tap waktu halaman masih loading nggak hilang lagi.

## 0.7.0
Form.
- Slider: thumb yang pas di bawah jari, detent kalau pilihannya sedikit.
- Segmented: thumb-nya bisa digeser seperti saklar, dan turun jadi daftar kalau sempit.
- Input: nggak menegur sebelum kamu selesai, format rupiah yang kursornya nggak loncat.
- Checkbox: centangnya digambar, dan garis "sebagian" menekuk jadi centang.
- Stepper: cuma digit yang berubah yang bergulir. Tahan buat mengulang.
- Playground: pengaturannya sekarang pakai komponen tactile sendiri.

## 0.6.0
Overlay.
- Tooltip: yang pertama menunggu, tetangganya langsung muncul. Di HP, tahan tombolnya.
- Menu: tekan, geser ke pilihan, lepas. Nggak terkurung z-index atau overflow di sekitarnya.
- Dialog: di layar lebar di tengah, di HP jadi bottom sheet yang bisa ditarik.
- Playground: tombol Daftar buat loncat ke komponen mana pun.

## 0.5.0
Data.
- Table: header menempel saat di-scroll, baris meluncur ke urutan baru, dan menumpuk sendiri kalau sempit atau teksnya besar.
- Grid: jumlah kolom ikut lebar dan ukuran teks. Geser pegangan kuningnya buat nyoba.
- Notification: waktunya turun sendiri saat teks membesar.
- Skeleton: setinggi baris teks aslinya, jadi nggak ada yang loncat.
- Mubazir: kotak teks yang font-nya sendiri menggarisi frasa mubazir.
- Playground: pengaturan ikut berubah saat komponennya dimainkan, dan link menyimpan pengaturannya.

## 0.4.0
Dari halaman pamer toast jadi design system.
- Token warna, jarak tekan, dan gerak untuk mode terang dan gelap.
- Playground: satu halaman per komponen, dengan pengaturan, contoh kode, dan API yang dibaca dari kodenya.
- Alat uji untuk semua komponen: slow motion, area tap, ukuran teks, dan mode gelap.
- Baru: Button. Toast dan Toggle pindah ke token yang sama. Toggle sekarang jalan di dalam form.
- Tag komponen ganti dari `pamer-` ke `tac-`.

## 0.3.8
- Toast yang sendirian nggak beku lagi setelah di-tap.

## 0.3.0 sampai 0.3.7
- Toggle dengan simpan optimistis, petunjuk swipe di toast, ukuran teks ikut setting browser.

## 0.2.0
- Toast lebih kecil, menumpuk, dan terbuka saat di-tap atau di-hover.

## 0.1.0
- Satu halaman, satu komponen: toast.
