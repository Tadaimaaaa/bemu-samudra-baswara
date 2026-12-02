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
import { kementerianLogoInputSchema } from "@/lib/content-schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function createKementerianLogoAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Koneksi Supabase belum tersedia." };
  }

  const parsed = kementerianLogoInputSchema.safeParse({
    nama: formData.get("nama"),
    singkatan: formData.get("singkatan"),
    urutan: formData.get("urutan") || 0,
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data logo kementerian tidak valid.",
    };
  }

  const logoFile = getOptionalFile(formData, "logo");
  if (!logoFile) {
    return { ok: false, message: "Pilih berkas gambar logo kementerian terlebih dahulu." };
  }

  let logoUrl: string;
  try {
    const uploaded = await uploadStorageFile(supabase, {
      bucket: "media",
      folder: "kementerian",
      file: logoFile,
      maxBytes: 5 * 1024 * 1024,
      allowedTypes: IMAGE_MIME_TYPES,
      label: "Logo kementerian",
    });
    logoUrl = uploaded.url;
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Gagal mengunggah logo kementerian.",
    };
  }

  const { error } = await supabase.from("kementerian_logos").insert({
    nama: parsed.data.nama,
    singkatan: parsed.data.singkatan,
    logo_url: logoUrl,
    urutan: parsed.data.urutan,
  });

  if (error) {
    return { ok: false, message: `Gagal menyimpan logo: ${error.message}` };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/kementerian");

  return { ok: true, message: `Logo "${parsed.data.nama}" berhasil ditambahkan.` };
}

export async function updateKementerianLogoAction(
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
    return { ok: false, message: "ID logo kementerian tidak ditemukan." };
  }

  const parsed = kementerianLogoInputSchema.safeParse({
    nama: formData.get("nama"),
    singkatan: formData.get("singkatan"),
    urutan: formData.get("urutan") || 0,
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data logo kementerian tidak valid.",
    };
  }

  const existingLogoUrl = String(formData.get("existing_logo_url") ?? "").trim();
  const newLogoFile = getOptionalFile(formData, "logo");
  let logoUrl = existingLogoUrl;

  if (newLogoFile) {
    try {
      const uploaded = await uploadStorageFile(supabase, {
        bucket: "media",
        folder: "kementerian",
        file: newLogoFile,
        maxBytes: 5 * 1024 * 1024,
        allowedTypes: IMAGE_MIME_TYPES,
        label: "Logo kementerian",
      });
      logoUrl = uploaded.url;
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : "Gagal mengunggah logo kementerian.",
      };
    }
  }

  if (!logoUrl) {
    return { ok: false, message: "Berkas gambar logo wajib tersedia." };
  }

  const { error } = await supabase
    .from("kementerian_logos")
    .update({
      nama: parsed.data.nama,
      singkatan: parsed.data.singkatan,
      logo_url: logoUrl,
      urutan: parsed.data.urutan,
    })
    .eq("id", id);

  if (error) {
    return { ok: false, message: `Gagal memperbarui logo: ${error.message}` };
  }

  if (newLogoFile && existingLogoUrl && existingLogoUrl !== logoUrl) {
    await removeStorageFileIfOwned(supabase, "media", existingLogoUrl);
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/kementerian");

  return { ok: true, message: `Logo "${parsed.data.nama}" berhasil diperbarui.` };
}

export async function deleteKementerianLogoAction(formData: FormData): Promise<void> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  const logoUrl = String(formData.get("logo_url") ?? "");
  if (!supabase || !id) return;

  await supabase.from("kementerian_logos").delete().eq("id", id);
  await removeStorageFileIfOwned(supabase, "media", logoUrl);

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/kementerian");
}
