"use server";

import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/admin-auth";
import type { ActionState } from "@/lib/admin-upload";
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
    timelineRaw: formData.get("timelineRaw"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data identitas tidak valid.",
    };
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
    timeline,
  });

  if (error) {
    return { ok: false, message: `Gagal menyimpan: ${error.message}` };
  }

  revalidatePath("/");
  revalidatePath("/tentang");
  revalidatePath("/kontak");
  revalidatePath("/admin/identitas");

  return { ok: true, message: "Identitas, Visi Misi, dan Kontak berhasil disimpan." };
}
