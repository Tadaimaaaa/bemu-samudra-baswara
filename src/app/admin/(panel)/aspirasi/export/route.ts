import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { aspirasiRowSchema } from "@/lib/aspirasi-schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function sanitizeCsvCell(value: string): string {
  const trimmed = value.replace(/\r?\n/g, " ");
  const safe = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET() {
  const session = await getAdminSession();
  if (session.status === "forbidden") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }
  if (session.status !== "authenticated") {
    return NextResponse.json({ error: "Autentikasi admin diperlukan." }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase belum tersedia." }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("aspirasi")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = [];
  for (const item of data ?? []) {
    const parsed = aspirasiRowSchema.safeParse(item);
    if (parsed.success) {
      rows.push(parsed.data);
    }
  }

  const header = [
    "Tanggal",
    "Kategori",
    "Status",
    "Anonim",
    "Nama Pengirim",
    "Kontak Pengirim",
    "Isi Aspirasi",
    "Catatan Tindak Lanjut",
  ]
    .map(sanitizeCsvCell)
    .join(",");

  const bodyLines = rows.map((r) =>
    [
      r.created_at,
      r.kategori,
      r.status,
      r.anonim ? "Ya" : "Tidak",
      r.anonim ? "-" : (r.nama_pengirim ?? "-"),
      r.anonim ? "-" : (r.kontak_pengirim ?? "-"),
      r.isi,
      r.catatan_admin ?? "",
    ]
      .map(sanitizeCsvCell)
      .join(",")
  );

  const csvContent = `\uFEFF${[header, ...bodyLines].join("\r\n")}`;

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="aspirasi-bemu.csv"',
      "Cache-Control": "no-store",
    },
  });
}
