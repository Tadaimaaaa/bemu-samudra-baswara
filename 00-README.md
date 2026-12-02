# BEMU Website — Prompt Pack

Paket dokumen ini adalah "aturan main" untuk AI coding assistant (Antigravity, Claude Code, Cursor, Copilot, dll.) saat membangun website BEMU. Tujuannya satu: hasil yang profesional, kaya animasi, responsif, dan **tidak terasa seperti AI slop**.

## Isi paket

| File | Fungsi | Siapa yang mengisi |
|---|---|---|
| `00-README.md` | Panduan pakai dan hierarki aturan | — |
| `01-PROJECT-BRIEF.md` | Identitas, tujuan, audiens, sitemap | **Manusia (wajib diisi dulu)** |
| `02-DESIGN-SYSTEM.md` | Warna, tipografi, motif logo, komponen | Draft sudah terisi, direvisi lewat diskusi |
| `03-MOTION-SPEC.md` | Splash screen, scroll, micro-interaction | Draft sudah terisi |
| `04-TECH-STACK.md` | Stack, struktur folder, budget performa | Draft sudah terisi |
| `05-CONTENT-AND-PAGES.md` | Halaman per halaman, skema konten, copywriting | Draft terisi; konten asli dari manusia |
| `06-GUARDRAILS.md` | Larangan, checklist anti-slop, Definition of Done | Sudah terisi |
| `07-MASTER-PROMPT.md` | Prompt utama + prompt per fase | Tinggal copy-paste |

## Cara pakai

1. Isi `[ISI: ...]` di `01-PROJECT-BRIEF.md`, atau biarkan AI mewawancarai Anda di Fase 0 (lebih mudah).
2. Siapkan aset: logo asli (idealnya vektor), foto asli, teks asli (lihat bagian "Aset" di brief).
3. Taruh semua file ini di folder `/docs` dalam repo.
4. Buka AI assistant, lalu paste isi `07-MASTER-PROMPT.md`.
5. Kerjakan **satu fase per sesi**. Jangan lanjut sebelum fase sebelumnya Anda review dan setujui.
6. Setiap selesai fase, minta AI mengisi checklist di `06-GUARDRAILS.md`, lalu cek sendiri di browser desktop dan di HP asli.

## Hierarki aturan

Kalau dua file bertentangan, yang menang (dari tertinggi):

`06-GUARDRAILS` → `02-DESIGN-SYSTEM` → `03-MOTION-SPEC` → `04-TECH-STACK` → `05-CONTENT-AND-PAGES` → `01-PROJECT-BRIEF`

Jika masih ambigu, AI **bertanya**, tidak menebak.

## Mengubah aturan

Aturan diubah dengan mengedit file di sini, bukan lewat instruksi sambil lalu di chat. Catat di Changelog supaya AI di sesi berikutnya tidak kembali ke aturan lama.

## Changelog

- v0.1 — draft awal, berdasarkan analisis logo kabinet (navy `#13355A`, emas `#FFCC00`).
- v0.2 — splash screen ditunda ke Fase 9; Fase 0 jadi wawancara oleh AI (makna logo dan isi brief ditanyakan langsung ke manusia); ditambah bagian "Batas ambisi" animasi di `03-MOTION-SPEC.md`.
- v0.3 — atas keputusan manusia, sistem konten dan penyimpanan beralih ke Supabase (PostgreSQL + Auth + Storage) dengan dashboard admin internal di `/admin`; Fase 2–4 ditunda sementara menunggu file logo asli.
- v0.4 — atas arahan manusia, kanvas utama diubah ke dasar putih bersih (`#FFFFFF`) dengan gerak kinetik yang lebih ekspresif, serta tipografi beralih ke `Newsreader` + `Plus Jakarta Sans` (tanpa font monospace kode di UI).
- v0.5 — Fase 9 diaktifkan atas persetujuan manusia: Splash Screen pembuka di `/` berlatar putih bersih (`#FFFFFF`) dengan animasi 4 bagian logo kabinet, tombol Lewati & Esc, transisi FLIP menuju logo navbar, dan tirai gelombang naik ke Hero (`?splash=1` untuk pratinjau ulang).
- v0.6 — Fase 2 selesai: gambar logo resmi kabinet (1024×1024) divektorkan ke 11 komponen SVG terpisah (`star`, `arc-left`, `arc-right`, `pillar-left`, `pillar-right`, `wing-left`, `wing-right`, `wave-top`, `wave-bottom`, `blade`, `leaf`), dilengkapi lockup horizontal/vertikal, favicon (`icon.svg`), integrasi `AnatomiLogoSection`, serta halaman uji internal `/logo-test`.
- v0.7 — Atas arahan manusia, `SplashScreen` dipindahkan ke `SiteChrome` agar aktif di setiap perpindahan halaman publik maupun pembukaan pertama dengan tempo `3,0 detik` dan penyusunan 4 bagian logo yang lebih tenang (`~3,0 dtk`), serta tetap nonaktif pada `/admin/*`.
- v0.8 — Atas masukan manusia agar tampilan lebih luwes dan tidak kaku, font display diubah dari serif formal `Newsreader` menjadi `Bricolage Grotesque` (tetap dipadukan dengan `Plus Jakarta Sans` sebagai font utama isi), serta `font-normal italic` di Hero/lockup disesuaikan.
