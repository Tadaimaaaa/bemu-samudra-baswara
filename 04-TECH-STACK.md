# 04 — Tech Stack dan Arsitektur

> Tanggal acuan penyusunan dokumen: Desember 2026. AI **wajib memeriksa dokumentasi resmi** untuk versi stabil terbaru dan tidak menulis API dari ingatan. Jangan mengunci versi lama tanpa alasan.

## 1. Stack

| Lapisan | Pilihan | Catatan |
|---|---|---|
| Framework | Next.js (App Router) | SSG/ISR untuk halaman konten, SEO dan performa bagus |
| Bahasa | TypeScript (`strict`) | Tanpa `any` kecuali dijelaskan |
| Styling | Tailwind CSS + CSS variable dari `02-DESIGN-SYSTEM.md` | Token di satu tempat; tema Tailwind dikustom, bukan default |
| Animasi | GSAP + ScrollTrigger | Splash, timeline, scroll. Verifikasi lisensi terbaru. |
| Smooth scroll | Lenis (opsional) | Lihat syarat di `03-MOTION-SPEC.md` |
| Konten | Supabase (PostgreSQL + Auth + Storage) + `@supabase/ssr` + Zod | Dikelola pengurus lewat `/admin`; halaman publik memakai cache/ISR dan `revalidatePath` saat admin menyimpan perubahan |
| Form aspirasi | Route Handler + Supabase (`public.aspirasi`) | Anti-spam wajib (Fase 6) |
| Hosting | Vercel atau Cloudflare Pages | Tier gratis cukup |

**Tidak boleh menambah dependensi** di luar daftar ini tanpa menulis alasan dan meminta persetujuan. Hindari pustaka UI besar. Jika memakai komponen headless (mis. Radix), tema dibuat sendiri.

Dua pustaka animasi sekaligus dilarang tanpa alasan kuat (bobot bundle). Default: GSAP saja.

## 2. Struktur folder

```
/docs                 Paket prompt ini
/supabase
  /migrations         Skema SQL, RLS, dan bucket Supabase
/content
  site.json           Identitas dasar kabinet (konfigurasi statis)
/public
  /fonts  /images  /documents
/src
  /app                Route (halaman publik & /admin)
    /admin            Dashboard admin internal pengurus
  /components
    /ui               Tombol, tag, form
    /sections         Section halaman
    /admin            Komponen shell dashboard admin
    /motion           Splash, reveal, cursor, helper animasi
    /logo             Logo SVG berlapis + varian
  /lib                Util, skema Zod, klien & loader Supabase
  /styles             globals.css (token)
  proxy.ts            Proteksi sesi Next.js 16 untuk /admin/*
/scripts              check-placeholders.mjs, dll.
```

## 3. Responsif

- Mobile-first; rancang di 360 px lebih dulu.
- Matriks uji wajib: **320, 360, 390, 768, 1024, 1280, 1536, 1920 px**, plus lanskap HP.
- Tidak boleh ada scroll horizontal tak sengaja di lebar apa pun.
- Target sentuh ≥ 44 px; jarak antar-target cukup.
- Gunakan `clamp()` dan container query; hindari ukuran piksel tetap untuk teks.
- Gambar responsif (`next/image`, `sizes` yang benar, AVIF/WebP), `width/height` jelas untuk mencegah CLS.
- Uji di HP asli, bukan hanya emulator browser.

## 4. Budget performa (mobile, jaringan 4G)

| Metrik | Target |
|---|---|
| Lighthouse Performance | ≥ 90 |
| LCP | < 2,5 s |
| CLS | < 0,1 |
| INP | < 200 ms |
| JS awal (gzip) | ≤ 170 KB, di luar font dan gambar |
| Font | Self-host, subset, maksimal 3 family |

Aturan tambahan: komponen berat (galeri, lightbox, kursor) di-`dynamic import`; gambar di bawah lipatan `loading="lazy"`; hero dan logo SVG diprioritaskan; splash tidak boleh menaikkan LCP secara berarti.

## 5. Aksesibilitas (WCAG 2.2 AA)

- Kontras teks memenuhi AA (perhatikan aturan emas di `02-DESIGN-SYSTEM.md`).
- Semua fungsi bisa dipakai dengan keyboard; fokus terlihat jelas; urutan tab logis.
- Struktur heading benar (satu `h1` per halaman); landmark `header/nav/main/footer`.
- Gambar bermakna punya `alt`; dekoratif `alt=""`.
- Form: label terhubung, pesan error dibacakan (`aria-live`), tidak mengandalkan warna saja.
- Tautan "Lewati ke konten" di awal halaman.

## 6. SEO dan metadata

- `lang="id"`, metadata per halaman, Open Graph dan Twitter card (gambar OG per halaman).
- `sitemap.xml`, `robots.txt`, canonical URL.
- Data terstruktur `Organization` (dan `Article` untuk berita).
- URL slug bahasa Indonesia, bersih, tanpa angka acak.

## 7. Keamanan form aspirasi

- Validasi di server (Zod), bukan hanya di klien.
- Anti-spam: Cloudflare Turnstile atau hCaptcha + honeypot + rate limit.
- Tidak menyimpan data berlebih; beri opsi anonim; jelaskan ke mana aspirasi diteruskan.
- Secret hanya lewat environment variable; **dilarang** commit `.env`.

## 8. Kualitas kode

- ESLint + Prettier + `tsc --noEmit` harus lulus sebelum fase dinyatakan selesai.
- Skrip `npm run check:placeholders` **menggagalkan build produksi** jika masih ada teks `[ISI: ...]`.
- Komponen kecil, bernama jelas; tanpa kode mati; tanpa `console.log` tersisa.
- Komentar hanya untuk "mengapa", bukan "apa".
- Commit kecil dan bermakna per fitur (Conventional Commits).

## 9. Deploy dan serah terima

- Pratinjau otomatis per branch.
- Dokumen `HANDOVER.md`: cara menambah berita, program, pengurus; cara ganti periode kabinet; cara deploy; akun apa saja yang dipakai dan siapa pemegangnya.
- Kepemilikan akun (domain, hosting, repo) atas nama organisasi atau lebih dari satu pengurus, supaya tidak hilang saat pergantian kabinet.
