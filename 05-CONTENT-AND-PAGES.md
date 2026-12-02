# 05 — Konten dan Halaman

Situs sebaik apa pun akan terlihat murahan kalau isinya karangan. **Aturan pertama: AI tidak boleh mengarang konten** (nama orang, jabatan, program, angka, kutipan, tanggal, testimoni). Mulai v0.3, semua konten dinamis dikelola oleh pengurus lewat `/admin` dan disimpan di Supabase (PostgreSQL + Storage), sedangkan identitas dasar kabinet berada di `content/site.json`. Bila data di database belum diisi, halaman menampilkan placeholder `[ISI: ...]` / `FOTO: ...` yang jelas.

## 1. Aturan placeholder

- Format wajib: `[ISI: deskripsi singkat apa yang dibutuhkan]`.
- Di mode development, placeholder tampil dengan lencana kuning bertuliskan `PLACEHOLDER`.
- Foto yang belum ada: kotak navy bertuliskan `FOTO: ...`.
- `npm run check:placeholders` menggagalkan build produksi bila masih ada sisa.
- Dilarang: lorem ipsum, nama fiktif, angka rekaan, foto stock.

## 2. Beranda `/`

Urutan section dan **maksud** tiap section (tata letak detail ditentukan di Fase 4, bukan template seragam):

1. **Hero.** Logo besar, busur emas terpotong di belakang, judul = nama kabinet + tagline `[ISI]`. Dua CTA: *Lihat Program Kerja* dan *Sampaikan Aspirasi*.
2. **Manifesto.** Dua–tiga kalimat sikap kabinet, teks menyala saat scroll. `[ISI]`
3. **Angka.** Hanya jika ada data nyata (jumlah program, kementerian, penerima manfaat). Jika tidak ada, section ini **dihapus**, bukan diisi angka palsu.
4. **Program unggulan.** Daftar bernomor besar, gambar muncul saat hover/tap.
5. **Struktur kabinet (teaser).** Presidium/pimpinan, tautan ke `/struktur`.
6. **Kabar terbaru.** Tata letak editorial: satu besar, dua kecil.
7. **Aspirasi.** Section navy penuh dengan pembatas ombak; ajakan jelas dan spesifik.
8. **Footer.**

## 3. Halaman lain

| Halaman | Isi dan pertimbangan |
|---|---|
| `/tentang` | Cerita kabinet, visi misi, **Anatomi Logo** (fitur scroll penanda), timeline periode. |
| `/struktur` | Pimpinan lalu per kementerian/departemen. Foto seragam, nama, jabatan, bidang. Mobile = carousel `scroll-snap`. |
| `/program` | Daftar dengan filter (kementerian, status: direncanakan / berjalan / selesai). Kartu menampilkan tujuan, waktu, penanggung jawab. |
| `/program/[slug]` | Latar belakang, tujuan, rangkaian kegiatan, dokumentasi, hasil (hanya bila ada). |
| `/kabar` | Daftar berita dengan kategori; halaman detail memakai MDX, tipografi baca nyaman, estimasi waktu baca. |
| `/galeri` | Grid masonry, lightbox yang bisa dioperasikan keyboard, dikelompokkan per kegiatan. Lazy-load ketat. |
| `/aspirasi` | Form singkat (kategori, isi, anonim/identitas opsional). Jelaskan alur penanganan dan estimasi tanggapan **jika benar-benar ada**. |
| `/dokumen` | Daftar PDF publik (AD/ART, laporan, SK), dengan ukuran file dan tanggal. |
| `/kontak` | Email, sosmed, alamat sekretariat, peta (tanpa embed berat; gunakan gambar statis + tautan). |

## 4. Skema konten (divalidasi Zod & disimpan di Supabase)

Data di Supabase (`site_settings`, `pengurus`, `program`, `kabar`, `galeri_album`, `galeri_foto`, `dokumen`) divalidasi oleh skema Zod pada server dan loader:

```ts
type Pengurus = {
  slug: string;
  nama: string;
  jabatan: string;
  kementerian?: string;
  isPimpinan?: boolean;
  foto?: string;          // URL Supabase Storage / path /public/images
  urutan: number;
};

type Program = {
  slug: string;
  judul: string;
  kementerian: string;
  status: "direncanakan" | "berjalan" | "selesai";
  tanggalMulai?: string;  // ISO
  tanggalSelesai?: string;
  ringkasan: string;      // maks 200 karakter
  konten?: string;
  penanggungJawab?: string;
  gambar?: string;
  unggulan?: boolean;
};

type Kabar = {
  slug: string;
  judul: string;
  tanggal: string;        // ISO
  kategori: string;
  ringkasan: string;
  konten?: string;
  gambar?: string;
  penulis?: string;
  published?: boolean;
};

type Dokumen = {
  judul: string;
  tanggal: string;
  berkas: string;         // URL Supabase Storage / path PDF
  ukuranKB: number;
  kategori: string;
};
```

## 5. Copywriting (Bahasa Indonesia)

- Nada: tegas, hangat, jelas. Kalimat pendek. Kata kerja aktif. Ada subjek yang jelas.
- Tulis seperti orang yang bicara kepada sesama mahasiswa, bukan seperti surat edaran.
- Tombol berisi aksi spesifik: "Lihat program kerja", "Kirim aspirasi", bukan "Klik di sini" atau "Selengkapnya" berulang.
- **Klise yang dilarang kecuali manusia memintanya sendiri:** "sinergi", "kolaborasi tanpa batas", "wadah aspirasi" (tanpa konteks), "menuju masa depan yang lebih baik", "inovasi dan kreativitas" sebagai pasangan kosong, "Selamat datang di website kami".
- Penulisan sesuai PUEBI/EYD, istilah resmi organisasi konsisten di seluruh situs (satu istilah untuk satu hal).
- Tanggal dalam format Indonesia ("1 Desember 2026").
