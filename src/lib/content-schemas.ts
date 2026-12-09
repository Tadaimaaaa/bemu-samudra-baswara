import { z } from "zod";

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
const hexColorRegex = /^#[0-9a-fA-F]{6}$/;

const optionalTrimmedString = z
  .string()
  .trim()
  .nullish()
  .transform((val) => (val && val.length > 0 ? val : null));

const optionalUrlOrPath = z
  .string()
  .trim()
  .nullish()
  .transform((val) => (val && val.length > 0 ? val : null));

export const timelineItemSchema = z.object({
  periode: z.string().trim().min(1).max(80),
  judul: z.string().trim().min(1).max(160),
  keterangan: z.string().trim().max(400).optional().default(""),
});

export const siteSettingsSchema = z.object({
  id: z.number().int().default(1),
  visi: optionalTrimmedString,
  misi: z.array(z.string().trim().min(1)).default([]),
  cerita_kabinet: optionalTrimmedString,
  manifesto: optionalTrimmedString,
  email_resmi: optionalTrimmedString,
  alamat_sekretariat: optionalTrimmedString,
  maps_url: optionalUrlOrPath,
  jam_layanan: optionalTrimmedString,
  hero_foto_url: optionalUrlOrPath,
  presma_nama: optionalTrimmedString,
  presma_foto_url: optionalUrlOrPath,
  presma_sambutan: optionalTrimmedString,
  timeline: z.array(timelineItemSchema).default([]),
});

export const pengurusSchema = z.object({
  id: z.string().uuid(),
  slug: z.string().trim().min(1),
  nama: z.string().trim().min(1),
  jabatan: z.string().trim().min(1),
  kementerian: optionalTrimmedString,
  is_pimpinan: z.boolean().default(false),
  foto_url: optionalUrlOrPath,
  urutan: z.number().int().default(0),
});

export const programStatusSchema = z.enum(["direncanakan", "berjalan", "selesai"]);

export const programSchema = z.object({
  id: z.string().uuid(),
  slug: z.string().trim().min(1),
  judul: z.string().trim().min(1),
  kementerian: z.string().trim().min(1),
  status: programStatusSchema,
  tanggal_mulai: z.string().regex(isoDateRegex).nullish(),
  tanggal_selesai: z.string().regex(isoDateRegex).nullish(),
  ringkasan: z.string().trim().min(1).max(200),
  konten: z.string().default(""),
  penanggung_jawab: optionalTrimmedString,
  gambar_url: optionalUrlOrPath,
  unggulan: z.boolean().default(false),
});

export const kabarSchema = z.object({
  id: z.string().uuid(),
  slug: z.string().trim().min(1),
  judul: z.string().trim().min(1),
  tanggal: z.string().regex(isoDateRegex),
  kategori: z.string().trim().min(1),
  ringkasan: z.string().trim().min(1),
  konten: z.string().default(""),
  gambar_url: optionalUrlOrPath,
  penulis: optionalTrimmedString,
  published: z.boolean().default(true),
});

export const galeriFotoSchema = z.object({
  id: z.string().uuid(),
  album_id: z.string().uuid(),
  gambar_url: z.string().trim().min(1),
  caption: z.string().trim().min(1),
  urutan: z.number().int().default(0),
});

export const galeriAlbumSchema = z.object({
  id: z.string().uuid(),
  slug: z.string().trim().min(1),
  judul: z.string().trim().min(1),
  tanggal: z.string().regex(isoDateRegex).nullish(),
  deskripsi: optionalTrimmedString,
  urutan: z.number().int().default(0),
  galeri_foto: z.array(galeriFotoSchema).default([]),
});

export const dokumenSchema = z.object({
  id: z.string().uuid(),
  judul: z.string().trim().min(1),
  tanggal: z.string().regex(isoDateRegex),
  berkas_url: z.string().trim().min(1),
  ukuran_kb: z.number().int().min(0),
  kategori: z.string().trim().min(1),
});

export const kementerianLogoSchema = z.object({
  id: z.string().uuid(),
  nama: z.string().trim().min(1),
  singkatan: optionalTrimmedString,
  logo_url: z.string().trim().min(1),
  urutan: z.number().int().default(0),
});

export function normalizeNamaSertifikat(nama: string): string {
  return nama.trim().replace(/\s+/g, " ").toLowerCase();
}

export const sertifikatKegiatanSchema = z.object({
  id: z.string().uuid(),
  nama: z.string().trim().min(1),
  tema: optionalTrimmedString,
  tanggal: z.string().regex(isoDateRegex),
  penyelenggara: z.string().trim().min(1),
  kode_nomor: optionalTrimmedString,
  aktif: z.boolean().default(true),
  template_url: optionalUrlOrPath,
  nama_posisi_y: z.coerce.number().min(5).max(95).default(47),
  nama_warna: z.string().trim().regex(hexColorRegex).catch("#081b30").default("#081b30"),
  nama_ukuran: z.coerce.number().int().min(18).max(120).default(46),
  tampilkan_nomor: z.boolean().default(false),
  nomor_posisi_y: z.coerce.number().min(5).max(95).default(33),
  tampilkan_peran: z.boolean().default(false),
  peran_posisi_y: z.coerce.number().min(5).max(95).default(56),
});

export const sertifikatPenerimaSchema = z.object({
  id: z.string().uuid(),
  kegiatan_id: z.string().uuid(),
  nama: z.string().trim().min(1),
  nama_normalized: z.string().trim().min(1),
  nim: optionalTrimmedString,
  peran: z.string().trim().min(1),
  nomor_sertifikat: optionalTrimmedString,
  layak: z.boolean().default(true),
  catatan_kelayakan: optionalTrimmedString,
});

// Skema input form Admin
export const siteSettingsInputSchema = z.object({
  visi: optionalTrimmedString,
  misiRaw: z.string().optional().default(""),
  cerita_kabinet: optionalTrimmedString,
  manifesto: optionalTrimmedString,
  email_resmi: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .or(z.literal(""))
    .transform((v) => (v.length > 0 ? v : null)),
  alamat_sekretariat: optionalTrimmedString,
  maps_url: z
    .string()
    .trim()
    .url("Tautan peta harus berupa URL valid (https://...).")
    .or(z.literal(""))
    .transform((v) => (v.length > 0 ? v : null)),
  jam_layanan: optionalTrimmedString,
  presma_nama: optionalTrimmedString,
  presma_sambutan: optionalTrimmedString,
  timelineRaw: z.string().optional().default(""),
});

export const pengurusInputSchema = z.object({
  nama: z.string().trim().min(2, "Nama minimal 2 karakter.").max(120),
  jabatan: z.string().trim().min(2, "Jabatan minimal 2 karakter.").max(120),
  kementerian: optionalTrimmedString,
  is_pimpinan: z.boolean().default(false),
  urutan: z.coerce.number().int().min(0).max(9999).default(0),
});

export const programInputSchema = z.object({
  judul: z.string().trim().min(3, "Judul minimal 3 karakter.").max(140),
  kementerian: z.string().trim().min(2, "Nama kementerian wajib diisi.").max(120),
  status: programStatusSchema,
  tanggal_mulai: z
    .string()
    .trim()
    .regex(isoDateRegex, "Gunakan format YYYY-MM-DD.")
    .or(z.literal(""))
    .transform((v) => (v.length > 0 ? v : null)),
  tanggal_selesai: z
    .string()
    .trim()
    .regex(isoDateRegex, "Gunakan format YYYY-MM-DD.")
    .or(z.literal(""))
    .transform((v) => (v.length > 0 ? v : null)),
  ringkasan: z
    .string()
    .trim()
    .min(5, "Ringkasan minimal 5 karakter.")
    .max(200, "Ringkasan maksimal 200 karakter."),
  konten: z.string().trim().default(""),
  penanggung_jawab: optionalTrimmedString,
  unggulan: z.boolean().default(false),
});

export const kabarInputSchema = z.object({
  judul: z.string().trim().min(3, "Judul berita minimal 3 karakter.").max(160),
  tanggal: z.string().trim().regex(isoDateRegex, "Tanggal wajib berformat YYYY-MM-DD."),
  kategori: z.string().trim().min(2, "Kategori wajib diisi.").max(60),
  ringkasan: z.string().trim().min(5, "Ringkasan minimal 5 karakter.").max(320),
  konten: z.string().trim().min(10, "Isi berita minimal 10 karakter."),
  penulis: optionalTrimmedString,
  published: z.boolean().default(true),
});

export const galeriAlbumInputSchema = z.object({
  judul: z.string().trim().min(3, "Judul album minimal 3 karakter.").max(140),
  tanggal: z
    .string()
    .trim()
    .regex(isoDateRegex, "Gunakan format YYYY-MM-DD.")
    .or(z.literal(""))
    .transform((v) => (v.length > 0 ? v : null)),
  deskripsi: optionalTrimmedString,
  urutan: z.coerce.number().int().min(0).max(9999).default(0),
});

export const galeriFotoInputSchema = z.object({
  album_id: z.string().uuid("Pilih album yang valid."),
  caption: z.string().trim().min(2, "Keterangan foto wajib diisi.").max(200),
  urutan: z.coerce.number().int().min(0).max(9999).default(0),
});

export const dokumenInputSchema = z.object({
  judul: z.string().trim().min(3, "Judul dokumen minimal 3 karakter.").max(160),
  tanggal: z.string().trim().regex(isoDateRegex, "Tanggal wajib berformat YYYY-MM-DD."),
  kategori: z.string().trim().min(2, "Kategori wajib diisi.").max(80),
});

export const kementerianLogoInputSchema = z.object({
  nama: z.string().trim().min(2, "Nama kementerian minimal 2 karakter.").max(140),
  singkatan: optionalTrimmedString,
  urutan: z.coerce.number().int().min(0).max(9999).default(0),
});

export const sertifikatKegiatanInputSchema = z.object({
  nama: z.string().trim().min(2, "Nama kegiatan minimal 2 karakter.").max(160),
  tema: optionalTrimmedString,
  tanggal: z.string().trim().regex(isoDateRegex, "Tanggal wajib berformat YYYY-MM-DD."),
  penyelenggara: z
    .string()
    .trim()
    .min(2, "Nama penyelenggara wajib diisi.")
    .max(160)
    .default('BEMU REMA UPI "YPTK" Padang'),
  kode_nomor: optionalTrimmedString,
  aktif: z.boolean().default(true),
  nama_posisi_y: z.coerce.number().min(5).max(95).default(47),
  nama_warna: z.string().trim().regex(hexColorRegex).catch("#081b30").default("#081b30"),
  nama_ukuran: z.coerce.number().int().min(18).max(120).default(46),
  tampilkan_nomor: z.boolean().default(false),
  nomor_posisi_y: z.coerce.number().min(5).max(95).default(33),
  tampilkan_peran: z.boolean().default(false),
  peran_posisi_y: z.coerce.number().min(5).max(95).default(56),
});

export const sertifikatPenerimaInputSchema = z.object({
  kegiatan_id: z.string().uuid("Pilih kegiatan yang valid."),
  nama: z.string().trim().min(2, "Nama penerima minimal 2 karakter.").max(120),
  nim: optionalTrimmedString,
  peran: z.string().trim().min(2, "Peran penerima wajib diisi.").max(80).default("Peserta"),
  nomor_sertifikat: optionalTrimmedString,
  layak: z.boolean().default(true),
  catatan_kelayakan: optionalTrimmedString,
});

export const sertifikatCekRequestSchema = z.object({
  kegiatan_id: z.string().uuid("Pilih kegiatan terlebih dahulu."),
  nama: z.string().trim().min(2, "Masukkan nama lengkap minimal 2 karakter.").max(120),
  nim: optionalTrimmedString,
});

export interface SertifikatVerifiedData {
  readonly id: string;
  readonly nama: string;
  readonly nim: string | null;
  readonly peran: string;
  readonly nomor_sertifikat: string;
  readonly kegiatan_nama: string;
  readonly kegiatan_tema: string | null;
  readonly kegiatan_tanggal: string;
  readonly kegiatan_penyelenggara: string;
  readonly template_url: string | null;
  readonly nama_posisi_y: number;
  readonly nama_warna: string;
  readonly nama_ukuran: number;
  readonly tampilkan_nomor: boolean;
  readonly nomor_posisi_y: number;
  readonly tampilkan_peran: boolean;
  readonly peran_posisi_y: number;
}

export type SiteSettings = z.infer<typeof siteSettingsSchema>;
export type Pengurus = z.infer<typeof pengurusSchema>;
export type Program = z.infer<typeof programSchema>;
export type Kabar = z.infer<typeof kabarSchema>;
export type GaleriFoto = z.infer<typeof galeriFotoSchema>;
export type GaleriAlbum = z.infer<typeof galeriAlbumSchema>;
export type Dokumen = z.infer<typeof dokumenSchema>;
export type KementerianLogo = z.infer<typeof kementerianLogoSchema>;
export type SertifikatKegiatan = z.infer<typeof sertifikatKegiatanSchema>;
export type SertifikatPenerima = z.infer<typeof sertifikatPenerimaSchema>;
