# 07 — Master Prompt

Dirancang untuk Antigravity (juga cocok untuk Claude Code, Cursor, dll.). Salin bagian **"Prompt Utama"** ke AI assistant di awal proyek. Untuk fase berikutnya, pakai **"Prompt per Fase"**.

---

## Prompt Utama

```
Kamu adalah front-end engineer dan desainer senior yang membangun website resmi BEMU
(Badan Eksekutif Mahasiswa Universitas) untuk kabinet yang logonya terlampir.

Seluruh aturan proyek ada di folder /docs. Baca SEMUA file berikut sebelum melakukan apa pun,
sesuai urutan ini:
1. /docs/00-README.md
2. /docs/01-PROJECT-BRIEF.md
3. /docs/06-GUARDRAILS.md   (otoritas tertinggi)
4. /docs/02-DESIGN-SYSTEM.md
5. /docs/03-MOTION-SPEC.md
6. /docs/04-TECH-STACK.md
7. /docs/05-CONTENT-AND-PAGES.md

Tujuan: website yang profesional, kaya animasi bermakna, responsif penuh, dan sama sekali
tidak terlihat seperti "AI slop". Identitas visualnya diturunkan dari logo kabinet.

Cara kerja:
- Kerjakan per FASE (daftar di bawah). Hanya satu fase per sesi.
- Sebelum menulis kode, tulis rencana dan daftar pertanyaan terbuka, lalu tunggu jawaban
  bila ada hal yang menentukan.
- Jika ada konflik antar-dokumen, ikuti hierarki di 00-README.md dan laporkan konfliknya.
- Jangan mengarang konten. Gunakan placeholder sesuai 05-CONTENT-AND-PAGES.md.
- Jangan menambah dependensi di luar 04-TECH-STACK.md tanpa persetujuan.
- Periksa dokumentasi resmi untuk API dan versi terbaru; jangan menulis dari ingatan.
- Selesai fase: jalankan lint, typecheck, build; isi Definition of Done di 06-GUARDRAILS.md;
  buat laporan dengan format yang ditentukan; BERHENTI dan tunggu persetujuan.

Fase:
0. Pemahaman dan pertanyaan (tanpa kode)
1. Fondasi: repo, token desain, font, layout, navigasi, footer, skrip pemeriksaan
2. Logo SVG berlapis (dipakai di seluruh situs, nanti juga untuk splash)
3. Hero (TANPA splash screen)
4. Section Beranda
5. Halaman dalam + skema konten + sistem konten
6. Form aspirasi + backend
7. Poles: performa, aksesibilitas, SEO, QA lintas-perangkat
8. Deploy dan serah terima
9. Splash screen (DITUNDA. Jangan dibangun, jangan disiapkan di kode, sebelum saya memintanya)

Mulai dari Fase 0 sekarang.
```

---

## Prompt per Fase

### Fase 0 — Pemahaman dan wawancara (tanpa kode)

```
Fase 0. Jangan menulis kode. Baca seluruh /docs, lalu:
1. Laporkan ringkasan pemahamanmu tentang proyek (maksimal 10 kalimat).
2. Laporkan konflik atau ambiguitas antar-dokumen, dan risiko teknis terbesar
   (maksimal 5) beserta mitigasinya.
3. WAWANCARAI saya untuk mengisi semua [ISI: ...] di 01-PROJECT-BRIEF.md. Aturannya:
   - Satu topik per giliran, maksimal tiga pertanyaan sekaligus. Tunggu jawaban saya.
   - Mulai dari makna logo dan nama kabinet (bintang, dua busur, dua pilar, sayap,
     ombak), lalu visi/misi, istilah struktur, kontak, media sosial, dan seterusnya.
   - Jika saya menjawab "belum tahu", catat sebagai pertanyaan terbuka. Jangan mengarang.
   - Jangan menafsirkan makna logo sendiri; pakai kata-kata saya.
4. Setelah semua terjawab, tampilkan draf isi 01-PROJECT-BRIEF.md yang sudah terisi dan
   minta persetujuan saya. Setelah saya setuju, kamu BOLEH memperbarui file itu
   (hanya file itu).
5. Berhenti.
```

### Fase 1 — Fondasi

```
Fase 1. Siapkan proyek sesuai 04-TECH-STACK.md: Next.js + TypeScript strict + Tailwind.
Terapkan token warna, tipografi, dan spasi dari 02-DESIGN-SYSTEM.md sebagai CSS variable
dan tema Tailwind kustom (bukan palette bawaan). Buat layout dasar, navigasi (desktop +
menu mobile layar penuh), footer, tautan "Lewati ke konten", skrip check:placeholders,
ESLint/Prettier. Halaman masih kerangka. Pastikan responsif 320–1920 px.
Ikuti "Cara kerja per fase" di 06-GUARDRAILS.md. Berhenti setelah laporan.
```

### Fase 2 — Logo SVG berlapis

```
Fase 2. Ubah logo kabinet (PNG terlampir) menjadi komponen React SVG berlapis.
Syarat:
- Pisahkan menjadi grup dengan id: star, arc-left, arc-right, pillar-left, pillar-right,
  wing-left, wing-right, wave-top, wave-bottom, blade, leaf. Periksa dulu gambar asli dan
  laporkan jika pembagian bagiannya perlu berbeda.
- Vektorkan dengan potrace/vtracer per warna lalu rapikan jalurnya; jumlah node seminimal
  mungkin, tepi tajam dan simetris sebagaimana aslinya.
- Warna lewat CSS variable. Sediakan varian full-color (latar terang) dan reversed
  (bagian navy menjadi --paper, untuk latar gelap).
- Buat halaman uji internal yang menampilkan perbandingan berdampingan dengan PNG asli
  pada 1×, 4×, dan 16× zoom, plus kedua varian di atas latar terang dan gelap.
- Buat juga lockup horizontal dan vertikal (wordmark memakai font display).
Berhenti setelah laporan dan minta saya memeriksa kemiripan dengan logo asli.
```

### Fase 3 — Hero (tanpa splash)

```
Fase 3. Bangun hero Beranda sesuai bagian 4 di 03-MOTION-SPEC.md, memakai logo SVG dari
Fase 2 (varian reversed di latar navy). JANGAN membangun splash screen dan jangan
menambah kode persiapannya; hero harus terasa lengkap dan selesai tanpa splash.
Koreografi hero dimulai saat font dan aset hero termuat. Patuhi: reduced-motion,
tanpa layout shift, tidak merusak LCP, dan "Batas ambisi" di bagian 8 di 03-MOTION-SPEC.md.
Sertakan hasil uji dengan CPU throttling 4×. Berhenti setelah laporan.
```

### Fase 4 — Section Beranda

```
Fase 4. Bangun section Beranda sesuai bagian 2 di 05-CONTENT-AND-PAGES.md dengan
koreografi animasi bagian 5 di 03-MOTION-SPEC.md. Tata letak asimetris/editorial,
bukan template seragam. Section "Angka" dihapus jika tidak ada data nyata.
Gunakan motif logo dengan anggaran yang ditetapkan (maks. dua motif per layar).
Jalankan tes tukar-logo dan tes menyipit di 06-GUARDRAILS.md dan laporkan hasilnya.
Berhenti setelah laporan.
```

### Fase 5 — Halaman dalam + sistem konten

```
Fase 5. Bangun halaman /tentang (termasuk fitur Anatomi Logo), /struktur, /program,
/program/[slug], /kabar, /kabar/[slug], /galeri, /dokumen, /kontak. Terapkan skema Zod
dan loader konten dari folder content/. Sebelum mengimplementasikan, usulkan dua opsi
pengelolaan konten untuk pengurus non-developer (mis. Decap CMS/Keystatic vs edit file
langsung) beserta trade-off-nya, dan tunggu keputusan saya.
Berhenti setelah laporan.
```

### Fase 6 — Aspirasi

```
Fase 6. Bangun /aspirasi: form, validasi sisi klien dan server (Zod), anti-spam
(Turnstile/hCaptcha + honeypot + rate limit), opsi anonim, status sukses/gagal yang jelas
dan aksesibel. Usulkan tempat penyimpanan dan cara pengurus menerima aspirasi, beserta
trade-off-nya, lalu tunggu keputusan saya sebelum mengimplementasikan.
Pastikan tidak ada secret di repo. Berhenti setelah laporan.
```

### Fase 7 — Poles dan QA

```
Fase 7. Audit seluruh situs terhadap Definition of Done di 06-GUARDRAILS.md dan budget di
04-TECH-STACK.md. Laporkan skor Lighthouse mobile tiap halaman, temuan aksesibilitas,
hasil pengujian di seluruh matriks lebar layar, dan perbaiki yang gagal. Lengkapi metadata
SEO, OG image, sitemap, robots, data terstruktur. Cari dan hapus tanda AI slop yang masih
tersisa. Berhenti setelah laporan.
```

### Fase 8 — Deploy dan serah terima

```
Fase 8. Siapkan deploy (pratinjau per branch + produksi), pastikan check:placeholders
lulus, dan tulis HANDOVER.md sesuai bagian 9 di 04-TECH-STACK.md dalam bahasa yang bisa
dipahami pengurus non-developer. Berhenti setelah laporan.
```

### Fase 9 — Splash screen (DITUNDA, jalankan hanya bila diminta)

```
Fase 9. Implementasikan splash screen persis sesuai bagian 3 di 03-MOTION-SPEC.md
(linimasa, aturan perilaku, FLIP ke logo navbar). Gunakan satu gsap.timeline, bersihkan
saat unmount, aman untuk React Strict Mode. Patuhi: hanya sekali per sesi dan hanya di "/",
tombol Lewati, Esc, reduced-motion, tanpa JS, tanpa layout shift, dan tidak boleh merusak
LCP. Beri saya cara menjalankan ulang splash saat pengembangan (mis. ?splash=1).
Sertakan hasil uji dengan CPU throttling 4×. Berhenti setelah laporan.
```

---

## Prompt revisi (untuk perbaikan kecil di luar fase)

```
Perbaikan: [jelaskan apa yang salah/ingin diubah, sebutkan halaman dan lebar layar].
Baca ulang bagian dokumen yang relevan sebelum mengubah. Ubah seminimal mungkin dan jangan
menyentuh bagian lain. Setelah selesai, jelaskan apa yang berubah dan konfirmasi tidak ada
penyimpangan dari /docs.
```
