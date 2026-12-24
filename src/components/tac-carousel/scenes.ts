// Six drawings for the demos: one sidewalk from sunrise to a rainy night. It lies at the same height everywhere,
// so it runs on from one picture to the next, and the sun and the shadows tell the time.

export interface Scene {
  src: string;
  time: string;
  caption: string;
  alt: string;
}

export const scenes: Scene[] = [
  {
    src: '/assets/scenes/halte.svg',
    time: '05.40',
    caption: 'Menunggu bus pertama',
    alt: 'Matahari terbit di balik halte. Dua orang menunggu bus, seekor kucing oren tidur di bangku.',
  },
  {
    src: '/assets/scenes/gerobak.svg',
    time: '07.15',
    caption: 'Sarapan dulu',
    alt: 'Gerobak sarapan dengan atap bergaris merah. Seorang pembeli makan di bangku plastik, kucing oren duduk menunggu.',
  },
  {
    src: '/assets/scenes/pohon.svg',
    time: '12.00',
    caption: 'Akar lawan trotoar',
    alt: 'Akar pohon besar mengangkat ubin trotoar. Pejalan kaki terpaksa lewat jalan raya, kucing oren tidur di atas akar.',
  },
  {
    src: '/assets/scenes/jembatan.svg',
    time: '15.30',
    caption: 'Lewat jembatan',
    alt: 'Tiga orang di jembatan penyeberangan pada sore yang cerah. Kucing oren berjalan di atas pagarnya.',
  },
  {
    src: '/assets/scenes/kereta.svg',
    time: '17.50',
    caption: 'Pulang bareng kereta',
    alt: 'Kereta melintas di jalur layang saat matahari terbenam. Dua orang berjalan pulang, kucing oren mengikuti dari belakang.',
  },
  {
    src: '/assets/scenes/hujan.svg',
    time: '21.00',
    caption: 'Satu payung berdua',
    alt: 'Malam hujan di depan warung yang masih buka. Seseorang berbagi payung dengan kucing oren.',
  },
];
