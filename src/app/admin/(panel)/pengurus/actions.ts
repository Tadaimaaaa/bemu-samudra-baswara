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
import { pengurusInputSchema } from "@/lib/content-schemas";
import { slugify } from "@/lib/format";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function createPengurusAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Koneksi Supabase belum tersedia." };
  }

  const parsed = pengurusInputSchema.safeParse({
    nama: formData.get("nama"),
    jabatan: formData.get("jabatan"),
    kementerian: formData.get("kementerian"),
    is_pimpinan: formData.get("is_pimpinan") === "on",
    urutan: formData.get("urutan") || 0,
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Data pengurus tidak valid." };
  }

  let fotoUrl: string | null = null;
  const fotoFile = getOptionalFile(formData, "foto");

  if (fotoFile) {
    try {
      const uploaded = await uploadStorageFile(supabase, {
        bucket: "media",
        folder: "pengurus",
        file: fotoFile,
        maxBytes: 5 * 1024 * 1024,
        allowedTypes: IMAGE_MIME_TYPES,
        label: "Foto pengurus",
      });
      fotoUrl = uploaded.url;
    } catch (err) {
      return { ok: false, message: err instanceof Error ? err.message : "Gagal unggah foto." };
    }
  }

  const baseSlug = slugify(`${parsed.data.nama}-${parsed.data.jabatan}`) || "pengurus";
  const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

  const { error } = await supabase.from("pengurus").insert({
    slug,
    nama: parsed.data.nama,
    jabatan: parsed.data.jabatan,
    kementerian: parsed.data.kementerian,
    is_pimpinan: parsed.data.is_pimpinan,
    foto_url: fotoUrl,
    urutan: parsed.data.urutan,
  });

  if (error) {
    return { ok: false, message: `Gagal menyimpan pengurus: ${error.message}` };
  }

  revalidatePath("/struktur");
  revalidatePath("/admin");
  revalidatePath("/admin/pengurus");

  return { ok: true, message: `Pengurus "${parsed.data.nama}" berhasil ditambahkan.` };
}

export async function deletePengurusAction(formData: FormData): Promise<void> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  const fotoUrl = String(formData.get("foto_url") ?? "");
  if (!supabase || !id) return;

  await supabase.from("pengurus").delete().eq("id", id);
  await removeStorageFileIfOwned(supabase, "media", fotoUrl);

  revalidatePath("/struktur");
  revalidatePath("/admin");
  revalidatePath("/admin/pengurus");
}
