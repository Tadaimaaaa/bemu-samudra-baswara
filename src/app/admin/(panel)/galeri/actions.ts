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
import { galeriAlbumInputSchema, galeriFotoInputSchema } from "@/lib/content-schemas";
import { slugify } from "@/lib/format";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function createAlbumAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Koneksi Supabase belum tersedia." };
  }

  const parsed = galeriAlbumInputSchema.safeParse({
    judul: formData.get("judul"),
    tanggal: formData.get("tanggal"),
    deskripsi: formData.get("deskripsi"),
    urutan: formData.get("urutan") || 0,
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Data album tidak valid." };
  }

  const baseSlug = slugify(parsed.data.judul) || "album";
  const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

  const { error } = await supabase.from("galeri_album").insert({
    slug,
    judul: parsed.data.judul,
    tanggal: parsed.data.tanggal,
    deskripsi: parsed.data.deskripsi,
    urutan: parsed.data.urutan,
  });

  if (error) {
    return { ok: false, message: `Gagal membuat album: ${error.message}` };
  }

  revalidatePath("/galeri");
  revalidatePath("/admin");
  revalidatePath("/admin/galeri");

  return { ok: true, message: `Album "${parsed.data.judul}" berhasil dibuat.` };
}

export async function updateAlbumAction(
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
    return { ok: false, message: "ID album tidak ditemukan." };
  }

  const parsed = galeriAlbumInputSchema.safeParse({
    judul: formData.get("judul"),
    tanggal: formData.get("tanggal"),
    deskripsi: formData.get("deskripsi"),
    urutan: formData.get("urutan") || 0,
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Data album tidak valid." };
  }

  const { error } = await supabase
    .from("galeri_album")
    .update({
      judul: parsed.data.judul,
      tanggal: parsed.data.tanggal,
      deskripsi: parsed.data.deskripsi,
      urutan: parsed.data.urutan,
    })
    .eq("id", id);

  if (error) {
    return { ok: false, message: `Gagal memperbarui album: ${error.message}` };
  }

  revalidatePath("/galeri");
  revalidatePath("/admin");
  revalidatePath("/admin/galeri");

  return { ok: true, message: `Album "${parsed.data.judul}" berhasil diperbarui.` };
}

export async function uploadGaleriFotoAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Koneksi Supabase belum tersedia." };
  }

  const parsed = galeriFotoInputSchema.safeParse({
    album_id: formData.get("album_id"),
    caption: formData.get("caption"),
    urutan: formData.get("urutan") || 0,
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Data foto tidak valid." };
  }

  const fotoFile = getOptionalFile(formData, "foto");
  if (!fotoFile) {
    return { ok: false, message: "Pilih file foto untuk diunggah." };
  }

  let gambarUrl: string;
  try {
    const uploaded = await uploadStorageFile(supabase, {
      bucket: "media",
      folder: "galeri",
      file: fotoFile,
      maxBytes: 5 * 1024 * 1024,
      allowedTypes: IMAGE_MIME_TYPES,
      label: "Foto galeri",
    });
    gambarUrl = uploaded.url;
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Gagal unggah foto." };
  }

  const { error } = await supabase.from("galeri_foto").insert({
    album_id: parsed.data.album_id,
    gambar_url: gambarUrl,
    caption: parsed.data.caption,
    urutan: parsed.data.urutan,
  });

  if (error) {
    return { ok: false, message: `Gagal menyimpan foto: ${error.message}` };
  }

  revalidatePath("/galeri");
  revalidatePath("/admin/galeri");

  return { ok: true, message: "Foto berhasil ditambahkan ke album." };
}

export async function deleteGaleriFotoAction(formData: FormData): Promise<void> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  const gambarUrl = String(formData.get("gambar_url") ?? "");
  if (!supabase || !id) return;

  await supabase.from("galeri_foto").delete().eq("id", id);
  await removeStorageFileIfOwned(supabase, "media", gambarUrl);

  revalidatePath("/galeri");
  revalidatePath("/admin/galeri");
}

export async function deleteGaleriAlbumAction(formData: FormData): Promise<void> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  if (!supabase || !id) return;

  const { data: photos } = await supabase
    .from("galeri_foto")
    .select("gambar_url")
    .eq("album_id", id);

  await supabase.from("galeri_album").delete().eq("id", id);

  for (const row of photos ?? []) {
    await removeStorageFileIfOwned(supabase, "media", String(row.gambar_url ?? ""));
  }

  revalidatePath("/galeri");
  revalidatePath("/admin");
  revalidatePath("/admin/galeri");
}
