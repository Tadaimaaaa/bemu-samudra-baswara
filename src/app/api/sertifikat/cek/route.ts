import { NextResponse, type NextRequest } from "next/server";
import {
  normalizeNamaSertifikat,
  sertifikatCekRequestSchema,
  type SertifikatVerifiedData,
} from "@/lib/content-schemas";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { createSupabaseServiceClient } from "@/lib/supabase/service";

interface SertifikatLookupRow {
  id: string;
  nama: string;
  nim: string | null;
  peran: string;
  nomor_sertifikat: string | null;
  layak: boolean;
  catatan_kelayakan: string | null;
  kegiatan_nama: string;
  kegiatan_tema: string | null;
  kegiatan_tanggal: string;
  kegiatan_penyelenggara: string;
  kegiatan_kode_nomor: string | null;
  template_url?: string | null;
  nama_posisi_y?: number | null;
  nama_warna?: string | null;
  nama_ukuran?: number | null;
  tampilkan_nomor?: boolean | null;
  nomor_posisi_y?: number | null;
  tampilkan_peran?: boolean | null;
  peran_posisi_y?: number | null;
}

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Format permintaan tidak valid." },
      { status: 400 }
    );
  }

  const parsed = sertifikatCekRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Periksa kembali data yang dimasukkan.",
      },
      { status: 400 }
    );
  }

  const { kegiatan_id, nama, nim } = parsed.data;
  const namaNorm = normalizeNamaSertifikat(nama);
  const nimNorm = nim ? nim.trim().toLowerCase() : null;

  let matches: SertifikatLookupRow[] = [];
  let resolvedByRpc = false;
  let lastErrorMessage: string | null = null;

  const publicClient = createSupabasePublicClient();
  if (publicClient) {
    const { data, error } = await publicClient.rpc("cek_kelayakan_sertifikat", {
      p_kegiatan_id: kegiatan_id,
      p_nama: nama,
      p_nim: nim ?? null,
    });

    if (!error) {
      matches = Array.isArray(data) ? (data as SertifikatLookupRow[]) : [];
      resolvedByRpc = true;
    } else {
      lastErrorMessage = error.message;
    }
  }

  if (!resolvedByRpc) {
    const serviceClient = createSupabaseServiceClient();
    if (!serviceClient) {
      return NextResponse.json(
        {
          ok: false,
          message: lastErrorMessage
            ? `Layanan verifikasi sertifikat belum tersedia: ${lastErrorMessage}`
            : "Koneksi database sertifikat belum dikonfigurasi.",
        },
        { status: 503 }
      );
    }

    const { data: kegiatan, error: kegiatanError } = await serviceClient
      .from("sertifikat_kegiatan")
      .select("*")
      .eq("id", kegiatan_id)
      .maybeSingle();

    if (kegiatanError) {
      return NextResponse.json(
        {
          ok: false,
          message: `Layanan verifikasi sertifikat belum tersedia: ${kegiatanError.message}`,
        },
        { status: 503 }
      );
    }

    if (!kegiatan || !kegiatan.aktif) {
      return NextResponse.json(
        {
          ok: false,
          message: "Kegiatan tidak ditemukan atau periode pencetakan sertifikat sudah ditutup.",
        },
        { status: 404 }
      );
    }

    const { data: penerimaRows, error: penerimaError } = await serviceClient
      .from("sertifikat_penerima")
      .select("id, nama, nim, peran, nomor_sertifikat, layak, catatan_kelayakan")
      .eq("kegiatan_id", kegiatan.id)
      .eq("nama_normalized", namaNorm)
      .limit(10);

    if (penerimaError) {
      return NextResponse.json(
        {
          ok: false,
          message: `Gagal memeriksa daftar kelayakan: ${penerimaError.message}`,
        },
        { status: 503 }
      );
    }

    const filteredRows = (penerimaRows ?? []).filter((row) => {
      if (!nimNorm) return true;
      return (
        String(row.nim ?? "")
          .trim()
          .toLowerCase() === nimNorm
      );
    });

    matches = filteredRows.map((row) => ({
      id: String(row.id),
      nama: String(row.nama),
      nim: row.nim ? String(row.nim) : null,
      peran: String(row.peran || "Peserta"),
      nomor_sertifikat: row.nomor_sertifikat ? String(row.nomor_sertifikat) : null,
      layak: Boolean(row.layak),
      catatan_kelayakan: row.catatan_kelayakan ? String(row.catatan_kelayakan) : null,
      kegiatan_nama: String(kegiatan.nama),
      kegiatan_tema: kegiatan.tema ? String(kegiatan.tema) : null,
      kegiatan_tanggal: String(kegiatan.tanggal),
      kegiatan_penyelenggara: String(kegiatan.penyelenggara),
      kegiatan_kode_nomor: kegiatan.kode_nomor ? String(kegiatan.kode_nomor) : null,
      template_url: kegiatan.template_url ? String(kegiatan.template_url) : null,
      nama_posisi_y: kegiatan.nama_posisi_y != null ? Number(kegiatan.nama_posisi_y) : 47,
      nama_warna: kegiatan.nama_warna ? String(kegiatan.nama_warna) : "#081b30",
      nama_ukuran: kegiatan.nama_ukuran != null ? Number(kegiatan.nama_ukuran) : 46,
      tampilkan_nomor: Boolean(kegiatan.tampilkan_nomor ?? false),
      nomor_posisi_y: kegiatan.nomor_posisi_y != null ? Number(kegiatan.nomor_posisi_y) : 33,
      tampilkan_peran: Boolean(kegiatan.tampilkan_peran ?? false),
      peran_posisi_y: kegiatan.peran_posisi_y != null ? Number(kegiatan.peran_posisi_y) : 56,
    }));
  }

  if (matches.length === 0) {
    return NextResponse.json({
      ok: true,
      status: "tidak_ditemukan",
      message:
        "Nama Anda belum terdaftar pada daftar peserta kegiatan ini. Periksa kembali ejaan nama lengkap (atau NIM jika diisi) lalu coba lagi, atau hubungi panitia.",
    });
  }

  if (matches.length > 1) {
    return NextResponse.json({
      ok: true,
      status: "butuh_nim",
      message: nimNorm
        ? "Masih ditemukan lebih dari satu data dengan nama dan NIM tersebut. Silakan hubungi panitia untuk verifikasi manual."
        : "Ditemukan lebih dari satu peserta dengan nama yang sama. Masukkan NIM Anda untuk memastikan data yang tepat.",
    });
  }

  const match = matches[0]!;

  if (!match.layak) {
    return NextResponse.json({
      ok: true,
      status: "tidak_layak",
      nama: match.nama,
      peran: match.peran,
      catatan_kelayakan: match.catatan_kelayakan,
      message:
        "Nama Anda terdaftar pada kegiatan ini, namun belum memenuhi syarat kelayakan untuk mencetak sertifikat.",
    });
  }

  const kodeNomor = match.kegiatan_kode_nomor?.trim();
  const nomorSertifikat =
    match.nomor_sertifikat?.trim() ||
    (kodeNomor
      ? `${kodeNomor}/${match.id.slice(0, 6).toUpperCase()}`
      : `BEMU-SERT/${match.id.slice(0, 8).toUpperCase()}`);

  const dbTemplateUrl = match.template_url ? String(match.template_url) : null;
  const useDefaultHirmDesign = !dbTemplateUrl && /hirm/i.test(match.kegiatan_nama);
  const savedY = match.nama_posisi_y != null ? Number(match.nama_posisi_y) : 47;
  const savedColor = match.nama_warna ? String(match.nama_warna) : "#081b30";
  const savedSize = match.nama_ukuran != null ? Number(match.nama_ukuran) : 88;

  const sertifikat: SertifikatVerifiedData = {
    id: match.id,
    nama: match.nama,
    nim: match.nim,
    peran: match.peran,
    nomor_sertifikat: nomorSertifikat,
    kegiatan_nama: match.kegiatan_nama,
    kegiatan_tema: match.kegiatan_tema,
    kegiatan_tanggal: match.kegiatan_tanggal,
    kegiatan_penyelenggara: match.kegiatan_penyelenggara,
    template_url: useDefaultHirmDesign ? "/images/sertifikat-hirm-2026.jpg" : dbTemplateUrl,
    nama_posisi_y: useDefaultHirmDesign && savedY === 47 ? 57.5 : savedY,
    nama_warna: useDefaultHirmDesign && savedColor === "#081b30" ? "#3b2b1d" : savedColor,
    nama_ukuran: useDefaultHirmDesign && (savedSize === 46 || savedSize === 88) ? 96 : savedSize,
    tampilkan_nomor: useDefaultHirmDesign ? false : Boolean(match.tampilkan_nomor ?? false),
    nomor_posisi_y: Number(match.nomor_posisi_y ?? 33),
    tampilkan_peran: useDefaultHirmDesign ? false : Boolean(match.tampilkan_peran ?? false),
    peran_posisi_y: Number(match.peran_posisi_y ?? 56),
  };

  return NextResponse.json({
    ok: true,
    status: "layak",
    message: "Selamat! Anda dinyatakan layak menerima sertifikat kegiatan ini.",
    sertifikat,
  });
}
