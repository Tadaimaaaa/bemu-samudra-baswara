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
import { programInputSchema } from "@/lib/content-schemas";
import { slugify } from "@/lib/format";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function createProgramAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Koneksi Supabase belum tersedia." };
  }

  const parsed = programInputSchema.safeParse({
    judul: formData.get("judul"),
    kementerian: formData.get("kementerian"),
    status: formData.get("status"),
    tanggal_mulai: formData.get("tanggal_mulai"),
    tanggal_selesai: formData.get("tanggal_selesai"),
    ringkasan: formData.get("ringkasan"),
    konten: formData.get("konten"),
    penanggung_jawab: formData.get("penanggung_jawab"),
    unggulan: formData.get("unggulan") === "on",
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Data program tidak valid." };
  }

  let gambarUrl: string | null = null;
  const imageFile = getOptionalFile(formData, "gambar");

  if (imageFile) {
    try {
      const uploaded = await uploadStorageFile(supabase, {
        bucket: "media",
        folder: "program",
        file: imageFile,
        maxBytes: 5 * 1024 * 1024,
        allowedTypes: IMAGE_MIME_TYPES,
        label: "Gambar program",
      });
      gambarUrl = uploaded.url;
    } catch (err) {
      return { ok: false, message: err instanceof Error ? err.message : "Gagal unggah gambar." };
    }
  }

  const baseSlug = slugify(parsed.data.judul) || "program";
  const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

  const { error } = await supabase.from("program").insert({
    slug,
    judul: parsed.data.judul,
    kementerian: parsed.data.kementerian,
    status: parsed.data.status,
    tanggal_mulai: parsed.data.tanggal_mulai,
    tanggal_selesai: parsed.data.tanggal_selesai,
    ringkasan: parsed.data.ringkasan,
    konten: parsed.data.konten,
    penanggung_jawab: parsed.data.penanggung_jawab,
    gambar_url: gambarUrl,
    unggulan: parsed.data.unggulan,
  });

  if (error) {
    return { ok: false, message: `Gagal menyimpan program: ${error.message}` };
  }

  revalidatePath("/");
  revalidatePath("/program");
  revalidatePath("/admin");
  revalidatePath("/admin/program");

  return { ok: true, message: `Program "${parsed.data.judul}" berhasil ditambahkan.` };
}

export async function updateProgramAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Koneksi Supabase belum tersedia." };
  }

  const id = String(formData.get("id") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  if (!id) {
    return { ok: false, message: "ID program tidak ditemukan." };
  }

  const parsed = programInputSchema.safeParse({
    judul: formData.get("judul"),
    kementerian: formData.get("kementerian"),
    status: formData.get("status"),
    tanggal_mulai: formData.get("tanggal_mulai"),
    tanggal_selesai: formData.get("tanggal_selesai"),
    ringkasan: formData.get("ringkasan"),
    konten: formData.get("konten"),
    penanggung_jawab: formData.get("penanggung_jawab"),
    unggulan: formData.get("unggulan") === "on",
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Data program tidak valid." };
  }

  const existingGambarUrl = String(formData.get("existing_gambar_url") ?? "").trim() || null;
  const shouldClearGambar = formData.get("hapus_gambar") === "on";
  const newImageFile = getOptionalFile(formData, "gambar");

  let gambarUrl: string | null = shouldClearGambar ? null : existingGambarUrl;

  if (newImageFile) {
    try {
      const uploaded = await uploadStorageFile(supabase, {
        bucket: "media",
        folder: "program",
        file: newImageFile,
        maxBytes: 5 * 1024 * 1024,
        allowedTypes: IMAGE_MIME_TYPES,
        label: "Gambar program",
      });
      gambarUrl = uploaded.url;
    } catch (err) {
      return { ok: false, message: err instanceof Error ? err.message : "Gagal unggah gambar." };
    }
  }

  const { error } = await supabase
    .from("program")
    .update({
      judul: parsed.data.judul,
      kementerian: parsed.data.kementerian,
      status: parsed.data.status,
      tanggal_mulai: parsed.data.tanggal_mulai,
      tanggal_selesai: parsed.data.tanggal_selesai,
      ringkasan: parsed.data.ringkasan,
      konten: parsed.data.konten,
      penanggung_jawab: parsed.data.penanggung_jawab,
      gambar_url: gambarUrl,
      unggulan: parsed.data.unggulan,
    })
    .eq("id", id);

  if (error) {
    return { ok: false, message: `Gagal memperbarui program: ${error.message}` };
  }

  if ((newImageFile || shouldClearGambar) && existingGambarUrl && existingGambarUrl !== gambarUrl) {
    await removeStorageFileIfOwned(supabase, "media", existingGambarUrl);
  }

  revalidatePath("/");
  revalidatePath("/program");
  if (slug) revalidatePath(`/program/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/program");

  return { ok: true, message: `Program "${parsed.data.judul}" berhasil diperbarui.` };
}

export async function deleteProgramAction(formData: FormData): Promise<void> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  const gambarUrl = String(formData.get("gambar_url") ?? "");
  if (!supabase || !id) return;

  await supabase.from("program").delete().eq("id", id);
  await removeStorageFileIfOwned(supabase, "media", gambarUrl);

  revalidatePath("/");
  revalidatePath("/program");
  revalidatePath("/admin");
  revalidatePath("/admin/program");
}
