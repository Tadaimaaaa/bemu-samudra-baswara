import { z } from "zod";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  dokumenSchema,
  galeriAlbumSchema,
  kabarSchema,
  kementerianLogoSchema,
  pengurusSchema,
  programSchema,
  sertifikatKegiatanSchema,
  siteSettingsSchema,
  type Dokumen,
  type GaleriAlbum,
  type Kabar,
  type KementerianLogo,
  type Pengurus,
  type Program,
  type SertifikatKegiatan,
  type SiteSettings,
} from "@/lib/content-schemas";

export interface ContentResult<T> {
  readonly configured: boolean;
  readonly data: T;
  readonly error: string | null;
}

function parseArray<T>(schema: z.ZodType<T>, rows: unknown[]): T[] {
  const parsed: T[] = [];
  for (const row of rows) {
    const result = schema.safeParse(row);
    if (result.success) {
      parsed.push(result.data);
    }
  }
  return parsed;
}

export async function getSiteSettings(): Promise<ContentResult<SiteSettings | null>> {
  if (!isSupabaseConfigured()) {
    return { configured: false, data: null, error: null };
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return { configured: false, data: null, error: null };
  }

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    return { configured: true, data: null, error: error.message };
  }

  if (!data) {
    return { configured: true, data: null, error: null };
  }

  const parsed = siteSettingsSchema.safeParse(data);
  return {
    configured: true,
    data: parsed.success ? parsed.data : null,
    error: parsed.success ? null : "Format data site_settings tidak valid.",
  };
}

export async function getPengurusList(): Promise<ContentResult<Pengurus[]>> {
  if (!isSupabaseConfigured()) {
    return { configured: false, data: [], error: null };
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return { configured: false, data: [], error: null };
  }

  const { data, error } = await supabase
    .from("pengurus")
    .select("*")
    .order("is_pimpinan", { ascending: false })
    .order("urutan", { ascending: true })
    .order("nama", { ascending: true });

  if (error) {
    return { configured: true, data: [], error: error.message };
  }

  return {
    configured: true,
    data: parseArray(pengurusSchema, data ?? []),
    error: null,
  };
}

export async function getProgramList(): Promise<ContentResult<Program[]>> {
  if (!isSupabaseConfigured()) {
    return { configured: false, data: [], error: null };
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return { configured: false, data: [], error: null };
  }

  const { data, error } = await supabase
    .from("program")
    .select("*")
    .order("unggulan", { ascending: false })
    .order("tanggal_mulai", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) {
    return { configured: true, data: [], error: error.message };
  }

  return {
    configured: true,
    data: parseArray(programSchema, data ?? []),
    error: null,
  };
}

export async function getProgramBySlug(slug: string): Promise<ContentResult<Program | null>> {
  if (!isSupabaseConfigured()) {
    return { configured: false, data: null, error: null };
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return { configured: false, data: null, error: null };
  }

  const { data, error } = await supabase.from("program").select("*").eq("slug", slug).maybeSingle();

  if (error) {
    return { configured: true, data: null, error: error.message };
  }

  if (!data) {
    return { configured: true, data: null, error: null };
  }

  const parsed = programSchema.safeParse(data);
  return {
    configured: true,
    data: parsed.success ? parsed.data : null,
    error: null,
  };
}

export async function getKabarList(includeDrafts = false): Promise<ContentResult<Kabar[]>> {
  if (!isSupabaseConfigured()) {
    return { configured: false, data: [], error: null };
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return { configured: false, data: [], error: null };
  }

  let query = supabase
    .from("kabar")
    .select("*")
    .order("tanggal", { ascending: false })
    .order("created_at", { ascending: false });

  if (!includeDrafts) {
    query = query.eq("published", true);
  }

  const { data, error } = await query;

  if (error) {
    return { configured: true, data: [], error: error.message };
  }

  return {
    configured: true,
    data: parseArray(kabarSchema, data ?? []),
    error: null,
  };
}

export async function getKabarBySlug(slug: string): Promise<ContentResult<Kabar | null>> {
  if (!isSupabaseConfigured()) {
    return { configured: false, data: null, error: null };
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return { configured: false, data: null, error: null };
  }

  const { data, error } = await supabase
    .from("kabar")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (error) {
    return { configured: true, data: null, error: error.message };
  }

  if (!data) {
    return { configured: true, data: null, error: null };
  }

  const parsed = kabarSchema.safeParse(data);
  return {
    configured: true,
    data: parsed.success ? parsed.data : null,
    error: null,
  };
}

export async function getGaleriAlbums(): Promise<ContentResult<GaleriAlbum[]>> {
  if (!isSupabaseConfigured()) {
    return { configured: false, data: [], error: null };
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return { configured: false, data: [], error: null };
  }

  const { data, error } = await supabase
    .from("galeri_album")
    .select("*, galeri_foto(*)")
    .order("urutan", { ascending: true })
    .order("tanggal", { ascending: false, nullsFirst: false });

  if (error) {
    return { configured: true, data: [], error: error.message };
  }

  const albums = parseArray(galeriAlbumSchema, data ?? []).map((album) => ({
    ...album,
    galeri_foto: [...album.galeri_foto].sort((a, b) => a.urutan - b.urutan),
  }));

  return {
    configured: true,
    data: albums,
    error: null,
  };
}

export async function getDokumenList(): Promise<ContentResult<Dokumen[]>> {
  if (!isSupabaseConfigured()) {
    return { configured: false, data: [], error: null };
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return { configured: false, data: [], error: null };
  }

  const { data, error } = await supabase
    .from("dokumen")
    .select("*")
    .order("tanggal", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    return { configured: true, data: [], error: error.message };
  }

  return {
    configured: true,
    data: parseArray(dokumenSchema, data ?? []),
    error: null,
  };
}

export async function getKementerianLogoList(): Promise<ContentResult<KementerianLogo[]>> {
  if (!isSupabaseConfigured()) {
    return { configured: false, data: [], error: null };
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return { configured: false, data: [], error: null };
  }

  const { data, error } = await supabase
    .from("kementerian_logos")
    .select("*")
    .order("urutan", { ascending: true })
    .order("nama", { ascending: true });

  if (error) {
    return { configured: true, data: [], error: error.message };
  }

  return {
    configured: true,
    data: parseArray(kementerianLogoSchema, data ?? []),
    error: null,
  };
}

export async function getSertifikatKegiatanList(
  includeInactive = false
): Promise<ContentResult<SertifikatKegiatan[]>> {
  if (!isSupabaseConfigured()) {
    return { configured: false, data: [], error: null };
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return { configured: false, data: [], error: null };
  }

  let query = supabase
    .from("sertifikat_kegiatan")
    .select("*")
    .order("tanggal", { ascending: false })
    .order("created_at", { ascending: false });

  if (!includeInactive) {
    query = query.eq("aktif", true);
  }

  const { data, error } = await query;

  if (error) {
    return { configured: true, data: [], error: error.message };
  }

  return {
    configured: true,
    data: parseArray(sertifikatKegiatanSchema, data ?? []),
    error: null,
  };
}
