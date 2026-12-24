import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-checkbox',
  name: 'Checkbox',
  group: 'Form',
  fill: true,
  summary: 'Centangnya digambar dalam satu goresan. Tap lagi, goresannya mundur.',
  html: `<div role="group" aria-label="Bawaan kalau hujan">
  <tac-checkbox label="Semua" indeterminate></tac-checkbox>
  <div style="padding-inline-start: 2.25rem">
    <tac-checkbox label="Jas hujan" name="bawaan" value="jas-hujan" checked></tac-checkbox>
    <tac-checkbox label="Sandal jepit" name="bawaan" value="sandal"></tac-checkbox>
    <tac-checkbox label="Kresek buat sepatu basah" name="bawaan" value="kresek"></tac-checkbox>
  </div>
</div>
<style data-demo>.stage > [role=group]:has(> tac-checkbox) { margin-top: -0.625rem }</style>`,
  setup(stage) {
    const group = stage.querySelector('[role=group]')!;
    const [all, ...items] = Array.from(group.querySelectorAll('tac-checkbox'));
    group.addEventListener('tacChange', event => {
      if (event.target === all) {
        items.forEach(item => (item.checked = all.checked));
        return;
      }
      const count = items.filter(item => item.checked).length;
      all.checked = count === items.length;
      all.indeterminate = count > 0 && count < items.length;
    });
  },
  notes: [
    {
      title: 'Garis menekuk jadi centang',
      text: 'Garis “sebagian dicentang” dan tanda centang sama-sama punya tiga titik. Jadi yang satu bisa menekuk jadi yang lain, tanpa ganti gambar.',
    },
    {
      title: 'Bisa dibalik kapan saja',
      text: 'Tap dua kali dengan cepat, dan goresannya berbalik dari posisi terakhir. Lewat keyboard, hasilnya langsung muncul tanpa animasi.',
    },
    {
      title: 'Satu baris bisa di-tap',
      text: 'Tidak harus tepat di kotaknya. Kalau teksnya lebih dari satu baris, kotaknya tetap sejajar dengan baris pertama.',
    },
  ],
};
