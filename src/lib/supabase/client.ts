"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/supabase/config";

export function createSupabaseBrowserClient() {
  const env = getSupabaseEnv();
  if (!env) {
    throw new Error("Variabel lingkungan Supabase belum dikonfigurasi.");
  }
  return createBrowserClient(env.url, env.key);
}
