import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AdminProfile {
  readonly userId: string;
  readonly email: string;
  readonly nama: string;
  readonly peran: string;
}

export type AdminSessionResult =
  | { readonly status: "unconfigured" }
  | { readonly status: "unauthenticated" }
  | { readonly status: "forbidden"; readonly email: string }
  | { readonly status: "authenticated"; readonly admin: AdminProfile };

export async function getAdminSession(): Promise<AdminSessionResult> {
  if (!isSupabaseConfigured()) {
    return { status: "unconfigured" };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { status: "unconfigured" };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { status: "unauthenticated" };
  }

  const { data: adminRow, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id, email, nama, peran")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !adminRow) {
    return { status: "forbidden", email: user.email ?? "Pengguna" };
  }

  return {
    status: "authenticated",
    admin: {
      userId: String(adminRow.user_id),
      email: String(adminRow.email),
      nama: String(adminRow.nama),
      peran: String(adminRow.peran),
    },
  };
}

export async function requireAdminUser(): Promise<AdminProfile> {
  const session = await getAdminSession();
  if (session.status === "unauthenticated") {
    redirect("/admin/login");
  }
  if (session.status !== "authenticated") {
    throw new Error("Akses ditolak: akun ini tidak terdaftar sebagai admin pengurus.");
  }
  return session.admin;
}
