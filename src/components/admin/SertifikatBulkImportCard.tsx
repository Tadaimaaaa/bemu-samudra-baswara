"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { AlertCircle, CheckCircle2, FileSpreadsheet, Loader2, Upload, X } from "lucide-react";
import type { ActionState } from "@/lib/admin-upload";
import { ActionForm } from "@/components/admin/ActionForm";

interface SertifikatBulkImportCardProps {
  kegiatanId: string;
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
}

interface ParseSuccessMeta {
  readonly fileName: string;
  readonly count: number;
  readonly detectedLabel: string;
}

export function SertifikatBulkImportCard({ kegiatanId, action }: SertifikatBulkImportCardProps) {
  const [bulkLines, setBulkLines] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parseMeta, setParseMeta] = useState<ParseSuccessMeta | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const parsedLines = bulkLines
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const nameCount = parsedLines.length;

  const processFile = async (file: File) => {
    setIsParsing(true);
    setParseError(null);
    setParseMeta(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/admin/sertifikat/parse", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as {
        names?: string[];
        count?: number;
        detectedLabel?: string;
        fileName?: string;
        error?: string;
      };

      if (!response.ok || !Array.isArray(payload.names)) {
        setParseError(payload.error ?? "Gagal membaca daftar nama dari file.");
        return;
      }

      setBulkLines(payload.names.join("\n"));
      setParseMeta({
        fileName: payload.fileName ?? file.name,
        count: payload.count ?? payload.names.length,
        detectedLabel: payload.detectedLabel ?? "",
      });
    } catch {
      setParseError("Koneksi terputus saat membaca file. Coba unggah ulang.");
    } finally {
      setIsParsing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleClear = () => {
    setBulkLines("");
    setParseError(null);
    setParseMeta(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="border-line bg-paper rounded-2xl border p-5 sm:p-6">
      <h3 className="font-display text-navy-950 mb-1.5 text-lg font-bold">
        Impor Daftar Nama dari Excel / PDF
      </h3>
      <p className="text-ink-muted mb-4 text-xs leading-relaxed">
        Unggah file daftar hadir atau daftar penerima (.xlsx, .xls, .csv, atau .pdf). Sistem
        otomatis mengekstrak nama mahasiswa dengan status default <strong>Layak</strong> sebagai{" "}
        <strong>Peserta</strong>.
      </p>

      <div className="mb-4 space-y-3">
        <label
          htmlFor="peserta-import-file"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition-colors ${
            isDragging
              ? "border-navy-950 bg-navy-100/70"
              : "border-line bg-paper-2/60 hover:border-navy-800 hover:bg-paper-2"
          }`}
        >
          <input
            ref={fileInputRef}
            id="peserta-import-file"
            type="file"
            accept=".xlsx,.xls,.csv,.pdf,application/pdf,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
            onChange={handleFileChange}
            disabled={isParsing}
            className="sr-only"
          />

          {isParsing ? (
            <>
              <Loader2
                className="text-navy-950 mb-2 h-6 w-6 animate-spin"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="text-navy-950 text-xs font-semibold">
                Membaca daftar nama dari file...
              </span>
            </>
          ) : (
            <>
              <span className="bg-navy-950 text-gold-400 mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl">
                <FileSpreadsheet className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="text-navy-950 inline-flex items-center gap-1.5 text-xs font-semibold">
                <Upload className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                <span>Pilih atau Seret File Excel / PDF</span>
              </span>
              <span className="text-ink-muted mt-1 text-[11px]">
                Mendukung .xlsx, .xls, .csv, dan .pdf berbasis teks (maks. 10 MB)
              </span>
            </>
          )}
        </label>

        {parseMeta && (
          <div className="border-navy-800/30 bg-navy-100/70 text-navy-950 flex items-start justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="text-navy-800 mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
              <span>
                Berhasil membaca <strong>{parseMeta.count} nama</strong> dari{" "}
                <strong>{parseMeta.fileName}</strong>
                {parseMeta.detectedLabel ? ` (${parseMeta.detectedLabel})` : ""}.
              </span>
            </div>
            <button
              type="button"
              onClick={handleClear}
              className="text-navy-950 hover:text-navy-800 inline-flex shrink-0 cursor-pointer items-center gap-1 font-semibold underline"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              <span>Bersihkan</span>
            </button>
          </div>
        )}

        {parseError && (
          <div
            role="status"
            className="border-navy-950/30 bg-gold-100 text-navy-950 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{parseError}</span>
          </div>
        )}
      </div>

      <ActionForm
        action={action}
        submitLabel={nameCount > 0 ? `Impor ${nameCount} Peserta` : "Impor Daftar Peserta"}
        pendingLabel="Mengimpor..."
      >
        <input type="hidden" name="kegiatan_id" value={kegiatanId} />
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="peserta-bulk" className="text-label text-ink-muted block">
              Pratinjau Daftar Nama (Per Baris)
            </label>
            {nameCount > 0 && (
              <span className="bg-navy-950 text-gold-400 rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                {nameCount} nama
              </span>
            )}
          </div>
          <textarea
            id="peserta-bulk"
            name="bulk_lines"
            rows={8}
            required
            value={bulkLines}
            onChange={(e) => setBulkLines(e.target.value)}
            placeholder={
              "Nama dari file Excel/PDF akan muncul di sini untuk dicek sebelum disimpan...\n(Atau ketik manual: 1 baris = 1 nama)"
            }
            className="border-line bg-paper text-ink mt-1.5 w-full border p-3 text-xs leading-relaxed"
          />
        </div>
      </ActionForm>
    </div>
  );
}
