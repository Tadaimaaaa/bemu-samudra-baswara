"use server";

import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/admin-auth";
import type { ActionState } from "@/lib/admin-upload";
import { aspirasiUpdateSchema } from "@/lib/aspirasi-schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function updateAspirasiAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Koneksi Supabase belum tersedia." };
  }

  const parsed = aspirasiUpdateSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
    catatan_admin: formData.get("catatan_admin"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tindak lanjut tidak valid.",
    };
  }

  const { error } = await supabase
    .from("aspirasi")
    .update({
      status: parsed.data.status,
      catatan_admin: parsed.data.catatan_admin || null,
    })
    .eq("id", parsed.data.id);

  if (error) {
    return { ok: false, message: `Gagal memperbarui status: ${error.message}` };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/aspirasi");

  return { ok: true, message: "Status dan catatan tindak lanjut berhasil disimpan." };
}

export async function deleteAspirasiAction(formData: FormData): Promise<void> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  if (!supabase || !id) return;

  await supabase.from("aspirasi").delete().eq("id", id);

  revalidatePath("/admin");
  revalidatePath("/admin/aspirasi");
}
