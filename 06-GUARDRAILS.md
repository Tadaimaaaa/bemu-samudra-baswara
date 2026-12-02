# 06 — Guardrails

File ini punya otoritas tertinggi. Jika instruksi lain bertentangan dengannya, ikuti file ini lalu laporkan konfliknya.

## 1. Aturan emas

1. **Jangan mengarang konten.** Nama, jabatan, angka, program, kutipan, testimoni, tanggal. Pakai placeholder (`05-CONTENT-AND-PAGES.md`).
2. **Jangan menyimpang dari token** di `02-DESIGN-SYSTEM.md`. Tidak ada warna, font, atau radius baru tanpa persetujuan.
3. **Jangan menambah dependensi** di luar `04-TECH-STACK.md` tanpa alasan tertulis dan persetujuan.
4. **Jangan melompati fase.** Satu fase, lalu berhenti dan tunggu persetujuan.
5. **Jangan menebak.** Jika brief ambigu atau data kurang, tanya. Satu pertanyaan jelas lebih murah daripada satu fase yang harus diulang.
6. **Jangan mengubah isi folder `/docs`.** Usulkan perubahan, biarkan manusia yang mengedit. Satu-satunya pengecualian: `01-PROJECT-BRIEF.md` pada Fase 0, setelah manusia menyetujui draf isinya.
7. **Jangan mengklaim "sudah selesai"** tanpa menjalankan lint, typecheck, build, dan memeriksa tampilan di berbagai lebar layar.

## 2. Daftar tanda "AI slop" yang dilarang

Jika salah satu muncul, perbaiki sebelum melapor.

**Visual**
- Hero dengan gradien ungu/biru/pink, blob blur melayang, atau mesh gradient generik.
- Glassmorphism (kartu kaca blur) di mana-mana.
- Gradient text pada heading.
- Grid "3 kartu fitur dengan ikon di atas" sebagai pola default.
- Semua kartu identik: `rounded-2xl`, `shadow-lg`, padding sama.
- Semua rata tengah. Semua section tinggi dan jarak yang sama.
- Emoji sebagai ikon; ilustrasi 3D/orang-bergandengan-tangan generik; foto stock.
- Komponen shadcn/UI pustaka lain dipakai dengan tampilan bawaan tanpa ditema ulang.
- Font Inter/Roboto/Arial/system-ui sebagai tampilan utama.
- Tailwind palette bawaan (`blue-500`, `slate-900`, dll.) muncul di desain.

**Gerak**
- Semua elemen fade-up dengan delay yang sama.
- Bounce/elastic di mana-mana; animasi yang menghalangi pengguna membaca.
- Animasi loop yang tidak pernah berhenti dan tidak dijeda saat tab tersembunyi.

**Konten**
- "Selamat datang di website kami", "Bersama membangun masa depan", dan klise lain di `05`.
- Statistik, testimoni, atau nama yang tidak berasal dari manusia.
- Tombol "Selengkapnya" berulang tanpa konteks.

## 3. Tes kualitas (lakukan sebelum melapor)

1. **Tes tukar logo.** Ganti logo dan nama dengan organisasi lain. Jika situs tetap "masuk akal", desainnya terlalu generik. Perbaiki lewat motif logo.
2. **Tes menyipit.** Perkecil tampilan atau menyipitlah. Apakah hierarki terlihat (apa yang pertama, kedua, ketiga)?
3. **Tes satu kalimat.** Setiap section harus bisa dijelaskan dalam satu kalimat: "section ini membantu pengunjung ___".
4. **Tes jempol.** Semua fungsi utama bisa dipakai satu tangan di layar 360 px.
5. **Tes lambat.** CPU throttling 4× dan jaringan 4G: masih nyaman dan tidak patah-patah?
6. **Tes keyboard.** Bisa dinavigasi tanpa mouse, fokus selalu terlihat.

## 4. Cara kerja per fase

1. **Rencana.** Sebelum menulis kode, ringkas apa yang akan dibuat, file apa yang disentuh, dan pertanyaan terbuka.
2. **Implementasi.** Sesuai dokumen. Commit kecil.
3. **Tinjau diri.** Jalankan lint, typecheck, build; periksa daftar di bagian 2 dan 3.
4. **Laporan singkat.** Format wajib:
   - Apa yang dibuat
   - Penyimpangan dari dokumen (jika ada) dan alasannya
   - Keputusan yang butuh persetujuan manusia
   - Cara menjalankan/melihat hasilnya
   - Hal yang belum selesai
5. **Berhenti.** Tunggu persetujuan sebelum fase berikutnya.

## 5. Definition of Done (per halaman)

- [ ] Tampil benar di 320, 360, 390, 768, 1024, 1280, 1536, 1920 px; tanpa scroll horizontal.
- [ ] Lighthouse mobile memenuhi target di `04-TECH-STACK.md`.
- [ ] Aksesibilitas: kontras, keyboard, heading, alt, label form.
- [ ] `prefers-reduced-motion` ditangani.
- [ ] Tidak ada tanda AI slop (bagian 2) dan lolos tes kualitas (bagian 3).
- [ ] Tidak ada konten karangan; placeholder berlabel jelas.
- [ ] Metadata SEO dan OG terisi.
- [ ] Lint, typecheck, build lulus.

## 6. Hal yang harus ditanyakan ke manusia (jangan diputuskan sendiri)

- Makna logo dan filosofi kabinet.
- Istilah resmi struktur (kementerian/departemen/biro).
- Data apa yang boleh dipublikasikan (nama pengurus, kontak, dokumen).
- Alur penanganan aspirasi (siapa yang membaca, berapa lama tanggapan).
- Pilihan akun, domain, dan siapa pemegang kendali setelah serah terima.
