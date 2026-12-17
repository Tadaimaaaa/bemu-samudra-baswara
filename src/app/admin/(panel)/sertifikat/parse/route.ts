import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { parseRecipientImportFile } from "@/lib/sertifikat-import-parser";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (session.status === "forbidden") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }
  if (session.status !== "authenticated") {
    return NextResponse.json({ error: "Autentikasi admin diperlukan." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Gagal membaca berkas yang diunggah." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Pilih file Excel (.xlsx, .xls, .csv) atau PDF terlebih dahulu." },
      { status: 400 }
    );
  }

  try {
    const result = await parseRecipientImportFile(file);
    if (result.names.length === 0) {
      return NextResponse.json(
        {
          error:
            "Tidak ada nama peserta yang terbaca dari file ini. Jika PDF berupa hasil scan gambar, silakan gunakan file Excel (.xlsx) atau PDF berbasis teks.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json(
      {
        names: result.names,
        count: result.names.length,
        sourceType: result.sourceType,
        detectedLabel: result.detectedLabel,
        fileName: file.name,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal membaca berkas.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
