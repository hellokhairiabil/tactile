import type { Demo } from '../../site/demo';

const LOAD_MS = 1500;

export const demo: Demo = {
  tag: 'tac-skeleton',
  name: 'Skeleton',
  group: 'Data',
  fill: true,
  summary: 'Menahan tempat selagi isinya dimuat, supaya tidak ada yang loncat.',
  html: `<article class="news">
  <tac-skeleton lines="4">
    <b>Kerja bakti hari Minggu</b><br />
    Mulai jam 07.00 di depan balai RW.<br />
    Bawa sarung tangan kalau punya.<br />
    Kopi dan gorengan disediakan.
  </tac-skeleton>
  <tac-skeleton lines="1">
    <small>Diumumkan Bu Ratna, 2 jam lalu</small>
  </tac-skeleton>
</article>
<tac-button data-demo variant="secondary">Muat ulang</tac-button>
<p data-demo role="status" class="sr-only"></p>
<style data-demo>.news{box-sizing:border-box;display:grid;gap:.75rem;padding:1rem;border-radius:var(--tac-radius-l);background:var(--tac-layer-2)}.news small{color:var(--tac-ink-2)}</style>`,
  setup(stage) {
    const skeletons = Array.from(stage.querySelectorAll('tac-skeleton'));
    const status = stage.querySelector('[role=status]')!;
    let timer = 0;
    const load = () => {
      clearTimeout(timer);
      skeletons.forEach(skeleton => (skeleton.loading = true));
      timer = window.setTimeout(() => {
        skeletons.forEach(skeleton => (skeleton.loading = false));
        if (status.textContent) status.textContent = 'Pengumuman sudah dimuat.';
      }, LOAD_MS);
    };
    stage.querySelector('tac-button')!.addEventListener('click', () => {
      status.textContent = 'Memuat…'; // one message for all skeletons, and none for a load nobody asked for
      load();
    });
    // Loads once by itself when first seen, so nobody has to find the button.
    const seen = new IntersectionObserver(
      entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        seen.disconnect();
        load();
      },
      { threshold: 1 },
    );
    seen.observe(stage);
    return () => {
      seen.disconnect();
      clearTimeout(timer);
    };
  },
  notes: [
    {
      title: 'Setinggi baris aslinya',
      text: 'Tiap garis setinggi 1lh, satu baris teks di sekitarnya. Teks diperbesar pun placeholder ikut pas.',
    },
    {
      title: 'Yang cepat tidak berkedip',
      text: 'Kalau selesai sebelum 150ms, placeholder tidak muncul sama sekali.',
    },
    {
      title: 'Kilaunya kompak',
      text: 'Semua animasi dimulai dari titik waktu yang sama, jadi beberapa skeleton bergerak bareng walau munculnya tidak bersamaan.',
    },
  ],
};
