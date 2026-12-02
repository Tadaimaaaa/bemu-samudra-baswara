# 03 — Motion Spec

Animasi harus **banyak, tapi punya tujuan**. Ukuran uji untuk setiap animasi: *apa yang dibantu animasi ini? (perhatian, urutan, hubungan, umpan balik).* Jika tidak ada jawaban, hapus.

## 1. Prinsip

1. **Satu momen "wow" per halaman**, sisanya halus. Jika semua elemen bergerak sama kerasnya, tidak ada yang terasa istimewa.
2. **Koreografi, bukan taburan.** Dilarang pola "semua elemen fade-up dengan delay sama". Setiap section punya urutan masuk sendiri (judul → garis → isi → gambar).
3. Gerak mengikuti bahasa logo: **naik (pilar), menyapu horizontal (ombak), berkilau (bintang), membuka melengkung (busur).** Dilarang bounce/elastic berlebihan.
4. Hanya animasikan `transform`, `opacity`, `clip-path`. Dilarang animasi `width/height/top/left/margin`.
5. Semua animasi menghormati `prefers-reduced-motion` (lihat bagian 7).

## 2. Token gerak

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | Reveal, masuknya elemen |
| `ease-in-out-quart` | `cubic-bezier(0.76, 0, 0.24, 1)` | Transisi halaman, wipe, tirai |
| `dur-micro` | 150–250 ms | Hover, fokus, tombol |
| `dur-reveal` | 600–900 ms | Reveal teks/gambar |
| `dur-section` | 900–1200 ms | Koreografi section |
| `stagger` | 40–80 ms | Antar-elemen sejenis |

## 3. Splash screen — animasi logo kabinet (fitur utama)

> **Status: DITUNDA (Fase 9).** Spesifikasi ini disimpan untuk nanti. Jangan membangun splash sebelum manusia memintanya. Situs harus lengkap dan terasa selesai tanpa splash.

### Prasyarat teknis

Logo harus tersedia sebagai **SVG berlapis**, komponen React inline, dengan `<g id>` per bagian:

`star`, `arc-left`, `arc-right`, `pillar-left`, `pillar-right`, `wing-left`, `wing-right`, `wave-top`, `wave-bottom`, `blade`, `leaf`

(Daftar ini perkiraan dari gambar PNG; AI wajib memeriksa ulang terhadap gambar asli di Fase 2.) Warna lewat CSS variable agar varian reversed (navy → paper) bisa dipakai di background gelap.

### Linimasa (target total ≤ 3,5 detik)

Latar splash: `--navy-950`, logo varian reversed.

| Waktu (ms) | Aksi |
|---|---|
| 0–300 | Latar polos. Aset dan font dipreload. |
| 300–900 | **Pilar** naik: `scaleY 0→1`, `transform-origin: bottom`, stagger 80 ms, `ease-out-expo`. |
| 700–1300 | **Sayap** masuk dari kiri/kanan: `translateX ±40px → 0` + fade, `ease-out-expo`. |
| 1000–1700 | **Ombak** menyapu kiri→kanan lewat `clip-path`, urutan `wave-top`, `wave-bottom`, `blade`, `leaf`, stagger 120 ms. |
| 1400–2000 | **Busur emas** terbuka mengikuti arah lengkungnya (mask sweep dari bawah ke atas). |
| 1900–2300 | **Bintang** muncul: `scale 0→1` + `rotate -45°→0` dengan overshoot kecil, lalu satu kali kerlip (`scaleY` berdenyut) dan cincin cahaya tipis memudar. |
| 2300–2800 | **Wordmark**: "BEM U" huruf demi huruf; nama kabinet fade-in; garis emas tipis menggambar di bawahnya. |
| 2800–3500 | **Keluar:** logo terbang ke posisi logo di navbar (teknik FLIP, *shared-element*), sementara tirai navy terbuka ke atas dengan tepi berbentuk ombak, menyingkap hero. Koreografi hero mulai di ±3100 ms. |

### Aturan perilaku

- Tampil **hanya di `/` dan hanya sekali per sesi** (`sessionStorage`). Pengunjung yang masuk lewat tautan ke `/kabar/...` tidak boleh dihadang splash.
- Tombol **"Lewati"** muncul sejak 400 ms, bisa difokus keyboard, dan juga bisa ditutup dengan `Esc`.
- **Tidak boleh memperlambat konten:** splash adalah overlay di atas hero yang sudah dirender. Tunggu font dan SVG siap maksimal 1,2 detik; kalau lewat, langsung skip.
- Cegah layout shift dan kedipan: keputusan tampil/tidak ditentukan sebelum paint (inline script kecil atau cookie), bukan setelah hidrasi.
- Selama splash, scroll dikunci dan dipulihkan setelahnya.
- Tanpa JavaScript: splash tidak tampil (`<noscript>` menyembunyikannya).
- `prefers-reduced-motion`: splash **dilewati sepenuhnya**, hero tampil statis dengan fade 200 ms.
- Implementasi dengan satu `gsap.timeline()`; wajib dibersihkan saat unmount (tanpa memory leak, tanpa double-run di React Strict Mode).

## 4. Hero

Tanpa splash, koreografi hero dimulai saat font dan aset hero termuat. Jika splash ditambahkan kelak, hero mulai mengikuti waktu di bagian 3.

- Judul besar masuk per baris (split text, mask reveal dari bawah).
- Busur emas besar di belakang: parallax halus mengikuti pointer (desktop saja, ±12 px) dan mengikuti scroll.
- Bintang berkilau pelan (loop lambat, pause saat tab tidak aktif).
- Indikator scroll memakai motif dua garis vertikal.

## 5. Animasi scroll

- **Teks manifesto:** kata-kata menyala bertahap mengikuti scroll (opacity 0.2 → 1).
- **Pembatas ombak:** bergeser horizontal pelan mengikuti scroll (parallax, bukan loop).
- **Angka (counter):** hanya untuk **data asli**; mulai saat terlihat; berhenti di nilai akhir.
- **Daftar program:** baris besar bernomor; hover/tap memunculkan gambar (mask reveal). Di mobile berubah jadi akordeon.
- **Struktur kabinet:** desktop = scroll horizontal tersematkan (pinned) per kementerian; mobile = carousel `scroll-snap` yang natural. Jangan memaksa horizontal-scroll di mobile.
- **Anatomi Logo (halaman Tentang, fitur penanda):** logo besar tersemat di tengah; saat scroll, tiap bagian logo (bintang, busur, pilar, sayap, ombak) menyala bergantian sambil teks maknanya muncul di samping. Isi makna dari `01-PROJECT-BRIEF.md` bagian 2.
- **Gambar:** reveal lewat `clip-path` + skala 1.15 → 1.

## 6. Micro-interaction

- Tautan: garis bawah menggambar dari kiri; di hover, bintang kecil muncul di ujung.
- Tombol primer: efek magnetik halus (**desktop dengan pointer halus saja**, `@media (pointer: fine)`).
- Kursor kustom (bintang kecil + cincin): desktop saja, tidak menyembunyikan kursor sistem pada elemen form.
- Kartu: miring (tilt) maksimal 4°, hanya di desktop.
- Form: label naik saat fokus; kirim sukses = bintang berkilau + pesan jelas.
- Transisi antarhalaman: tirai ombak singkat (≤ 600 ms), bisa dilewati saat reduced-motion.

## 7. Performa dan aksesibilitas gerak

- Target 60 fps di HP Android kelas menengah. Uji dengan CPU throttling 4×.
- `will-change` hanya dipasang saat animasi berjalan, lalu dilepas.
- Deteksi perangkat lemah (`navigator.hardwareConcurrency <= 4` atau `deviceMemory <= 4`): matikan kursor kustom, parallax, tilt, dan efek blur; pertahankan reveal sederhana.
- Animasi loop dijeda saat tab tidak terlihat (`visibilitychange`) dan saat elemen keluar viewport.
- **Reduced motion:** matikan parallax, pinned scroll, loop, split text, dan transisi halaman; ganti dengan fade pendek atau tampilan statis.
- Smooth scroll (mis. Lenis) **opsional**, dan wajib tidak merusak: anchor link, navigasi keyboard, find-in-page (Ctrl+F), dan fokus. Dimatikan saat reduced-motion.
- Tidak ada animasi yang menyembunyikan konten penting dari pembaca layar; konten dalam DOM tetap utuh.

## 8. Batas ambisi

Animasi boleh berani, tapi dalam batas yang jelas supaya tetap lancar di HP mahasiswa.

### Tiga tingkat

| Tingkat | Kapan dipakai | Yang aktif |
|---|---|---|
| **Penuh** | Desktop dengan pointer halus, atau HP yang memadai | Semua yang ada di spec ini |
| **Ringan** | Perangkat lemah (`hardwareConcurrency <= 4` atau `deviceMemory <= 4`) atau `saveData` aktif | Reveal sederhana (opacity + geser ≤ 12 px). Tanpa parallax, kursor kustom, tilt, pinned scroll, loop, dan blur |
| **Minimal** | `prefers-reduced-motion` | Tampilan statis, fade pendek ≤ 200 ms |

### Anggaran

- Maksimal **satu momen "wow" per halaman** (hero di Beranda, Anatomi Logo di Tentang, dst.).
- Hanya `transform`, `opacity`, `clip-path`. Tidak ada animasi layout.
- Pustaka animasi dimuat hanya di halaman/komponen yang memakainya.
- Elemen yang beranimasi bersamaan di satu viewport dijaga sedikit (pedoman ±15). Sisanya diam sampai gilirannya.

### Dilarang tanpa persetujuan manusia

- WebGL/three.js atau shader layar penuh.
- Video latar.
- File Lottie di atas ±100 KB.
- `filter: blur` atau `backdrop-filter` pada area besar yang beranimasi.
- Scroll-jacking yang mengambil alih scroll bawaan browser.
- Lebih dari satu animasi loop yang berjalan terus di layar yang sama.

### Aturan uji dan turun tingkat

- Setiap efek diuji dengan CPU throttling 4×. Jika patah-patah, **turunkan efek itu ke tingkat Ringan**, jangan menghapus seluruh animasi.
- Saat ragu, pilih versi lebih ringan. Naikkan hanya jika sudah terbukti lancar di perangkat lemah.
