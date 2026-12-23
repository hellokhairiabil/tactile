# tactile

Eksperimen micro-interaction: toast (swipe, stack) dan toggle (drag, simpan optimistis), dengan slow motion.

Satu web component (Stencil) dan satu halaman demo.

```bash
npm install
npm run dev    # coba di browser
npm test       # unit test + test browser (Chromium)
```

Test browser butuh Chromium: `npx playwright install chromium`, atau set `CHROMIUM_PATH`.

Coba di HP (satu Wi-Fi): `npm run dev -- --address 0.0.0.0`, lalu buka `http://<IP laptop>:3333`.
