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

  const uniqueNames = new Map<string, string>();
  for (const line of lines) {
    const nama = line
      .replace(/^(?:\d+[.)]\s*|[-•*]\s*)/, "")
      .replace(/\s+/g, " ")
      .trim();
    if (nama.length < 2) continue;

    const normalized = normalizeNamaSertifikat(nama);
    if (!uniqueNames.has(normalized)) {
      uniqueNames.set(normalized, nama);
    }
  }

  if (uniqueNames.size === 0) {
    return { ok: false, message: "Tidak ada nama valid yang terbaca dari daftar." };
  }

  const { data: existingRows, error: fetchError } = await supabase
    .from("sertifikat_penerima")
    .select("id, nama_normalized, layak")
    .eq("kegiatan_id", kegiatanId);

  if (fetchError) {
    return { ok: false, message: `Gagal memeriksa daftar peserta: ${fetchError.message}` };
  }

  const existingByNorm = new Map<string, { id: string; layak: boolean }>();
  for (const row of existingRows ?? []) {
    existingByNorm.set(String(row.nama_normalized), {
      id: String(row.id),
      layak: Boolean(row.layak),
    });
  }

  const newRows: Array<{
    kegiatan_id: string;
    nama: string;
    nama_normalized: string;
    nim: string | null;
    peran: string;
    nomor_sertifikat: string | null;
    layak: boolean;
    catatan_kelayakan: string | null;
  }> = [];
  const upgradeToLayakIds: string[] = [];

  for (const [namaNormalized, nama] of uniqueNames.entries()) {
    const existing = existingByNorm.get(namaNormalized);
    if (!existing) {
      newRows.push({
        kegiatan_id: kegiatanId,
        nama,
        nama_normalized: namaNormalized,
        nim: null,
        peran: "Peserta",
        nomor_sertifikat: null,
        layak: true,
        catatan_kelayakan: null,
      });
    } else if (!existing.layak) {
      upgradeToLayakIds.push(existing.id);
    }
  }

  if (newRows.length > 0) {
    const { error: insertError } = await supabase.from("sertifikat_penerima").insert(newRows);
    if (insertError) {
      return { ok: false, message: `Gagal mengimpor daftar peserta: ${insertError.message}` };
    }
  }

  if (upgradeToLayakIds.length > 0) {
    const { error: updateError } = await supabase
      .from("sertifikat_penerima")
      .update({ layak: true, catatan_kelayakan: null })
      .in("id", upgradeToLayakIds);

    if (updateError) {
      return {
        ok: false,
        message: `Gagal menandai layak peserta yang sudah ada: ${updateError.message}`,
      };
    }
  }

  revalidateSertifikatPaths();

  if (newRows.length === 0 && upgradeToLayakIds.length === 0) {
    return {
      ok: true,
      message: `Semua ${uniqueNames.size} nama di daftar sudah terdaftar dan berstatus LAYAK cetak.`,
    };
  }

  const summaryParts: string[] = [];
  if (newRows.length > 0) {
    summaryParts.push(`${newRows.length} peserta baru ditambahkan`);
  }
  if (upgradeToLayakIds.length > 0) {
    summaryParts.push(`${upgradeToLayakIds.length} peserta diperbarui`);
  }

  return {
    ok: true,
    message: `${summaryParts.join(" & ")} dan otomatis ditandai LAYAK cetak.`,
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

export async function markAllLayakSertifikatPenerimaAction(formData: FormData): Promise<void> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  const kegiatanId = String(formData.get("kegiatan_id") ?? "").trim();
  if (!supabase || !kegiatanId) return;

  await supabase
    .from("sertifikat_penerima")
    .update({ layak: true, catatan_kelayakan: null })
    .eq("kegiatan_id", kegiatanId)
    .eq("layak", false);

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
