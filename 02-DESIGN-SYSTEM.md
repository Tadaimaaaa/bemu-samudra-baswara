# 02 — Design System

Semua keputusan visual turun dari **logo kabinet**. Kalau sebuah elemen tidak bisa dijelaskan hubungannya dengan logo atau tujuan halaman, elemen itu dibuang.

## 1. Anatomi logo (acuan untuk motif dan animasi)

Logo berupa simbol tanpa teks, dua warna, di atas putih:

| Bagian | Warna | Peran visual |
|---|---|---|
| Bintang empat sudut (atas) | Emas | Titik fokus, penunjuk arah |
| Dua busur/bulan sabit | Emas | Bingkai melengkung, kesan "gerbang" atau lingkaran terbuka |
| Dua pilar vertikal (tengah) | Navy | Poros tegak, kekuatan, struktur |
| Dua sayap/layar (kiri-kanan) | Navy | Gerak naik, mengapit pilar |
| Ombak (bawah, 3 pita + 1 daun di kanan) | Navy | Alas, aliran, gerak horizontal |

Proporsi keseluruhan: hampir bulat (lingkaran dengan bagian bawah penuh ombak). Bahasa bentuk: lengkung tajam dan runcing, **bukan** bulat lembut. Karakter desain situs harus tegas dan runcing, bukan "bubbly".

## 2. Warna

Nilai brand diambil langsung dari logo: navy `#13355A`, emas `#FFCC00`.

```css
:root {
  /* Navy (brand = 800) */
  --navy-950: #081B30;
  --navy-900: #0D2744;
  --navy-800: #13355A;
  --navy-700: #1D4A7A;
  --navy-500: #4A78AB;
  --navy-300: #9DB6D3;
  --navy-100: #DDE6F0;

  /* Emas (brand = 500) */
  --gold-600: #D9AD00;
  --gold-500: #FFCC00;
  --gold-400: #FFD633;
  --gold-200: #FFE98A;
  --gold-100: #FFF5CC;

  /* Netral bersih (v0.4: dasar putih bersih) */
  --paper:    #FFFFFF;
  --paper-2:  #F5F6F9;
  --ink:      #0B1626;
  --ink-muted:#4B586A;
  --line:     rgba(19, 53, 90, 0.12);
}
```

### Aturan pemakaian warna

- Proporsi v0.4: **dasar putih bersih (`--paper`) dominan (±65%)**, navy untuk tipografi tajam/grafis/panggung fokus (±25%), emas **maksimal ±10%** per layar sebagai fill, highlight, dan penanda.
- **Emas tidak boleh jadi warna teks di atas background terang** (kontras ±1,5:1, gagal WCAG). Di atas terang, emas hanya untuk fill, garis, atau penanda; teks tetap navy/ink.
- Emas di atas navy-800/900/950 aman (±8:1 atau lebih), boleh untuk teks besar dan aksen.
- **Logo di background gelap:** bagian navy logo akan hilang di atas navy. Buat varian *reversed*: bagian navy menjadi `--paper`, bagian emas tetap. Logo wajib dibuat sebagai SVG dengan warna lewat CSS variable agar kedua varian satu sumber.
- Gradien: hanya navy-950 → navy-800 (satu rumpun warna) untuk kedalaman background bila memakai blok gelap. **Dilarang** gradien ungu/pink/biru-neon, dan dilarang gradient text.
- Background utama memakai `--paper` (`#FFFFFF`) agar cerah, lega, dan selaras dengan logo di atas putih.

## 3. Tipografi

Pasangan editorial v0.4 (tanpa font monospace kode di UI agar jauh dari kesan template generik):

- **Display:** Newsreader (variable, normal & italic) — serif editorial berwibawa dengan optical sizing.
- **Body & Label:** Plus Jakarta Sans (variable, angka tabular untuk tanggal/nomor urut) — bersih, nyaman dibaca, mendukung konteks Indonesia.

Self-host lewat `next/font`, subset Latin, `font-display: swap`. Maksimal 2 family variable font.

| Token | Ukuran (fluid) | Line-height | Tracking |
|---|---|---|---|
| display-xl | `clamp(3rem, 8vw, 7.5rem)` | 0.95 | -0.03em |
| display-l | `clamp(2.25rem, 5vw, 4.5rem)` | 1.0 | -0.025em |
| h2 | `clamp(1.75rem, 3.2vw, 3rem)` | 1.1 | -0.02em |
| h3 | `clamp(1.25rem, 2vw, 1.75rem)` | 1.25 | -0.01em |
| body | `1rem–1.125rem` | 1.65 | 0 |
| label | `0.75rem`, UPPERCASE, mono | 1.3 | 0.12em |

Lebar baris teks maksimal 68 karakter. Heading boleh sangat besar dan berani; hierarki harus terlihat jelas dalam sekali pandang.

## 4. Layout

- Grid 12 kolom, container maks 1280 px, gutter 24 px (16 px di mobile).
- Skala spasi kelipatan 4/8; antar-section `clamp(5rem, 10vw, 9rem)`.
- Ritme section: berselang-seling navy gelap dan paper terang, dipisah oleh **pembatas ombak** (lihat motif).
- **Tata letak asimetris dan editorial:** kolom tidak selalu sama lebar, teks boleh menggantung, gambar boleh keluar dari grid. Dilarang pola "judul tengah + 3 kartu sejajar" sebagai bentuk default semua section.
- Breakpoint: 360 / 640 / 768 / 1024 / 1280 / 1536.

## 5. Motif khas dari logo (identitas situs)

Empat motif. Dipakai hemat, konsisten, dan bermakna.

1. **Pembatas ombak.** Kurva diambil dari lengkung ombak logo (di-trace dari logo, bukan gelombang sinus generik). Dipakai antar-section utama dan sebagai bentuk wipe transisi. Satu bentuk dasar, boleh dibalik/diskalakan.
2. **Bintang empat sudut.** Satu-satunya "ornamen". Dipakai sebagai penanda daftar, titik hover, kursor kustom di desktop, dan kilau di hero. Dilarang ditaburkan acak sebagai dekorasi.
3. **Busur emas besar.** Busur terpotong sebagian (cropped) sebagai elemen background hero dan section penutup. Satu per layar, tidak lebih.
4. **Dua garis vertikal (pilar).** Motif dua garis sejajar untuk loading bar, divider vertikal, dan indikator slide.

Anggaran motif: satu layar tidak boleh menampilkan lebih dari dua motif sekaligus.

## 6. Lockup logo

- Varian: simbol saja, horizontal (simbol + wordmark), vertikal (simbol di atas wordmark).
- Wordmark "BEM U" dan nama kabinet disusun dengan font display; **bukan** diedit ke dalam gambar logo.
- Clear space: setinggi bintang di sekeliling logo. Ukuran minimum simbol: 32 px.
- Dilarang: memutar, meregangkan, memberi shadow/glow ke logo statis, atau mengganti warna di luar dua varian di atas.

## 7. Komponen

- **Navigasi:** sticky; transparan di atas hero, jadi navy solid setelah scroll. Mobile: menu layar penuh dengan animasi ombak. Tinggi 64–72 px.
- **Tombol:** primer = emas dengan teks navy-950; sekunder = outline paper/navy. Sudut runcing atau radius kecil (4–6 px), konsisten dengan bahasa bentuk logo. Target sentuh ≥ 44 px.
- **Kartu:** bukan "rounded-2xl + shadow-lg" seragam. Tentukan 2–3 tipe kartu berbeda sesuai fungsi (program, pengurus, berita) dengan garis tipis `--line`, bukan bayangan tebal.
- **Tag/status:** mono kecil, huruf besar, garis tipis.
- **Form:** label selalu terlihat (bukan hanya placeholder), error jelas, fokus terlihat.
- **Footer:** padat berisi (navigasi, kontak, sosmed, periode kabinet), bukan sekadar baris hak cipta.

## 8. Gambar dan ikon

- **Hanya foto asli.** Dilarang foto stock dan ilustrasi AI generik. Jika foto belum ada, pakai placeholder berlabel jelas (kotak navy dengan teks `FOTO: ...`).
- Perlakuan seragam: rasio konsisten (mis. 4:5 pengurus, 16:10 kegiatan), opsi duotone navy→paper untuk foto kualitas tidak seragam.
- Ikon: satu set garis tipis (Lucide, stroke 1.5) atau ikon kustom dari motif logo. **Dilarang emoji sebagai ikon.**

## 9. Responsif

Mobile-first. Setiap komponen dirancang dulu di 360 px, baru dikembangkan ke atas. Detail pengujian di `04-TECH-STACK.md`.
