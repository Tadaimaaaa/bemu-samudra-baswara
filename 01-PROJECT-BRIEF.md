# 01 — Project Brief

> Semua `[ISI: ...]` harus diisi manusia sebelum produksi. Bagian yang belum tersedia saat wawancara Fase 0 dicatat sebagai pertanyaan terbuka dan memakai placeholder berlabel jelas. AI **dilarang** mengarang isinya.

## 1. Identitas

| Item | Isi |
|---|---|
| Nama lengkap organisasi | Badan Eksekutif Mahasiswa Universitas Republik Mahasiswa UPI "YPTK" Padang |
| Singkatan | BEMU (BEMU REMA UPI "YPTK" Padang) |
| Kampus | UPI "YPTK" Padang |
| Nama kabinet | Kabinet Samudra Baswara |
| Periode | 2026/2027 |
| Tagline kabinet | "Kekuatan yang menyatu, cahaya yang menuntun perubahan" |
| Visi | [ISI: visi resmi Kabinet Samudra Baswara — belum tersedia, ruang disiapkan dulu] |
| Misi | [ISI: misi resmi Kabinet Samudra Baswara — belum tersedia, ruang disiapkan dulu] |
| Istilah struktur | Kementerian (jajaran pimpinan: Presiden Mahasiswa, Wakil Presiden Mahasiswa, Sekretaris Negara, Sekretaris Kabinet, dan jajaran Kementerian) |
| Email resmi | [ISI: email resmi organisasi — belum tersedia] |
| Media sosial | Instagram: `@bemremaupiyptk` (hanya Instagram) |
| Domain | [ISI: domain resmi — belum tahu] |
| Alamat sekretariat | [ISI: alamat sekretariat untuk halaman `/kontak` — belum tahu] |

## 2. Filosofi logo dan nama kabinet

### Makna Nama — Samudra Baswara

Nama **Samudra Baswara** menjadi fondasi seluruh identitas kabinet. Setiap kata membawa makna tersendiri, dan keduanya saling melengkapi:

- **Samudra:** Menggambarkan keluasan, kedalaman, dan kekuatan yang besar. Samudra tersusun dari jutaan gelombang yang bergerak bersama, sebagaimana kabinet tersusun dari banyak individu dengan ide dan potensi berbeda.
- **Baswara:** Dapat dimaknai sebagai cahaya atau sinar yang memancarkan harapan. Cahaya ini menjadi penuntun arah sekaligus penanda bahwa kekuatan harus menghasilkan manfaat.

Keduanya menyatu dalam satu filosofi: **kekuatan besar yang bergerak bersama, memiliki arah, dan mampu menghadirkan cahaya perubahan.**

### Makna Setiap Elemen Logo (alur cerita dari bawah ke atas)

Logo terdiri atas empat elemen yang saling berkaitan. Masing-masing memiliki peran simbolik, dan bila dibaca berurutan dari bawah ke atas, keempatnya membentuk alur cerita: dari kekuatan kolektif, menuju keteguhan prinsip, hingga cita-cita yang ingin dicapai.

1. **Gelombang Samudra** (*Kekuatan · Persatuan · Pergerakan*)
   Melambangkan samudra yang luas dan dinamis. Menggambarkan berbagai aspirasi dan potensi mahasiswa yang bergerak bersama. *(Secara visual mencakup rangkaian ombak bawah dan lengkungan samping kiri-kanan sebagai satu kesatuan elemen.)*
2. **Pilar Tegak di Bagian Tengah** (*Keteguhan · Kepemimpinan · Teknologi*)
   Merepresentasikan keteguhan prinsip, fokus, serta orientasi ke masa depan. Juga melambangkan perkembangan ilmu pengetahuan dan teknologi.
3. **Cahaya Keemasan** (*Harapan · Visi · Dampak*)
   Melambangkan Baswara: sinar yang menjadi arah dan harapan. Mengingatkan bahwa kekuatan harus menghasilkan sesuatu yang berarti.
4. **Lengkungan Keemasan** (*Perlindungan · Kesatuan · Cita-cita*)
   Menjadi penghubung seluruh elemen, menggambarkan kesatuan visi dan proses menuju tujuan bersama.

Bagian ini menjadi acuan utama fitur "Anatomi Logo" (lihat `05-CONTENT-AND-PAGES.md`) dan arah copywriting. AI tidak boleh menafsirkan makna logo di luar kata-kata resmi kabinet di atas.

## 3. Tujuan website

1. Membangun citra kabinet yang profesional dan kredibel.
2. Transparansi: program kerja, kegiatan, dan dokumen publik bisa dilihat siapa saja.
3. Kanal aspirasi mahasiswa yang benar-benar dipakai.
4. Arsip dokumentasi kegiatan selama periode kepengurusan.
5. [OPSIONAL] Informasi open recruitment (kemungkinan disertakan sesuai kebutuhan kabinet).

## 4. Audiens (urut prioritas)

1. Mahasiswa kampus sendiri — **mayoritas membuka lewat HP Android kelas menengah, kuota terbatas.**
2. Pimpinan kampus dan dosen pembina.
3. Ormawa lain dan BEM kampus lain.
4. Mitra eksternal dan media.
5. Calon mahasiswa baru.

Konsekuensi: **mobile-first dan ringan** adalah syarat, bukan bonus.

## 5. Tone of voice

Tegas, hangat, dan jelas. Bukan birokratis, bukan lebay. Bahasa Indonesia yang baik tanpa terdengar kaku. Detail di `05-CONTENT-AND-PAGES.md`.

## 6. Sitemap v1

```
/                  Beranda (splash screen animasi logo ditunda ke Fase 9)
/tentang           Tentang kabinet, visi misi, Anatomi Logo
/struktur          Struktur kabinet dan profil pengurus
/program           Daftar program kerja (filter + status)
/program/[slug]    Detail program
/kabar             Berita dan kegiatan
/kabar/[slug]      Detail berita
/galeri            Galeri dokumentasi
/aspirasi          Form aspirasi
/dokumen           Dokumen publik dan transparansi
/kontak            Kontak dan lokasi sekretariat
/admin             Dashboard admin internal pengurus (login Supabase Auth)
/admin/login       Masuk admin pengurus
```

## 7. Non-goals v1 (jangan dibangun)

Registrasi/akun publik mahasiswa (login hanya untuk admin pengurus di `/admin`), komentar publik, multi-bahasa, toggle dark mode, e-commerce, chatbot.

## 8. Metrik keberhasilan

- Lighthouse mobile: Performance ≥ 90; Accessibility, Best Practices, SEO ≥ 95.
- Pengurus non-developer bisa menambah satu berita dalam < 15 menit.
- Semua halaman nyaman dipakai di lebar layar 320 px sampai 1920 px.

## 9. Aset yang harus disediakan manusia

- [ ] Logo asli (vektor SVG/AI/PDF atau PNG resolusi tinggi — akan diserahkan sebelum Fase 2; jika hanya PNG, AI akan memvektorkan di Fase 2)
- [ ] Foto pengurus (rasio dan latar seragam, minimal 800 px)
- [ ] Foto kegiatan asli (minimal 10 untuk awal)
- [ ] Teks visi misi, profil, dan deskripsi program kerja
- [ ] Dokumen publik (PDF)
- [x] Daftar akun media sosial resmi (`@bemremaupiyptk` di Instagram)

Kalau aset belum ada, AI memakai placeholder yang **jelas terlihat sebagai placeholder** (lihat aturan di `06-GUARDRAILS.md`), bukan foto stock atau teks karangan.

## 10. Keputusan proyek

| Topik | Usulan awal | Keputusan |
|---|---|---|
| Pasangan font | Bricolage Grotesque + Plus Jakarta Sans | Disetujui (Bricolage Grotesque + Plus Jakarta Sans, ditambah JetBrains Mono untuk label/angka) |
| Pengelola konten | File MDX/JSON di repo, CMS ditentukan di Fase 5 | Disetujui (v0.3): Supabase (PostgreSQL + Auth + Storage) + Dashboard Admin `/admin` |
| Hosting | Vercel atau Cloudflare Pages (gratis) | Vercel (tier gratis) |
| Splash: tema gelap (navy) atau terang | Gelap, supaya mulus ke hero | Disetujui: Gelap (navy), ditunda ke Fase 9 |
| Versi bahasa Inggris | Tidak di v1 | Disetujui: Tidak di v1 |

## 11. Kebijakan operasional & pertanyaan terbuka (hasil Fase 0)

- **Alur penanganan aspirasi (`/aspirasi`):** Diterima dan ditindaklanjuti oleh **Kementerian Dalam Negeri**. Estimasi waktu tanggapan belum ditetapkan sehingga tidak dicantumkan sebelum ada ketetapan resmi.
- **Kebijakan publikasi data:** Direncanakan terbuka (pengurus, program, dokumen publik), menyesuaikan kesiapan data final yang disediakan kabinet.
- **Pertanyaan terbuka yang belum tersedia saat Fase 0:**
  1. Teks resmi **Visi** dan **Misi** Kabinet Samudra Baswara (disediakan ruang placeholder dulu).
  2. **Email resmi** organisasi (jika ada).
  3. **Domain** website dan **alamat sekretariat** untuk halaman `/kontak`.
  4. **Pemegang kendali akun** (GitHub, Vercel, domain) setelah serah terima.
  5. **File logo asli** (akan diserahkan oleh manusia sebelum Fase 2) serta penempatan file dokumen `00–07` ke folder `/docs`.
