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
import { siteSettingsInputSchema, timelineItemSchema } from "@/lib/content-schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function parseTimelineLines(raw: string) {
  const rows = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const items = [];
  for (const row of rows) {
    const parts = row.split("|").map((p) => p.trim());
    const parsed = timelineItemSchema.safeParse({
      periode: parts[0] ?? "",
      judul: parts[1] ?? "",
      keterangan: parts[2] ?? "",
    });
    if (parsed.success) {
      items.push(parsed.data);
    }
  }
  return items;
}

export async function updateIdentitasAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Koneksi Supabase belum tersedia." };
  }

  const parsed = siteSettingsInputSchema.safeParse({
    visi: formData.get("visi"),
    misiRaw: formData.get("misiRaw"),
    cerita_kabinet: formData.get("cerita_kabinet"),
    manifesto: formData.get("manifesto"),
    email_resmi: formData.get("email_resmi"),
    alamat_sekretariat: formData.get("alamat_sekretariat"),
    maps_url: formData.get("maps_url"),
    jam_layanan: formData.get("jam_layanan"),
    presma_nama: formData.get("presma_nama"),
    presma_sambutan: formData.get("presma_sambutan"),
    timelineRaw: formData.get("timelineRaw"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data identitas tidak valid.",
    };
  }

  const existingFotoUrl = String(formData.get("existing_hero_foto_url") ?? "").trim() || null;
  const shouldClearFoto = formData.get("hapus_hero_foto") === "on";
  const newFotoFile = getOptionalFile(formData, "hero_foto");

  let heroFotoUrl: string | null = shouldClearFoto ? null : existingFotoUrl;

  if (newFotoFile) {
    try {
      const uploaded = await uploadStorageFile(supabase, {
        bucket: "media",
        folder: "hero",
        file: newFotoFile,
        maxBytes: 5 * 1024 * 1024,
        allowedTypes: IMAGE_MIME_TYPES,
        label: "Foto kepengurusan Hero",
      });
      heroFotoUrl = uploaded.url;
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : "Gagal mengunggah foto kepengurusan.",
      };
    }
  }

  const existingPresmaFotoUrl =
    String(formData.get("existing_presma_foto_url") ?? "").trim() || null;
  const shouldClearPresmaFoto = formData.get("hapus_presma_foto") === "on";
  const newPresmaFotoFile = getOptionalFile(formData, "presma_foto");

  let presmaFotoUrl: string | null = shouldClearPresmaFoto ? null : existingPresmaFotoUrl;

  if (newPresmaFotoFile) {
    try {
      const uploaded = await uploadStorageFile(supabase, {
        bucket: "media",
        folder: "presma",
        file: newPresmaFotoFile,
        maxBytes: 5 * 1024 * 1024,
        allowedTypes: IMAGE_MIME_TYPES,
        label: "Foto Presiden Mahasiswa",
      });
      presmaFotoUrl = uploaded.url;
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : "Gagal mengunggah foto Presiden Mahasiswa.",
      };
    }
  }

  const misi = parsed.data.misiRaw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const timeline = parseTimelineLines(parsed.data.timelineRaw);

  const { error } = await supabase.from("site_settings").upsert({
    id: 1,
    visi: parsed.data.visi,
    misi,
    cerita_kabinet: parsed.data.cerita_kabinet,
    manifesto: parsed.data.manifesto,
    email_resmi: parsed.data.email_resmi,
    alamat_sekretariat: parsed.data.alamat_sekretariat,
    maps_url: parsed.data.maps_url,
    jam_layanan: parsed.data.jam_layanan,
    hero_foto_url: heroFotoUrl,
    presma_nama: parsed.data.presma_nama,
    presma_foto_url: presmaFotoUrl,
    presma_sambutan: parsed.data.presma_sambutan,
    timeline,
  });

  if (error) {
    return { ok: false, message: `Gagal menyimpan: ${error.message}` };
  }

  if ((newFotoFile || shouldClearFoto) && existingFotoUrl && existingFotoUrl !== heroFotoUrl) {
    await removeStorageFileIfOwned(supabase, "media", existingFotoUrl);
  }

  if (
    (newPresmaFotoFile || shouldClearPresmaFoto) &&
    existingPresmaFotoUrl &&
    existingPresmaFotoUrl !== presmaFotoUrl
  ) {
    await removeStorageFileIfOwned(supabase, "media", existingPresmaFotoUrl);
  }

  revalidatePath("/");
  revalidatePath("/tentang");
  revalidatePath("/kontak");
  revalidatePath("/admin/identitas");

  return { ok: true, message: "Identitas, Visi Misi, Foto Hero, dan Kontak berhasil disimpan." };
}
