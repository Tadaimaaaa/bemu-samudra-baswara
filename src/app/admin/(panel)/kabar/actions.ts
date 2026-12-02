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
import { kabarInputSchema } from "@/lib/content-schemas";
import { slugify } from "@/lib/format";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function createKabarAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Koneksi Supabase belum tersedia." };
  }

  const parsed = kabarInputSchema.safeParse({
    judul: formData.get("judul"),
    tanggal: formData.get("tanggal"),
    kategori: formData.get("kategori"),
    ringkasan: formData.get("ringkasan"),
    konten: formData.get("konten"),
    penulis: formData.get("penulis"),
    published: formData.get("published") === "on",
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Data berita tidak valid." };
  }

  let gambarUrl: string | null = null;
  const imageFile = getOptionalFile(formData, "gambar");

  if (imageFile) {
    try {
      const uploaded = await uploadStorageFile(supabase, {
        bucket: "media",
        folder: "kabar",
        file: imageFile,
        maxBytes: 5 * 1024 * 1024,
        allowedTypes: IMAGE_MIME_TYPES,
        label: "Foto berita",
      });
      gambarUrl = uploaded.url;
    } catch (err) {
      return { ok: false, message: err instanceof Error ? err.message : "Gagal unggah foto." };
    }
  }

  const baseSlug = slugify(parsed.data.judul) || "kabar";
  const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

  const { error } = await supabase.from("kabar").insert({
    slug,
    judul: parsed.data.judul,
    tanggal: parsed.data.tanggal,
    kategori: parsed.data.kategori,
    ringkasan: parsed.data.ringkasan,
    konten: parsed.data.konten,
    penulis: parsed.data.penulis,
    gambar_url: gambarUrl,
    published: parsed.data.published,
  });

  if (error) {
    return { ok: false, message: `Gagal menyimpan berita: ${error.message}` };
  }

  revalidatePath("/");
  revalidatePath("/kabar");
  revalidatePath("/admin");
  revalidatePath("/admin/kabar");

  return { ok: true, message: `Berita "${parsed.data.judul}" berhasil disimpan.` };
}

export async function updateKabarAction(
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
    return { ok: false, message: "ID berita tidak ditemukan." };
  }

  const parsed = kabarInputSchema.safeParse({
    judul: formData.get("judul"),
    tanggal: formData.get("tanggal"),
    kategori: formData.get("kategori"),
    ringkasan: formData.get("ringkasan"),
    konten: formData.get("konten"),
    penulis: formData.get("penulis"),
    published: formData.get("published") === "on",
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Data berita tidak valid." };
  }

  const existingGambarUrl = String(formData.get("existing_gambar_url") ?? "").trim() || null;
  const shouldClearGambar = formData.get("hapus_gambar") === "on";
  const newImageFile = getOptionalFile(formData, "gambar");

  let gambarUrl: string | null = shouldClearGambar ? null : existingGambarUrl;

  if (newImageFile) {
    try {
      const uploaded = await uploadStorageFile(supabase, {
        bucket: "media",
        folder: "kabar",
        file: newImageFile,
        maxBytes: 5 * 1024 * 1024,
        allowedTypes: IMAGE_MIME_TYPES,
        label: "Foto berita",
      });
      gambarUrl = uploaded.url;
    } catch (err) {
      return { ok: false, message: err instanceof Error ? err.message : "Gagal unggah foto." };
    }
  }

  const { error } = await supabase
    .from("kabar")
    .update({
      judul: parsed.data.judul,
      tanggal: parsed.data.tanggal,
      kategori: parsed.data.kategori,
      ringkasan: parsed.data.ringkasan,
      konten: parsed.data.konten,
      penulis: parsed.data.penulis,
      gambar_url: gambarUrl,
      published: parsed.data.published,
    })
    .eq("id", id);

  if (error) {
    return { ok: false, message: `Gagal memperbarui berita: ${error.message}` };
  }

  if ((newImageFile || shouldClearGambar) && existingGambarUrl && existingGambarUrl !== gambarUrl) {
    await removeStorageFileIfOwned(supabase, "media", existingGambarUrl);
  }

  revalidatePath("/");
  revalidatePath("/kabar");
  if (slug) revalidatePath(`/kabar/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/kabar");

  return { ok: true, message: `Berita "${parsed.data.judul}" berhasil diperbarui.` };
}

export async function deleteKabarAction(formData: FormData): Promise<void> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  const gambarUrl = String(formData.get("gambar_url") ?? "");
  if (!supabase || !id) return;

  await supabase.from("kabar").delete().eq("id", id);
  await removeStorageFileIfOwned(supabase, "media", gambarUrl);

  revalidatePath("/");
  revalidatePath("/kabar");
  revalidatePath("/admin");
  revalidatePath("/admin/kabar");
}
