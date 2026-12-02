import type { SupabaseClient } from "@supabase/supabase-js";
import { slugify } from "@/lib/format";

export type ActionState = {
  readonly ok: boolean;
  readonly message: string;
};

export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;

export const PDF_MIME_TYPES = ["application/pdf"] as const;

export const DOKUMEN_MIME_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
] as const;

const DOKUMEN_EXT_MIME: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

export async function uploadStorageFile(
  supabase: SupabaseClient,
  options: {
    bucket: "media" | "dokumen";
    folder: string;
    file: File;
    maxBytes: number;
    allowedTypes: readonly string[];
    label: string;
  }
): Promise<{ url: string; sizeKB: number }> {
  const { bucket, folder, file, maxBytes, allowedTypes, label } = options;

  if (file.size === 0) {
    throw new Error(`${label}: berkas kosong.`);
  }

  if (file.size > maxBytes) {
    const maxMB = Math.round(maxBytes / (1024 * 1024));
    throw new Error(`${label}: ukuran berkas melebihi batas ${maxMB} MB.`);
  }

  const lowerName = file.name.toLowerCase();
  const matchedExt = Object.keys(DOKUMEN_EXT_MIME).find((ext) => lowerName.endsWith(ext));
  const isDokumenExtFallback = bucket === "dokumen" && file.type === "" && Boolean(matchedExt);

  if (!allowedTypes.includes(file.type) && !isDokumenExtFallback) {
    throw new Error(`${label}: format berkas (${file.type || "tidak dikenal"}) tidak didukung.`);
  }

  const rawExt = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  const safeExt = rawExt.replace(/[^a-z0-9]/g, "") || "bin";
  const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || "berkas";
  const objectPath = `${folder}/${Date.now()}-${baseName}.${safeExt}`;

  const buffer = await file.arrayBuffer();
  const fallbackContentType =
    (matchedExt ? DOKUMEN_EXT_MIME[matchedExt] : undefined) ?? "application/pdf";
  const { error: uploadError } = await supabase.storage.from(bucket).upload(objectPath, buffer, {
    contentType:
      file.type || (bucket === "dokumen" ? fallbackContentType : "application/octet-stream"),
    upsert: false,
  });

  if (uploadError) {
    throw new Error(`Gagal mengunggah ${label}: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath);
  return {
    url: data.publicUrl,
    sizeKB: Math.max(1, Math.round(file.size / 1024)),
  };
}

export async function removeStorageFileIfOwned(
  supabase: SupabaseClient,
  bucket: "media" | "dokumen",
  publicUrl: string | null | undefined
): Promise<void> {
  if (!publicUrl) return;
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return;

  const objectPath = decodeURIComponent(publicUrl.slice(idx + marker.length));
  if (!objectPath) return;

  await supabase.storage.from(bucket).remove([objectPath]);
}

export function getOptionalFile(formData: FormData, fieldName: string): File | null {
  const entry = formData.get(fieldName);
  if (entry instanceof File && entry.size > 0) {
    return entry;
  }
  return null;
}
