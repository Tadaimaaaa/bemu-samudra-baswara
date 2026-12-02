"use server";

import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/admin-auth";
import {
  DOKUMEN_MIME_TYPES,
  getOptionalFile,
  removeStorageFileIfOwned,
  uploadStorageFile,
  type ActionState,
} from "@/lib/admin-upload";
import { dokumenInputSchema } from "@/lib/content-schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function createDokumenAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Koneksi Supabase belum tersedia." };
  }

  const parsed = dokumenInputSchema.safeParse({
    judul: formData.get("judul"),
    tanggal: formData.get("tanggal"),
    kategori: formData.get("kategori"),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Data dokumen tidak valid." };
  }

  const pdfFile = getOptionalFile(formData, "berkas");
  if (!pdfFile) {
    return { ok: false, message: "Pilih berkas PDF untuk diunggah." };
  }

  let berkasUrl: string;
  let ukuranKB: number;

  try {
    const uploaded = await uploadStorageFile(supabase, {
      bucket: "dokumen",
      folder: "publik",
      file: pdfFile,
      maxBytes: 15 * 1024 * 1024,
      allowedTypes: DOKUMEN_MIME_TYPES,
      label: "Berkas publik",
    });
    berkasUrl = uploaded.url;
    ukuranKB = uploaded.sizeKB;
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Gagal unggah PDF." };
  }

  const { error } = await supabase.from("dokumen").insert({
    judul: parsed.data.judul,
    tanggal: parsed.data.tanggal,
    kategori: parsed.data.kategori,
    berkas_url: berkasUrl,
    ukuran_kb: ukuranKB,
  });

  if (error) {
    return { ok: false, message: `Gagal menyimpan dokumen: ${error.message}` };
  }

  revalidatePath("/dokumen");
  revalidatePath("/admin");
  revalidatePath("/admin/dokumen");

  return { ok: true, message: `Dokumen "${parsed.data.judul}" berhasil diunggah.` };
}

export async function updateDokumenAction(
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
    return { ok: false, message: "ID dokumen tidak ditemukan." };
  }

  const parsed = dokumenInputSchema.safeParse({
    judul: formData.get("judul"),
    tanggal: formData.get("tanggal"),
    kategori: formData.get("kategori"),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Data dokumen tidak valid." };
  }

  const existingBerkasUrl = String(formData.get("existing_berkas_url") ?? "").trim();
  const existingUkuranKB = Number(formData.get("existing_ukuran_kb") ?? 0);
  const newPdfFile = getOptionalFile(formData, "berkas");

  let berkasUrl = existingBerkasUrl;
  let ukuranKB = Number.isFinite(existingUkuranKB) && existingUkuranKB >= 0 ? existingUkuranKB : 0;

  if (newPdfFile) {
    try {
      const uploaded = await uploadStorageFile(supabase, {
        bucket: "dokumen",
        folder: "publik",
        file: newPdfFile,
        maxBytes: 15 * 1024 * 1024,
        allowedTypes: DOKUMEN_MIME_TYPES,
        label: "Berkas publik",
      });
      berkasUrl = uploaded.url;
      ukuranKB = uploaded.sizeKB;
    } catch (err) {
      return { ok: false, message: err instanceof Error ? err.message : "Gagal unggah PDF." };
    }
  }

  const { error } = await supabase
    .from("dokumen")
    .update({
      judul: parsed.data.judul,
      tanggal: parsed.data.tanggal,
      kategori: parsed.data.kategori,
      berkas_url: berkasUrl,
      ukuran_kb: ukuranKB,
    })
    .eq("id", id);

  if (error) {
    return { ok: false, message: `Gagal memperbarui dokumen: ${error.message}` };
  }

  if (newPdfFile && existingBerkasUrl && existingBerkasUrl !== berkasUrl) {
    await removeStorageFileIfOwned(supabase, "dokumen", existingBerkasUrl);
  }

  revalidatePath("/dokumen");
  revalidatePath("/admin");
  revalidatePath("/admin/dokumen");

  return { ok: true, message: `Dokumen "${parsed.data.judul}" berhasil diperbarui.` };
}

export async function deleteDokumenAction(formData: FormData): Promise<void> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  const berkasUrl = String(formData.get("berkas_url") ?? "");
  if (!supabase || !id) return;

  await supabase.from("dokumen").delete().eq("id", id);
  await removeStorageFileIfOwned(supabase, "dokumen", berkasUrl);

  revalidatePath("/dokumen");
  revalidatePath("/admin");
  revalidatePath("/admin/dokumen");
}
