"use client";

import Image from "next/image";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Download, Printer } from "lucide-react";
import type { SertifikatVerifiedData } from "@/lib/content-schemas";
import { formatTanggalIndonesia, slugify } from "@/lib/format";
import { CabinetLogoSlot } from "@/components/logo/CabinetLogoSlot";

interface SertifikatTemplatePreviewProps {
  sertifikat: SertifikatVerifiedData;
}

function wrapCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0] ?? "";

  for (let i = 1; i < words.length; i++) {
    const testLine = `${current} ${words[i]}`;
    if (ctx.measureText(testLine).width <= maxWidth) {
      current = testLine;
    } else {
      lines.push(current);
      current = words[i] ?? "";
    }
  }
  lines.push(current);
  return lines;
}

async function loadImageForCanvas(url: string): Promise<HTMLImageElement> {
  try {
    const response = await fetch(url);
    if (response.ok) {
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      try {
        return await new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new window.Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error("Gambar gagal dirender."));
          img.src = objectUrl;
        });
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    }
  } catch {
    // Fallback ke load langsung dengan crossOrigin anonymous
  }

  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Gambar desain gagal dimuat."));
    img.src = url;
  });
}

function formatCertificateScriptName(nama: string): string {
  const clean = nama.trim().replace(/\s+/g, " ");
  if (!clean) return nama;
  // Jika tersimpan huruf kapital semua (mis. AHLAZZIKRI AZAMUDDIN), ubah ke Title Case agar font script rapi
  if (clean === clean.toUpperCase() && clean !== clean.toLowerCase()) {
    return clean
      .toLowerCase()
      .split(" ")
      .map((word) => (word.length > 0 ? `${word[0]!.toUpperCase()}${word.slice(1)}` : ""))
      .join(" ");
  }
  return clean;
}

function getResolvedScriptFontStack(): string {
  if (typeof window === "undefined") {
    return '"Anastasia Script", cursive';
  }
  const certVar = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-cert-script")
    .trim();
  return certVar ? `"Anastasia Script", ${certVar}, cursive` : '"Anastasia Script", cursive';
}

async function generateCustomTemplatePngDataUrl(
  sertifikat: SertifikatVerifiedData
): Promise<string> {
  if (!sertifikat.template_url) {
    throw new Error("URL template tidak tersedia.");
  }

  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready;
  }

  const templateImg = await loadImageForCanvas(sertifikat.template_url);
  const naturalW = templateImg.naturalWidth || 1600;
  const naturalH = templateImg.naturalHeight || 1131;
  const scale = naturalW < 1600 ? 1600 / naturalW : 1;
  const width = Math.round(naturalW * scale);
  const height = Math.round(naturalH * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas tidak didukung pada peramban ini.");
  }

  ctx.drawImage(templateImg, 0, 0, width, height);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = sertifikat.nama_warna;

  const displayName = formatCertificateScriptName(sertifikat.nama);
  const scriptFontStack = getResolvedScriptFontStack();
  const basePx = (sertifikat.nama_ukuran / 1600) * width;
  const maxTextWidth = width * 0.82;

  try {
    await document.fonts.load(`400 ${Math.round(basePx)}px ${scriptFontStack}`, displayName);
  } catch {
    // Abaikan jika load font subset melempar error
  }

  // Kecilkan font otomatis hanya jika nama sangat panjang melewati 82% lebar desain
  let fontPx = basePx;
  ctx.font = `400 ${fontPx}px ${scriptFontStack}`;
  while (fontPx > 22 && ctx.measureText(displayName).width > maxTextWidth) {
    fontPx -= 2;
    ctx.font = `400 ${fontPx}px ${scriptFontStack}`;
  }

  ctx.fillText(displayName, width / 2, (sertifikat.nama_posisi_y / 100) * height);

  if (sertifikat.tampilkan_nomor) {
    const nomorBase = Math.min(28, Math.max(14, Math.round(sertifikat.nama_ukuran * 0.34)));
    const nomorPx = (nomorBase / 1600) * width;
    ctx.font = `600 ${nomorPx}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(
      sertifikat.nomor_sertifikat,
      width / 2,
      (sertifikat.nomor_posisi_y / 100) * height
    );
  }

  if (sertifikat.tampilkan_peran) {
    const peranBase = Math.min(32, Math.max(16, Math.round(sertifikat.nama_ukuran * 0.38)));
    const peranPx = (peranBase / 1600) * width;
    ctx.font = `600 ${peranPx}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(
      `Sebagai ${sertifikat.peran}`,
      width / 2,
      (sertifikat.peran_posisi_y / 100) * height
    );
  }

  return canvas.toDataURL("image/png");
}

async function generateDefaultCertificatePngDataUrl(
  sertifikat: SertifikatVerifiedData
): Promise<string> {
  const width = 1600;
  const height = 1131;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas tidak didukung pada peramban ini.");
  }

  // Bingkai luar navy gelap & kanvas kertas putih bersih
  ctx.fillStyle = "#081b30";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(42, 42, width - 84, height - 84);

  // Garis bingkai emas
  ctx.strokeStyle = "#ffcc00";
  ctx.lineWidth = 4;
  ctx.strokeRect(58, 58, width - 116, height - 116);

  ctx.strokeStyle = "rgba(19, 53, 90, 0.18)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(72, 72, width - 144, height - 144);

  // Muat logo resmi kabinet jika tersedia
  try {
    const logoImg = await loadImageForCanvas("/images/logo-kabinet-asli.png");
    ctx.drawImage(logoImg, width / 2 - 48, 102, 96, 96);
  } catch {
    // Abaikan jika logo gagal dimuat agar PNG tetap bisa diunduh
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#13355a";
  ctx.font = "600 20px sans-serif";
  ctx.fillText('BEMU REMA UPI "YPTK" PADANG  ·  KABINET SAMUDRA BASWARA', width / 2, 232);

  ctx.fillStyle = "#081b30";
  ctx.font = "700 58px sans-serif";
  ctx.fillText("SERTIFIKAT PENGHARGAAN", width / 2, 304);

  ctx.fillStyle = "#4b586a";
  ctx.font = "600 20px sans-serif";
  ctx.fillText(`Nomor: ${sertifikat.nomor_sertifikat}`, width / 2, 344);

  // Garis aksen emas kecil
  ctx.fillStyle = "#ffcc00";
  ctx.fillRect(width / 2 - 70, 372, 140, 4);

  ctx.fillStyle = "#4b586a";
  ctx.font = "400 24px sans-serif";
  ctx.fillText("Dengan bangga diberikan kepada:", width / 2, 434);

  ctx.fillStyle = "#081b30";
  ctx.font = "700 54px sans-serif";
  ctx.fillText(sertifikat.nama.toUpperCase(), width / 2, 508);

  let nextY = 550;
  if (sertifikat.nim) {
    ctx.fillStyle = "#4b586a";
    ctx.font = "600 22px sans-serif";
    ctx.fillText(`NIM. ${sertifikat.nim}`, width / 2, nextY);
    nextY += 46;
  }

  // Lencana peran
  const roleLabel = `Sebagai ${sertifikat.peran}`;
  ctx.font = "700 22px sans-serif";
  const roleWidth = Math.max(220, ctx.measureText(roleLabel).width + 64);
  ctx.fillStyle = "#081b30";
  ctx.fillRect(width / 2 - roleWidth / 2, nextY, roleWidth, 48);
  ctx.fillStyle = "#ffcc00";
  ctx.fillText(roleLabel, width / 2, nextY + 32);

  nextY += 96;
  ctx.fillStyle = "#0b1626";
  ctx.font = "500 26px sans-serif";
  const bodyLines = wrapCanvasText(
    ctx,
    `Atas partisipasi aktif pada kegiatan "${sertifikat.kegiatan_nama}" yang diselenggarakan oleh ${sertifikat.kegiatan_penyelenggara} pada ${formatTanggalIndonesia(sertifikat.kegiatan_tanggal)}.`,
    1140
  );
  for (const line of bodyLines.slice(0, 3)) {
    ctx.fillText(line, width / 2, nextY);
    nextY += 38;
  }

  if (sertifikat.kegiatan_tema) {
    ctx.fillStyle = "#4b586a";
    ctx.font = "italic 22px sans-serif";
    const themeLines = wrapCanvasText(ctx, `Tema: "${sertifikat.kegiatan_tema}"`, 1080);
    for (const line of themeLines.slice(0, 2)) {
      ctx.fillText(line, width / 2, nextY + 6);
      nextY += 32;
    }
  }

  // Area tanda tangan bawah
  const signY = 932;
  ctx.fillStyle = "#4b586a";
  ctx.font = "500 18px sans-serif";
  ctx.fillText(
    `Padang, ${formatTanggalIndonesia(sertifikat.kegiatan_tanggal)}`,
    width / 2,
    signY - 54
  );

  ctx.strokeStyle = "rgba(19, 53, 90, 0.35)";
  ctx.lineWidth = 1.5;

  // Kiri: Presiden Mahasiswa
  ctx.beginPath();
  ctx.moveTo(260, signY + 36);
  ctx.lineTo(580, signY + 36);
  ctx.stroke();
  ctx.fillStyle = "#081b30";
  ctx.font = "700 20px sans-serif";
  ctx.fillText("Presiden Mahasiswa", 420, signY + 68);
  ctx.fillStyle = "#4b586a";
  ctx.font = "400 16px sans-serif";
  ctx.fillText("Kabinet Samudra Baswara", 420, signY + 94);

  // Kanan: Ketua Pelaksana
  ctx.beginPath();
  ctx.moveTo(width - 580, signY + 36);
  ctx.lineTo(width - 260, signY + 36);
  ctx.stroke();
  ctx.fillStyle = "#081b30";
  ctx.font = "700 20px sans-serif";
  ctx.fillText("Ketua Pelaksana", width - 420, signY + 68);
  ctx.fillStyle = "#4b586a";
  ctx.font = "400 16px sans-serif";
  ctx.fillText(sertifikat.kegiatan_nama, width - 420, signY + 94);

  return canvas.toDataURL("image/png");
}

/**
 * Komponen pratinjau & cetak e-sertifikat.
 * Otomatis memakai desain template yang diunggah admin (jika ada) atau template bawaan BEMU.
 */
export function SertifikatTemplatePreview({ sertifikat }: SertifikatTemplatePreviewProps) {
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [pngError, setPngError] = useState<string | null>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPng = async () => {
    setDownloadingPng(true);
    setPngError(null);
    try {
      const dataUrl = sertifikat.template_url
        ? await generateCustomTemplatePngDataUrl(sertifikat)
        : await generateDefaultCertificatePngDataUrl(sertifikat);
      const link = document.createElement("a");
      const fileSlug = slugify(`${sertifikat.kegiatan_nama}-${sertifikat.nama}`) || "e-sertifikat";
      link.href = dataUrl;
      link.download = `sertifikat-${fileSlug}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      setPngError("Gagal mengekspor PNG dari gambar desain. Gunakan tombol Cetak / Simpan PDF.");
    } finally {
      setDownloadingPng(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar status layak & tombol aksi cetak/unduh (disembunyikan saat print) */}
      <div className="border-line bg-paper-2 flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex items-start gap-3">
          <span className="bg-navy-950 text-gold-400 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
            <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-navy-950 text-base font-bold">
              Terverifikasi Layak Menerima Sertifikat
            </p>
            <p className="text-ink-muted text-xs sm:text-sm">
              Atas nama <strong className="text-navy-950">{sertifikat.nama}</strong> (
              {sertifikat.peran}) · No. {sertifikat.nomor_sertifikat}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={downloadingPng}
            className="border-line bg-paper text-navy-950 hover:border-navy-800 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors disabled:opacity-60"
          >
            <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{downloadingPng ? "Menyiapkan PNG..." : "Unduh PNG"}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="bg-navy-950 text-paper hover:bg-gold-500 hover:text-navy-950 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors"
          >
            <Printer className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Cetak / Simpan PDF</span>
          </button>
        </div>
      </div>

      {pngError && (
        <div
          role="status"
          className="border-navy-950/30 bg-gold-100 text-navy-950 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium print:hidden"
        >
          <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{pngError}</span>
        </div>
      )}

      {/* Kanvas Sertifikat (area tunggal yang ikut tercetak saat window.print) */}
      {sertifikat.template_url ? (
        <div
          id="sertifikat-print-area"
          className="border-line bg-paper mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border shadow-sm print:flex print:max-w-none print:items-center print:justify-center print:rounded-none print:border-0 print:shadow-none"
        >
          <div className="relative w-full" style={{ containerType: "inline-size" }}>
            <Image
              src={sertifikat.template_url}
              alt={`Desain sertifikat ${sertifikat.kegiatan_nama}`}
              width={1600}
              height={1131}
              unoptimized
              className="block h-auto w-full"
            />

            {sertifikat.tampilkan_nomor && (
              <p
                className="font-sans pointer-events-none absolute inset-x-[8%] text-center font-semibold tracking-wide"
                style={{
                  top: `${sertifikat.nomor_posisi_y}%`,
                  transform: "translateY(-50%)",
                  color: sertifikat.nama_warna,
                  fontSize: `${(Math.min(28, Math.max(14, Math.round(sertifikat.nama_ukuran * 0.34))) / 1600) * 100}cqw`,
                  lineHeight: 1.2,
                }}
              >
                {sertifikat.nomor_sertifikat}
              </p>
            )}

            <p
              className="font-cert-script pointer-events-none absolute inset-x-[8%] text-center font-normal"
              style={{
                top: `${sertifikat.nama_posisi_y}%`,
                transform: "translateY(-50%)",
                color: sertifikat.nama_warna,
                fontSize: `${(sertifikat.nama_ukuran / 1600) * 100}cqw`,
                lineHeight: 1.15,
              }}
            >
              {formatCertificateScriptName(sertifikat.nama)}
            </p>

            {sertifikat.tampilkan_peran && (
              <p
                className="font-sans pointer-events-none absolute inset-x-[8%] text-center font-semibold"
                style={{
                  top: `${sertifikat.peran_posisi_y}%`,
                  transform: "translateY(-50%)",
                  color: sertifikat.nama_warna,
                  fontSize: `${(Math.min(32, Math.max(16, Math.round(sertifikat.nama_ukuran * 0.38))) / 1600) * 100}cqw`,
                  lineHeight: 1.2,
                }}
              >
                Sebagai {sertifikat.peran}
              </p>
            )}
          </div>
        </div>
      ) : (
        <>
          <div
            id="sertifikat-print-area"
            className="bg-navy-950 mx-auto w-full max-w-4xl rounded-2xl p-2.5 shadow-sm sm:p-4 print:max-w-none print:rounded-none print:p-4 print:shadow-none"
          >
            <div className="bg-paper border-gold-500 relative flex aspect-[1.414/1] flex-col justify-between border-2 p-5 text-center sm:p-10">
              <div
                aria-hidden="true"
                className="border-navy-950/15 pointer-events-none absolute inset-2.5 border sm:inset-3.5"
              />

              {/* Kepala Sertifikat */}
              <div className="relative z-10 flex flex-col items-center">
                <CabinetLogoSlot variant="full-color" className="h-10 w-10 sm:h-14 sm:w-14" />
                <p className="text-navy-800 mt-2 text-[9px] font-semibold tracking-[0.18em] uppercase sm:text-xs">
                  BEMU REMA UPI &ldquo;YPTK&rdquo; PADANG · KABINET SAMUDRA BASWARA
                </p>
                <h3 className="font-display text-navy-950 mt-1.5 text-xl font-bold tracking-wide uppercase sm:text-4xl">
                  Sertifikat Penghargaan
                </h3>
                <p className="text-ink-muted mt-1 text-[10px] font-medium sm:text-xs">
                  Nomor: {sertifikat.nomor_sertifikat}
                </p>
                <span
                  aria-hidden="true"
                  className="bg-gold-500 mt-2.5 h-1 w-20 sm:mt-3.5 sm:w-28"
                />
              </div>

              {/* Nama Penerima & Keterangan Kegiatan */}
              <div className="relative z-10 my-auto py-2 sm:py-4">
                <p className="text-ink-muted text-[11px] sm:text-sm">
                  Dengan bangga diberikan kepada:
                </p>
                <p className="font-display text-navy-950 mt-1 text-xl font-bold tracking-wide uppercase sm:mt-2 sm:text-4xl">
                  {sertifikat.nama}
                </p>
                {sertifikat.nim && (
                  <p className="text-ink-muted mt-0.5 text-[11px] font-semibold sm:text-sm">
                    NIM. {sertifikat.nim}
                  </p>
                )}

                <div className="mt-2 sm:mt-3">
                  <span className="bg-navy-950 text-gold-400 inline-block rounded-full px-3.5 py-1 text-[10px] font-semibold tracking-wider uppercase sm:px-5 sm:py-1.5 sm:text-xs">
                    Sebagai {sertifikat.peran}
                  </span>
                </div>

                <p className="text-ink mx-auto mt-2.5 max-w-2xl text-[11px] leading-relaxed sm:mt-4 sm:text-sm">
                  Atas partisipasi aktif dalam kegiatan{" "}
                  <strong className="text-navy-950 font-semibold">
                    {sertifikat.kegiatan_nama}
                  </strong>{" "}
                  yang diselenggarakan oleh {sertifikat.kegiatan_penyelenggara} pada tanggal{" "}
                  {formatTanggalIndonesia(sertifikat.kegiatan_tanggal)}.
                </p>
                {sertifikat.kegiatan_tema && (
                  <p className="text-ink-muted mx-auto mt-1 max-w-xl text-[10px] italic sm:text-xs">
                    Tema: &ldquo;{sertifikat.kegiatan_tema}&rdquo;
                  </p>
                )}
              </div>

              {/* Blok Tanda Tangan */}
              <div className="relative z-10 space-y-2 sm:space-y-3">
                <p className="text-ink-muted text-[10px] sm:text-xs">
                  Padang, {formatTanggalIndonesia(sertifikat.kegiatan_tanggal)}
                </p>
                <div className="grid grid-cols-2 gap-6 sm:gap-16">
                  <div className="flex flex-col items-center">
                    <div className="border-line h-6 w-32 border-b sm:h-10 sm:w-48" />
                    <p className="text-navy-950 mt-1 text-[10px] font-bold sm:text-xs">
                      Presiden Mahasiswa
                    </p>
                    <p className="text-ink-muted text-[9px] sm:text-[11px]">
                      Kabinet Samudra Baswara
                    </p>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="border-line h-6 w-32 border-b sm:h-10 sm:w-48" />
                    <p className="text-navy-950 mt-1 text-[10px] font-bold sm:text-xs">
                      Ketua Pelaksana
                    </p>
                    <p className="text-ink-muted max-w-[140px] truncate text-[9px] sm:max-w-xs sm:text-[11px]">
                      {sertifikat.kegiatan_nama}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="text-ink-muted text-center text-xs print:hidden">
            Tampilan ini menggunakan template dasar sementara. Pengurus dapat mengunggah desain
            sertifikat resmi pada menu Sertifikat Kegiatan di panel admin.
          </p>
        </>
      )}
    </div>
  );
}
