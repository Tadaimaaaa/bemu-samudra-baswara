"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ImagePlus } from "lucide-react";

const COLOR_PRESETS = [
  { label: "Cokelat", hex: "#3b2b1d" },
  { label: "Navy", hex: "#081b30" },
  { label: "Putih", hex: "#ffffff" },
  { label: "Emas", hex: "#d9ad00" },
  { label: "Gelap", hex: "#111827" },
] as const;

interface SertifikatTemplateUploaderProps {
  idPrefix: string;
  initialTemplateUrl?: string | null;
  initialNamaPosisiY?: number;
  initialNamaWarna?: string;
  initialNamaUkuran?: number;
  initialTampilkanNomor?: boolean;
  initialNomorPosisiY?: number;
  initialTampilkanPeran?: boolean;
  initialPeranPosisiY?: number;
}

export function SertifikatTemplateUploader({
  idPrefix,
  initialTemplateUrl = null,
  initialNamaPosisiY = 47,
  initialNamaWarna = "#081b30",
  initialNamaUkuran = 88,
  initialTampilkanNomor = false,
  initialNomorPosisiY = 33,
  initialTampilkanPeran = false,
  initialPeranPosisiY = 56,
}: SertifikatTemplateUploaderProps) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [hapusTemplate, setHapusTemplate] = useState(false);
  const [namaPosisiY, setNamaPosisiY] = useState<number>(initialNamaPosisiY);
  const [namaUkuran, setNamaUkuran] = useState<number>(initialNamaUkuran);
  const [namaWarna, setNamaWarna] = useState<string>(initialNamaWarna);
  const [tampilkanNomor, setTampilkanNomor] = useState<boolean>(initialTampilkanNomor);
  const [nomorPosisiY, setNomorPosisiY] = useState<number>(initialNomorPosisiY);
  const [tampilkanPeran, setTampilkanPeran] = useState<boolean>(initialTampilkanPeran);
  const [peranPosisiY, setPeranPosisiY] = useState<number>(initialPeranPosisiY);

  const blobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    blobUrlRef.current = blobUrl;
  }, [blobUrl]);

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
      }
    };
  }, []);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }

    if (!file) {
      setBlobUrl(null);
      return;
    }

    const nextUrl = URL.createObjectURL(file);
    blobUrlRef.current = nextUrl;
    setBlobUrl(nextUrl);
    setHapusTemplate(false);
  };

  const activePreviewUrl = blobUrl ?? (hapusTemplate ? null : initialTemplateUrl);

  return (
    <div className="border-line bg-paper-2/60 space-y-4 rounded-xl border p-4 sm:col-span-2">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <label
            htmlFor={`${idPrefix}-template`}
            className="text-label text-navy-950 flex items-center gap-1.5 font-semibold"
          >
            <ImagePlus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Desain Template Sertifikat (Opsional · Maks 10 MB)</span>
          </label>
          <p className="text-ink-muted mt-0.5 text-xs">
            Unggah gambar PNG/JPG A4 Landscape dengan area nama dikosongkan. Jika dikosongkan,
            sistem memakai desain bawaan BEMU.
          </p>
        </div>

        {initialTemplateUrl && !blobUrl && (
          <label className="text-navy-950 inline-flex shrink-0 cursor-pointer items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              name="hapus_template"
              checked={hapusTemplate}
              onChange={(e) => setHapusTemplate(e.target.checked)}
              className="accent-navy-950 h-4 w-4"
            />
            <span>Hapus template &amp; pakai desain bawaan</span>
          </label>
        )}
      </div>

      <input
        id={`${idPrefix}-template`}
        name="template"
        type="file"
        accept="image/png,image/jpeg,image/webp,image/avif"
        onChange={handleFileChange}
        className="border-line bg-paper text-ink block min-h-[44px] w-full border p-2 text-xs"
      />

      {activePreviewUrl ? (
        <div className="border-line bg-paper space-y-5 rounded-xl border p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor={`${idPrefix}-nama-y`}
                className="text-label text-ink-muted flex items-center justify-between"
              >
                <span>Posisi Nama dari Atas</span>
                <span className="text-navy-950 font-semibold">{namaPosisiY}%</span>
              </label>
              <input
                id={`${idPrefix}-nama-y`}
                name="nama_posisi_y"
                type="range"
                min={10}
                max={90}
                step={0.5}
                value={namaPosisiY}
                onChange={(e) => setNamaPosisiY(Number(e.target.value))}
                className="accent-navy-950 mt-2 w-full cursor-pointer"
              />
            </div>

            <div>
              <label
                htmlFor={`${idPrefix}-nama-size`}
                className="text-label text-ink-muted flex items-center justify-between"
              >
                <span>Ukuran Teks Nama</span>
                <span className="text-navy-950 font-semibold">{namaUkuran} px</span>
              </label>
              <input
                id={`${idPrefix}-nama-size`}
                name="nama_ukuran"
                type="range"
                min={20}
                max={140}
                step={1}
                value={namaUkuran}
                onChange={(e) => setNamaUkuran(Number(e.target.value))}
                className="accent-navy-950 mt-2 w-full cursor-pointer"
              />
            </div>

            <div>
              <label
                htmlFor={`${idPrefix}-nama-color`}
                className="text-label text-ink-muted flex items-center justify-between"
              >
                <span>Warna Teks</span>
                <span className="text-navy-950 font-mono text-[11px] font-semibold uppercase">
                  {namaWarna}
                </span>
              </label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  id={`${idPrefix}-nama-color`}
                  name="nama_warna"
                  type="color"
                  value={namaWarna}
                  onChange={(e) => setNamaWarna(e.target.value)}
                  className="border-line bg-paper h-9 w-11 shrink-0 cursor-pointer rounded-md border p-0.5"
                />
                <div className="flex flex-wrap gap-1.5">
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.hex}
                      type="button"
                      onClick={() => setNamaWarna(preset.hex)}
                      className={`border-line cursor-pointer rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
                        namaWarna.toLowerCase() === preset.hex
                          ? "border-navy-950 bg-navy-950 text-paper"
                          : "bg-paper-2 text-ink hover:border-navy-800"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Teks tambahan opsional: Nomor Sertifikat & Peran */}
          <div className="border-line grid grid-cols-1 gap-4 border-t pt-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-ink inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  name="tampilkan_nomor"
                  checked={tampilkanNomor}
                  onChange={(e) => setTampilkanNomor(e.target.checked)}
                  className="accent-navy-950 h-4 w-4"
                />
                <span>Tampilkan Nomor Sertifikat otomatis di atas desain</span>
              </label>
              {tampilkanNomor ? (
                <div className="pl-6">
                  <div className="text-ink-muted flex justify-between text-[11px]">
                    <span>Posisi Nomor dari Atas</span>
                    <span className="text-navy-950 font-semibold">{nomorPosisiY}%</span>
                  </div>
                  <input
                    name="nomor_posisi_y"
                    type="range"
                    min={10}
                    max={90}
                    step={0.5}
                    value={nomorPosisiY}
                    onChange={(e) => setNomorPosisiY(Number(e.target.value))}
                    className="accent-navy-950 mt-1 w-full cursor-pointer"
                  />
                </div>
              ) : (
                <input type="hidden" name="nomor_posisi_y" value={nomorPosisiY} />
              )}
            </div>

            <div className="space-y-2">
              <label className="text-ink inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  name="tampilkan_peran"
                  checked={tampilkanPeran}
                  onChange={(e) => setTampilkanPeran(e.target.checked)}
                  className="accent-navy-950 h-4 w-4"
                />
                <span>Tampilkan Peran (cth: Sebagai Peserta) di atas desain</span>
              </label>
              {tampilkanPeran ? (
                <div className="pl-6">
                  <div className="text-ink-muted flex justify-between text-[11px]">
                    <span>Posisi Peran dari Atas</span>
                    <span className="text-navy-950 font-semibold">{peranPosisiY}%</span>
                  </div>
                  <input
                    name="peran_posisi_y"
                    type="range"
                    min={10}
                    max={90}
                    step={0.5}
                    value={peranPosisiY}
                    onChange={(e) => setPeranPosisiY(Number(e.target.value))}
                    className="accent-navy-950 mt-1 w-full cursor-pointer"
                  />
                </div>
              ) : (
                <input type="hidden" name="peran_posisi_y" value={peranPosisiY} />
              )}
            </div>
          </div>

          {/* Live Preview Penempatan Teks */}
          <div className="space-y-2">
            <p className="text-label text-navy-800 font-semibold">
              Pratinjau Penempatan Nama Mahasiswa
            </p>
            <div
              className="border-line relative mx-auto w-full max-w-2xl overflow-hidden rounded-xl border"
              style={{ containerType: "inline-size" }}
            >
              <Image
                src={activePreviewUrl}
                alt="Pratinjau desain template sertifikat"
                width={1600}
                height={1131}
                unoptimized
                className="block h-auto w-full"
              />

              {tampilkanNomor && (
                <p
                  className="font-sans pointer-events-none absolute inset-x-[8%] text-center font-semibold tracking-wide"
                  style={{
                    top: `${nomorPosisiY}%`,
                    transform: "translateY(-50%)",
                    color: namaWarna,
                    fontSize: `${(Math.min(28, Math.max(14, Math.round(namaUkuran * 0.34))) / 1600) * 100}cqw`,
                    lineHeight: 1.2,
                  }}
                >
                  012/SERTIFIKAT/BEMU/0001
                </p>
              )}

              <p
                className="font-cert-script pointer-events-none absolute inset-x-[8%] text-center font-normal"
                style={{
                  top: `${namaPosisiY}%`,
                  transform: "translateY(-50%)",
                  color: namaWarna,
                  fontSize: `${(namaUkuran / 1600) * 100}cqw`,
                  lineHeight: 1.15,
                }}
              >
                Ahlazzikri Azamuddin
              </p>

              {tampilkanPeran && (
                <p
                  className="font-sans pointer-events-none absolute inset-x-[8%] text-center font-semibold"
                  style={{
                    top: `${peranPosisiY}%`,
                    transform: "translateY(-50%)",
                    color: namaWarna,
                    fontSize: `${(Math.min(32, Math.max(16, Math.round(namaUkuran * 0.38))) / 1600) * 100}cqw`,
                    lineHeight: 1.2,
                  }}
                >
                  Sebagai Peserta
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          <input type="hidden" name="nama_posisi_y" value={namaPosisiY} />
          <input type="hidden" name="nama_ukuran" value={namaUkuran} />
          <input type="hidden" name="nama_warna" value={namaWarna} />
          <input type="hidden" name="nomor_posisi_y" value={nomorPosisiY} />
          <input type="hidden" name="peran_posisi_y" value={peranPosisiY} />
        </>
      )}
    </div>
  );
}
