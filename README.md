# Recallo

*A 5-minute memory check · Cek daya ingat 5 menit*

Kuis skrining mandiri dua bahasa (Indonesia dan Inggris) untuk melihat tanda perubahan daya ingat dan
fungsi berpikir yang berkaitan dengan Alzheimer dan demensia. **Bukan alat diagnosis.**

A bilingual (Indonesian/English) self-screening quiz for signs of change in memory and thinking
related to Alzheimer's disease and dementia. **Not a diagnostic tool.**

- Bank 30 pertanyaan (6 ranah gejala) + tugas kognitif acak; tiap sesi ±12 layar pendek (±5 menit).
- Mode untuk diri sendiri atau untuk keluarga/pendamping.
- Dua bahasa: `/id/` dan `/en/`; `/` diarahkan sesuai bahasa peramban, ada tombol ganti bahasa.
- Hasil berupa tingkat 0–3 dengan saran tindak lanjut dan rincian per fungsi kognitif.
- Daftar pustaka (jurnal terindeks Scopus) dan metode penilaian ada di halaman **Tentang**.
- Tanpa akun, cookie, analitik, atau pengiriman data.

## Tech stack

HTML, CSS, JavaScript (ES modules) tanpa framework, tanpa dependensi, tanpa build. Hosting: Netlify.

## Struktur

Lihat `AGENTS.md` (struktur folder) dan `ARCHITECTURE.md` (alur dan model skor).

## Kebutuhan

- Peramban modern (Chrome, Firefox, Safari, Edge terbaru).
- Tombol "Bacakan" hanya muncul bila perangkat punya suara lokal untuk bahasa tersebut.
- Pengembangan: Node.js ≥ 20, Python 3 (server lokal), opsional Playwright + Chromium untuk E2E.

## Menjalankan lokal

```bash
npm run serve        # http://localhost:8080 (pilih bahasa) → /id/ atau /en/
npm test             # unit test
npm run test:e2e     # E2E (butuh Playwright)
```

## Deploy

Netlify, publish directory `public/`, tanpa build command (sudah diatur di `netlify.toml`).

- Lewat Git: hubungkan repo ke situs Netlify; setiap push ke `main` akan dideploy.
- Manual: `npx netlify-cli deploy --dir public --prod` (butuh login Netlify).
- Rollback: Netlify → Deploys → pilih deploy sebelumnya → *Publish deploy*.

Tidak ada variabel lingkungan atau secret yang dibutuhkan.

## Keterbatasan

Ambang skor bersifat heuristik dan belum divalidasi klinis; orientasi waktu dinilai dari jam perangkat;
hasil dipengaruhi pendidikan, bahasa, penglihatan, dan suasana hati. Detail di `public/id/about.html`.

## Dokumentasi

`AGENTS.md`/`CLAUDE.md` (instruksi agen) · `DESIGN.md` · `RULES.md` · `SKILLS.md` · `ARCHITECTURE.md` ·
`SECURITY.md` · `TESTING.md`

## Lisensi

Belum ada lisensi untuk kode dan teks kuis ini; tanpa lisensi, semua hak dipegang pemilik repo.


Font Atkinson Hyperlegible © Braille Institute of America, SIL Open Font License 1.1 (`public/fonts/OFL.txt`).
