import type { Demo } from '../../site/demo';
import type { Column, Row } from './table-logic';

const rupiah = new Intl.NumberFormat('id-ID');

const columns: Column[] = [
  { key: 'menu', label: 'Menu', sortable: true },
  { key: 'jenis', label: 'Jenis', sortable: true },
  { key: 'harga', label: 'Harga (Rp)', sortable: true, align: 'end', format: value => rupiah.format(Number(value)) },
  { key: 'terjual', label: 'Terjual', sortable: true, align: 'end' },
];

const rows: Row[] = [
  { menu: 'Kopi Susu Tetangga', jenis: 'Kopi', harga: 18000, terjual: 212 },
  { menu: 'Kopi Tubruk Pak RT', jenis: 'Kopi', harga: 8000, terjual: 147 },
  { menu: 'Es Kopi Gang Senggol', jenis: 'Kopi', harga: 20000, terjual: 186 },
  { menu: 'Teh Tarik Tanggal Tua', jenis: 'Teh', harga: 10000, terjual: 98 },
  { menu: 'Es Teh Jumbo Sabar', jenis: 'Teh', harga: 6000, terjual: 264 },
  { menu: 'Cokelat Hujan Sore', jenis: 'Cokelat', harga: 17000, terjual: 74 },
  { menu: 'Pisang Goreng Bu Haji', jenis: 'Camilan', harga: 12000, terjual: 131 },
  { menu: 'Tahu Isi Ronda Malam', jenis: 'Camilan', harga: 10000, terjual: 89 },
  { menu: 'Roti Bakar Kesiangan', jenis: 'Camilan', harga: 15000, terjual: 63 },
  { menu: 'Mi Rebus Begadang', jenis: 'Makanan', harga: 14000, terjual: 118 },
];

export const demo: Demo = {
  tag: 'tac-table',
  name: 'Table',
  group: 'Data',
  fill: true,
  width: 'full',
  summary: 'Tap judul kolom untuk mengurutkan, lalu ikuti barisnya pindah.',
  html: `<tac-table caption="Warung Kopi Tikungan, minggu ini"></tac-table>
<script type="module">
  const table = document.querySelector('tac-table');
  table.columns = [
    { key: 'menu', label: 'Menu', sortable: true },
    { key: 'harga', label: 'Harga (Rp)', sortable: true, align: 'end' },
  ];
  table.rows = [{ menu: 'Kopi Susu Tetangga', harga: 18000 }];
</script>`,
  setup(stage) {
    // A script put in with innerHTML never runs, so the data comes from here.
    const table = stage.querySelector('tac-table')!;
    table.columns = columns;
    table.rows = rows;
  },
  notes: [
    {
      title: 'Header yang benar-benar menempel',
      text: 'overflow: hidden diam-diam membuat scroll container, jadi sticky berhenti bekerja. Di sini sudut membulatnya pakai overflow: clip.',
    },
    {
      title: 'Barisnya pindah, bukan berkedip',
      text: 'Tiap baris meluncur dari tempat terakhirnya. Urutkan lagi di tengah jalan, dan dia berbelok dari posisi itu.',
    },
    {
      title: 'Menumpuk dari ukuran teks',
      text: 'Batasnya 32em dari lebar tabel. Layar sempit atau teks diperbesar sama-sama membuatnya menumpuk, tanpa scroll ke samping.',
    },
  ],
};
