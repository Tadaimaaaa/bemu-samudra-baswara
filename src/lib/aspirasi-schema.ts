import { z } from "zod";

export const ASPIRASI_KATEGORI = [
  "Akademik & Perkuliahan",
  "Fasilitas Kampus",
  "Kemahasiswaan & Ormawa",
  "Beasiswa & UKT",
  "Layanan Administrasi",
  "Lainnya",
] as const;

export const ASPIRASI_STATUS = ["baru", "diproses", "selesai"] as const;

export const aspirasiFormSchema = z.object({
  kategori: z.enum(ASPIRASI_KATEGORI, {
    message: "Pilih kategori aspirasi yang sesuai.",
  }),
  isi: z
    .string()
    .trim()
    .min(15, "Isi aspirasi minimal 15 karakter agar dapat ditindaklanjuti.")
    .max(3000, "Isi aspirasi maksimal 3.000 karakter."),
  anonim: z.boolean().default(true),
  nama_pengirim: z.string().trim().max(120, "Nama maksimal 120 karakter.").optional().default(""),
  kontak_pengirim: z
    .string()
    .trim()
    .max(120, "Kontak maksimal 120 karakter.")
    .optional()
    .default(""),
  website: z.string().optional().default(""),
  turnstileToken: z.string().optional().default(""),
});

export const aspirasiRowSchema = z.object({
  id: z.string().uuid(),
  kategori: z.string().trim().min(1),
  isi: z.string().trim().min(1),
  anonim: z.boolean(),
  nama_pengirim: z.string().nullish(),
  kontak_pengirim: z.string().nullish(),
  status: z.enum(ASPIRASI_STATUS),
  catatan_admin: z.string().nullish(),
  created_at: z.string(),
});

export const aspirasiUpdateSchema = z.object({
  id: z.string().uuid("ID aspirasi tidak valid."),
  status: z.enum(ASPIRASI_STATUS, { message: "Status aspirasi tidak valid." }),
  catatan_admin: z
    .string()
    .trim()
    .max(1000, "Catatan tindak lanjut maksimal 1.000 karakter.")
    .optional()
    .default(""),
});

export type AspirasiKategori = (typeof ASPIRASI_KATEGORI)[number];
export type AspirasiStatus = (typeof ASPIRASI_STATUS)[number];
export type AspirasiFormInput = z.infer<typeof aspirasiFormSchema>;
export type AspirasiRow = z.infer<typeof aspirasiRowSchema>;
