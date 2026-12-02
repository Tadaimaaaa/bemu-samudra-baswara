"use server";

import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/admin-auth";
import {
  getOptionalFile,
  PDF_MIME_TYPES,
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
      allowedTypes: PDF_MIME_TYPES,
      label: "Dokumen PDF",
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
