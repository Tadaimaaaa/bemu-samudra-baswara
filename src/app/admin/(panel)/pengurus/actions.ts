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
import { DEFAULT_KABINET_ROSTER, normalizePengurusName } from "@/lib/kabinet-roster";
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

  revalidatePath("/");
  revalidatePath("/struktur");
  revalidatePath("/admin");
  revalidatePath("/admin/pengurus");

  return { ok: true, message: `Pengurus "${parsed.data.nama}" berhasil ditambahkan.` };
}

export async function updatePengurusAction(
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
    return { ok: false, message: "ID pengurus tidak ditemukan." };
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

  const existingFotoUrl = String(formData.get("existing_foto_url") ?? "").trim() || null;
  const shouldClearFoto = formData.get("hapus_foto") === "on";
  const newFotoFile = getOptionalFile(formData, "foto");

  let fotoUrl: string | null = shouldClearFoto ? null : existingFotoUrl;

  if (newFotoFile) {
    try {
      const uploaded = await uploadStorageFile(supabase, {
        bucket: "media",
        folder: "pengurus",
        file: newFotoFile,
        maxBytes: 5 * 1024 * 1024,
        allowedTypes: IMAGE_MIME_TYPES,
        label: "Foto pengurus",
      });
      fotoUrl = uploaded.url;
    } catch (err) {
      return { ok: false, message: err instanceof Error ? err.message : "Gagal unggah foto." };
    }
  }

  const { error } = await supabase
    .from("pengurus")
    .update({
      nama: parsed.data.nama,
      jabatan: parsed.data.jabatan,
      kementerian: parsed.data.kementerian,
      is_pimpinan: parsed.data.is_pimpinan,
      foto_url: fotoUrl,
      urutan: parsed.data.urutan,
    })
    .eq("id", id);

  if (error) {
    return { ok: false, message: `Gagal memperbarui pengurus: ${error.message}` };
  }

  if ((newFotoFile || shouldClearFoto) && existingFotoUrl && existingFotoUrl !== fotoUrl) {
    await removeStorageFileIfOwned(supabase, "media", existingFotoUrl);
  }

  revalidatePath("/");
  revalidatePath("/struktur");
  revalidatePath("/admin");
  revalidatePath("/admin/pengurus");

  return { ok: true, message: `Data "${parsed.data.nama}" berhasil diperbarui.` };
}

export async function deletePengurusAction(formData: FormData): Promise<void> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  const fotoUrl = String(formData.get("foto_url") ?? "");
  if (!supabase || !id) return;

  await supabase.from("pengurus").delete().eq("id", id);
  await removeStorageFileIfOwned(supabase, "media", fotoUrl);

  revalidatePath("/");
  revalidatePath("/struktur");
  revalidatePath("/admin");
  revalidatePath("/admin/pengurus");
}

export async function syncDefaultKabinetAction(_prevState: ActionState): Promise<ActionState> {
  void _prevState;
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Koneksi Supabase belum tersedia." };
  }

  const { data: existingRows, error: fetchError } = await supabase
    .from("pengurus")
    .select("id, slug, nama");

  if (fetchError) {
    return { ok: false, message: `Gagal membaca data pengurus: ${fetchError.message}` };
  }

  const existingByName = new Map<string, string>();
  const existingBySlug = new Map<string, string>();
  for (const row of existingRows ?? []) {
    const id = String(row.id ?? "");
    const nama = String(row.nama ?? "");
    const slug = String(row.slug ?? "");
    if (id && nama) existingByName.set(normalizePengurusName(nama), id);
    if (id && slug) existingBySlug.set(slug, id);
  }

  const toInsert: Array<{
    slug: string;
    nama: string;
    jabatan: string;
    kementerian: string | null;
    is_pimpinan: boolean;
    urutan: number;
  }> = [];

  let updatedCount = 0;

  for (const member of DEFAULT_KABINET_ROSTER) {
    const matchedId =
      existingByName.get(normalizePengurusName(member.nama)) ?? existingBySlug.get(member.slug);

    if (matchedId) {
      const { error: updateError } = await supabase
        .from("pengurus")
        .update({
          nama: member.nama,
          jabatan: member.jabatan,
          kementerian: member.kementerian,
          is_pimpinan: member.is_pimpinan,
          urutan: member.urutan,
        })
        .eq("id", matchedId);

      if (updateError) {
        return {
          ok: false,
          message: `Gagal memperbarui ${member.nama}: ${updateError.message}`,
        };
      }
      updatedCount++;
    } else {
      toInsert.push({
        slug: member.slug,
        nama: member.nama,
        jabatan: member.jabatan,
        kementerian: member.kementerian,
        is_pimpinan: member.is_pimpinan,
        urutan: member.urutan,
      });
    }
  }

  if (toInsert.length > 0) {
    const { error: insertError } = await supabase.from("pengurus").insert(toInsert);
    if (insertError) {
      return { ok: false, message: `Gagal menambahkan daftar kabinet: ${insertError.message}` };
    }
  }

  revalidatePath("/");
  revalidatePath("/struktur");
  revalidatePath("/admin");
  revalidatePath("/admin/pengurus");

  return {
    ok: true,
    message: `Sinkronisasi selesai: ${toInsert.length} pengurus ditambahkan dan ${updatedCount} data diperbarui (foto yang sudah ada tetap aman).`,
  };
}
