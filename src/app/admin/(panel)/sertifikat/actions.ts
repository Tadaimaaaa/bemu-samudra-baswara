"use server";

import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/admin-auth";
import {
  getOptionalFile,
  IMAGE_MIME_TYPES,
  removeStorageFileIfOwned,
  uploadStorageFile,
  type ActionState,
} from "@/lib/admin-upload";
import {
  normalizeNamaSertifikat,
  sertifikatKegiatanInputSchema,
  sertifikatPenerimaInputSchema,
} from "@/lib/content-schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function revalidateSertifikatPaths() {
  revalidatePath("/dokumen");
  revalidatePath("/admin");
  revalidatePath("/admin/sertifikat");
}

function parseLayakToken(token: string | undefined): boolean {
  if (!token) return true;
  const clean = token.trim().toLowerCase();
  if (!clean) return true;
  return !["tidak", "tidak layak", "false", "0", "no", "belum", "ditolak", "gagal"].includes(clean);
}

export async function createSertifikatKegiatanAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Koneksi Supabase belum tersedia." };
  }

  const parsed = sertifikatKegiatanInputSchema.safeParse({
    nama: formData.get("nama"),
    tema: formData.get("tema"),
    tanggal: formData.get("tanggal"),
    penyelenggara: formData.get("penyelenggara") || 'BEMU REMA UPI "YPTK" Padang',
    kode_nomor: formData.get("kode_nomor"),
    aktif: formData.get("aktif") === "on",
    nama_posisi_y: formData.get("nama_posisi_y") || 47,
    nama_warna: formData.get("nama_warna") || "#081b30",
    nama_ukuran: formData.get("nama_ukuran") || 46,
    tampilkan_nomor: formData.get("tampilkan_nomor") === "on",
    nomor_posisi_y: formData.get("nomor_posisi_y") || 33,
    tampilkan_peran: formData.get("tampilkan_peran") === "on",
    peran_posisi_y: formData.get("peran_posisi_y") || 56,
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data kegiatan sertifikat tidak valid.",
    };
  }

  let templateUrl: string | null = null;
  const templateFile = getOptionalFile(formData, "template");
  if (templateFile) {
    try {
      const uploaded = await uploadStorageFile(supabase, {
        bucket: "media",
        folder: "sertifikat-template",
        file: templateFile,
        maxBytes: 10 * 1024 * 1024,
        allowedTypes: IMAGE_MIME_TYPES,
        label: "Desain template sertifikat",
      });
      templateUrl = uploaded.url;
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : "Gagal mengunggah desain sertifikat.",
      };
    }
  }

  const { error } = await supabase.from("sertifikat_kegiatan").insert({
    nama: parsed.data.nama,
    tema: parsed.data.tema,
    tanggal: parsed.data.tanggal,
    penyelenggara: parsed.data.penyelenggara,
    kode_nomor: parsed.data.kode_nomor,
    aktif: parsed.data.aktif,
    template_url: templateUrl,
    nama_posisi_y: parsed.data.nama_posisi_y,
    nama_warna: parsed.data.nama_warna,
    nama_ukuran: parsed.data.nama_ukuran,
    tampilkan_nomor: parsed.data.tampilkan_nomor,
    nomor_posisi_y: parsed.data.nomor_posisi_y,
    tampilkan_peran: parsed.data.tampilkan_peran,
    peran_posisi_y: parsed.data.peran_posisi_y,
  });

  if (error) {
    const hint = error.message.includes("template_url")
      ? " Jalankan migrasi supabase/migrations/007_sertifikat_template.sql di Supabase SQL Editor."
      : "";
    return { ok: false, message: `Gagal menyimpan kegiatan: ${error.message}.${hint}` };
  }

  revalidateSertifikatPaths();
  return { ok: true, message: `Kegiatan "${parsed.data.nama}" berhasil ditambahkan.` };
}

export async function updateSertifikatKegiatanAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Koneksi Supabase belum tersedia." };
  }

  const id = String(formData.get("id") ?? "").trim();
  if (!id) {
    return { ok: false, message: "ID kegiatan tidak ditemukan." };
  }

  const parsed = sertifikatKegiatanInputSchema.safeParse({
    nama: formData.get("nama"),
    tema: formData.get("tema"),
    tanggal: formData.get("tanggal"),
    penyelenggara: formData.get("penyelenggara") || 'BEMU REMA UPI "YPTK" Padang',
    kode_nomor: formData.get("kode_nomor"),
    aktif: formData.get("aktif") === "on",
    nama_posisi_y: formData.get("nama_posisi_y") || 47,
    nama_warna: formData.get("nama_warna") || "#081b30",
    nama_ukuran: formData.get("nama_ukuran") || 46,
    tampilkan_nomor: formData.get("tampilkan_nomor") === "on",
    nomor_posisi_y: formData.get("nomor_posisi_y") || 33,
    tampilkan_peran: formData.get("tampilkan_peran") === "on",
    peran_posisi_y: formData.get("peran_posisi_y") || 56,
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data kegiatan sertifikat tidak valid.",
    };
  }

  const existingTemplateUrl = String(formData.get("existing_template_url") ?? "").trim() || null;
  const clearTemplate = formData.get("hapus_template") === "on";
  const newTemplateFile = getOptionalFile(formData, "template");

  let nextTemplateUrl: string | null = clearTemplate ? null : existingTemplateUrl;
  let uploadedNewUrl: string | null = null;

  if (newTemplateFile) {
    try {
      const uploaded = await uploadStorageFile(supabase, {
        bucket: "media",
        folder: "sertifikat-template",
        file: newTemplateFile,
        maxBytes: 10 * 1024 * 1024,
        allowedTypes: IMAGE_MIME_TYPES,
        label: "Desain template sertifikat",
      });
      nextTemplateUrl = uploaded.url;
      uploadedNewUrl = uploaded.url;
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : "Gagal mengunggah desain sertifikat.",
      };
    }
  }

  const { error } = await supabase
    .from("sertifikat_kegiatan")
    .update({
      nama: parsed.data.nama,
      tema: parsed.data.tema,
      tanggal: parsed.data.tanggal,
      penyelenggara: parsed.data.penyelenggara,
      kode_nomor: parsed.data.kode_nomor,
      aktif: parsed.data.aktif,
      template_url: nextTemplateUrl,
      nama_posisi_y: parsed.data.nama_posisi_y,
      nama_warna: parsed.data.nama_warna,
      nama_ukuran: parsed.data.nama_ukuran,
      tampilkan_nomor: parsed.data.tampilkan_nomor,
      nomor_posisi_y: parsed.data.nomor_posisi_y,
      tampilkan_peran: parsed.data.tampilkan_peran,
      peran_posisi_y: parsed.data.peran_posisi_y,
    })
    .eq("id", id);

  if (error) {
    if (uploadedNewUrl) {
      await removeStorageFileIfOwned(supabase, "media", uploadedNewUrl);
    }
    const hint = error.message.includes("template_url")
      ? " Jalankan migrasi supabase/migrations/007_sertifikat_template.sql di Supabase SQL Editor."
      : "";
    return { ok: false, message: `Gagal memperbarui kegiatan: ${error.message}.${hint}` };
  }

  if (existingTemplateUrl && existingTemplateUrl !== nextTemplateUrl) {
    await removeStorageFileIfOwned(supabase, "media", existingTemplateUrl);
  }

  revalidateSertifikatPaths();
  return { ok: true, message: `Kegiatan "${parsed.data.nama}" berhasil diperbarui.` };
}

export async function deleteSertifikatKegiatanAction(formData: FormData): Promise<void> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "").trim();
  const templateUrl = String(formData.get("template_url") ?? "").trim();
  if (!supabase || !id) return;

  await supabase.from("sertifikat_kegiatan").delete().eq("id", id);
  if (templateUrl) {
    await removeStorageFileIfOwned(supabase, "media", templateUrl);
  }
  revalidateSertifikatPaths();
}

export async function createSertifikatPenerimaAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Koneksi Supabase belum tersedia." };
  }

  const parsed = sertifikatPenerimaInputSchema.safeParse({
    kegiatan_id: formData.get("kegiatan_id"),
    nama: formData.get("nama"),
    nim: formData.get("nim"),
    peran: formData.get("peran") || "Peserta",
    nomor_sertifikat: formData.get("nomor_sertifikat"),
    layak: formData.get("layak") === "on",
    catatan_kelayakan: formData.get("catatan_kelayakan"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data penerima sertifikat tidak valid.",
    };
  }

  const { error } = await supabase.from("sertifikat_penerima").insert({
    kegiatan_id: parsed.data.kegiatan_id,
    nama: parsed.data.nama,
    nama_normalized: normalizeNamaSertifikat(parsed.data.nama),
    nim: parsed.data.nim,
    peran: parsed.data.peran,
    nomor_sertifikat: parsed.data.nomor_sertifikat,
    layak: parsed.data.layak,
    catatan_kelayakan: parsed.data.catatan_kelayakan,
  });

  if (error) {
    return { ok: false, message: `Gagal menyimpan peserta: ${error.message}` };
  }

  revalidateSertifikatPaths();
  return { ok: true, message: `Peserta "${parsed.data.nama}" berhasil ditambahkan.` };
}

export async function bulkImportSertifikatPenerimaAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Koneksi Supabase belum tersedia." };
  }

  const kegiatanId = String(formData.get("kegiatan_id") ?? "").trim();
  const rawLines = String(formData.get("bulk_lines") ?? "");

  if (!kegiatanId) {
    return { ok: false, message: "Pilih kegiatan terlebih dahulu." };
  }

  const lines = rawLines
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { ok: false, message: "Masukkan minimal satu baris nama peserta." };
  }

  const rowsToInsert: Array<{
    kegiatan_id: string;
    nama: string;
    nama_normalized: string;
    nim: string | null;
    peran: string;
    nomor_sertifikat: string | null;
    layak: boolean;
    catatan_kelayakan: string | null;
  }> = [];

  for (const line of lines) {
    const parts = line.split("|").map((part) => part.trim());
    const nama = parts[0] ?? "";
    if (nama.length < 2) continue;

    const nim = parts[1] && parts[1].length > 0 ? parts[1] : null;
    const peran = parts[2] && parts[2].length > 0 ? parts[2] : "Peserta";
    const layak = parseLayakToken(parts[3]);
    const nomorSertifikat = parts[4] && parts[4].length > 0 ? parts[4] : null;
    const catatanKelayakan = parts[5] && parts[5].length > 0 ? parts[5] : null;

    rowsToInsert.push({
      kegiatan_id: kegiatanId,
      nama,
      nama_normalized: normalizeNamaSertifikat(nama),
      nim,
      peran,
      nomor_sertifikat: nomorSertifikat,
      layak,
      catatan_kelayakan: catatanKelayakan,
    });
  }

  if (rowsToInsert.length === 0) {
    return { ok: false, message: "Tidak ada nama valid yang terbaca dari daftar." };
  }

  const { error } = await supabase.from("sertifikat_penerima").insert(rowsToInsert);
  if (error) {
    return { ok: false, message: `Gagal mengimpor daftar peserta: ${error.message}` };
  }

  revalidateSertifikatPaths();
  return {
    ok: true,
    message: `${rowsToInsert.length} data peserta berhasil ditambahkan ke daftar sertifikat.`,
  };
}

export async function updateSertifikatPenerimaAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Koneksi Supabase belum tersedia." };
  }

  const id = String(formData.get("id") ?? "").trim();
  if (!id) {
    return { ok: false, message: "ID peserta tidak ditemukan." };
  }

  const parsed = sertifikatPenerimaInputSchema.safeParse({
    kegiatan_id: formData.get("kegiatan_id"),
    nama: formData.get("nama"),
    nim: formData.get("nim"),
    peran: formData.get("peran") || "Peserta",
    nomor_sertifikat: formData.get("nomor_sertifikat"),
    layak: formData.get("layak") === "on",
    catatan_kelayakan: formData.get("catatan_kelayakan"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data peserta tidak valid.",
    };
  }

  const { error } = await supabase
    .from("sertifikat_penerima")
    .update({
      nama: parsed.data.nama,
      nama_normalized: normalizeNamaSertifikat(parsed.data.nama),
      nim: parsed.data.nim,
      peran: parsed.data.peran,
      nomor_sertifikat: parsed.data.nomor_sertifikat,
      layak: parsed.data.layak,
      catatan_kelayakan: parsed.data.catatan_kelayakan,
    })
    .eq("id", id);

  if (error) {
    return { ok: false, message: `Gagal memperbarui peserta: ${error.message}` };
  }

  revalidateSertifikatPaths();
  return { ok: true, message: `Data "${parsed.data.nama}" berhasil diperbarui.` };
}

export async function toggleLayakSertifikatPenerimaAction(formData: FormData): Promise<void> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "").trim();
  const nextLayak = formData.get("next_layak") === "true";
  if (!supabase || !id) return;

  await supabase.from("sertifikat_penerima").update({ layak: nextLayak }).eq("id", id);
  revalidateSertifikatPaths();
}

export async function deleteSertifikatPenerimaAction(formData: FormData): Promise<void> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "").trim();
  if (!supabase || !id) return;

  await supabase.from("sertifikat_penerima").delete().eq("id", id);
  revalidateSertifikatPaths();
}
