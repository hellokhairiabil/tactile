import type { Demo } from '../../site/demo';

export const demo: Demo = {
  tag: 'tac-input',
  name: 'Input',
  group: 'Form',
  fill: true,
  summary: 'Menunggu kamu selesai mengetik sebelum menegur.',
  html: `<form style="display: grid; gap: 1rem">
  <tac-input label="Harga sepeda lipat" name="harga" format="rupiah" value="750000" hint="Pembeli masih bisa menawar." required clearable></tac-input>
  <tac-input label="Email kamu" name="email" type="email" placeholder="nama@contoh.id…" required></tac-input>
  <tac-input label="Password iklan" name="password" type="password" autocomplete="new-password" hint="Untuk mengubah iklan nanti."></tac-input>
  <tac-button type="submit">Pasang iklan</tac-button>
  <p data-demo role="status" style="margin: 0; overflow-wrap: anywhere"></p>
</form>`,
  setup(stage) {
    const form = stage.querySelector('form')!;
    const output = stage.querySelector('p')!;
    const show = (title: string) => {
      const fields: string[] = [];
      new FormData(form).forEach((value, name) => {
        const text = name === 'password' ? '•'.repeat(String(value).length) : String(value);
        fields.push(`${name}=${text || '(kosong)'}`);
      });
      output.textContent = `${title}: ${fields.join(', ')}`;
    };
    form.addEventListener('tacChange', () => show('Isi form'));
    // Nothing is sent anywhere.
    form.addEventListener('submit', event => {
      event.preventDefault();
      show('Lolos, ini yang akan dikirim');
    });
    // The fields report their values only once they have rendered.
    customElements
      .whenDefined('tac-input')
      .then(() => Promise.all(Array.from(stage.querySelectorAll('tac-input'), input => input.componentOnReady())))
      .then(() => requestAnimationFrame(() => show('Isi form')));
  },
  notes: [
    {
      title: 'Tidak merah saat masih mengetik',
      text: 'Error baru muncul setelah kamu pindah dari isian, dan hilang begitu isinya benar. Saat tombol kirim ditekan, fokus langsung ke isian pertama yang bermasalah.',
    },
    {
      title: 'Kursor tidak loncat',
      text: 'Titik ribuan muncul selagi mengetik dan kursor tetap di antara angka yang sama. Backspace di sebelah titik menghapus angkanya, bukan titiknya.',
    },
    {
      title: 'Paste apa adanya',
      text: 'Tempel "Rp 1.500.000,00" dan yang tersimpan 1500000. Form menerima angka polos, titiknya cuma untuk dibaca.',
    },
  ],
};
