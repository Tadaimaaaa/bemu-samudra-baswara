"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import {
  ASPIRASI_KATEGORI,
  aspirasiFormSchema,
  type AspirasiKategori,
} from "@/lib/aspirasi-schema";
import { TurnstileWidget } from "@/components/sections/TurnstileWidget";

interface AspirasiFormProps {
  turnstileSiteKey: string;
}

type FieldErrors = Partial<Record<string, string>>;

export function AspirasiForm({ turnstileSiteKey }: AspirasiFormProps) {
  const [kategori, setKategori] = useState<AspirasiKategori>(ASPIRASI_KATEGORI[0]);
  const [isi, setIsi] = useState("");
  const [anonim, setAnonim] = useState(true);
  const [namaPengirim, setNamaPengirim] = useState("");
  const [kontakPengirim, setKontakPengirim] = useState("");
  const [website, setWebsite] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [resetKey, setResetKey] = useState(0);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    setServerError("");

    const clientCheck = aspirasiFormSchema.safeParse({
      kategori,
      isi,
      anonim,
      nama_pengirim: anonim ? "" : namaPengirim,
      kontak_pengirim: anonim ? "" : kontakPengirim,
      website,
      turnstileToken,
    });

    if (!clientCheck.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of clientCheck.error.issues) {
        const key = String(issue.path[0] ?? "umum");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    if (turnstileSiteKey && !turnstileToken) {
      setFieldErrors({
        turnstileToken: "Selesaikan verifikasi keamanan Turnstile sebelum mengirim.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/aspirasi", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(clientCheck.data),
      });

      const result = (await response.json()) as {
        ok?: boolean;
        message?: string;
        fieldErrors?: FieldErrors;
      };

      if (!response.ok || !result.ok) {
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        setServerError(result.message || "Gagal mengirim aspirasi. Silakan coba lagi.");
        setTurnstileToken("");
        setResetKey((k) => k + 1);
        return;
      }

      setSuccessMessage(
        result.message ||
          "Aspirasi Anda berhasil dikirim dan diteruskan ke Kementerian Dalam Negeri."
      );
      setIsi("");
      setNamaPengirim("");
      setKontakPengirim("");
      setTurnstileToken("");
      setResetKey((k) => k + 1);
    } catch {
      setServerError("Gagal terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.");
      setTurnstileToken("");
      setResetKey((k) => k + 1);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successMessage) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="bg-navy-950 text-paper border-line-dark space-y-5 border p-6 sm:p-8"
      >
        <div className="flex items-center gap-3">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="text-gold-500 h-6 w-6 shrink-0"
            fill="currentColor"
          >
            <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2Z" />
          </svg>
          <p className="text-gold-400 font-mono text-xs tracking-[0.12em] uppercase">
            Aspirasi Terkirim
          </p>
        </div>

        <div className="flex items-start gap-3">
          <CheckCircle2
            className="text-gold-400 mt-0.5 h-5 w-5 shrink-0"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <div className="space-y-2">
            <h2 className="text-h3 text-paper font-bold">Terima kasih atas aspirasi Anda</h2>
            <p className="text-body measure text-navy-100">{successMessage}</p>
          </div>
        </div>

        <div className="border-line-dark border-t pt-4">
          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            className="bg-gold-500 text-navy-950 hover:bg-gold-400 inline-flex min-h-[44px] items-center justify-center rounded-sm px-5 py-2.5 text-sm font-semibold transition-colors"
          >
            Kirim Aspirasi Lain
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Honeypot anti-bot tersembunyi */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="aspirasi-website">Situs web</label>
        <input
          id="aspirasi-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {/* Kategori */}
      <div>
        <label htmlFor="aspirasi-kategori" className="text-label text-ink-muted block">
          Kategori Aspirasi *
        </label>
        <select
          id="aspirasi-kategori"
          name="kategori"
          value={kategori}
          onChange={(e) => setKategori(e.target.value as AspirasiKategori)}
          aria-invalid={Boolean(fieldErrors.kategori)}
          aria-describedby={fieldErrors.kategori ? "error-kategori" : undefined}
          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
        >
          {ASPIRASI_KATEGORI.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        {fieldErrors.kategori && (
          <p
            id="error-kategori"
            className="text-navy-950 mt-1.5 flex items-center gap-1.5 text-xs font-semibold"
          >
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>{fieldErrors.kategori}</span>
          </p>
        )}
      </div>

      {/* Isi Aspirasi */}
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor="aspirasi-isi" className="text-label text-ink-muted block">
            Isi Aspirasi *
          </label>
          <span className="text-ink-muted font-mono text-[11px]">{isi.trim().length} / 3000</span>
        </div>
        <textarea
          id="aspirasi-isi"
          name="isi"
          rows={6}
          required
          maxLength={3000}
          value={isi}
          onChange={(e) => setIsi(e.target.value)}
          aria-invalid={Boolean(fieldErrors.isi)}
          aria-describedby={fieldErrors.isi ? "error-isi" : "hint-isi"}
          className="border-line bg-paper text-ink mt-1.5 w-full rounded-sm border p-3 text-sm leading-relaxed"
        />
        <p id="hint-isi" className="text-ink-muted mt-1 text-xs">
          Jelaskan duduk perkara, lokasi/unit terkait, atau usulan perbaikan Anda (minimal 15
          karakter).
        </p>
        {fieldErrors.isi && (
          <p
            id="error-isi"
            className="text-navy-950 mt-1.5 flex items-center gap-1.5 text-xs font-semibold"
          >
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>{fieldErrors.isi}</span>
          </p>
        )}
      </div>

      {/* Opsi Anonim */}
      <div className="border-line bg-paper-2 space-y-4 border p-4 sm:p-5">
        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-3 text-sm font-medium">
          <input
            type="checkbox"
            name="anonim"
            checked={anonim}
            onChange={(e) => setAnonim(e.target.checked)}
            className="border-line h-4 w-4 accent-navy-800"
          />
          <span>Kirim sebagai anonim (identitas tidak disimpan)</span>
        </label>

        {!anonim && (
          <div className="border-line grid grid-cols-1 gap-4 border-t pt-4 sm:grid-cols-2">
            <div>
              <label htmlFor="aspirasi-nama" className="text-label text-ink-muted block">
                Nama (opsional)
              </label>
              <input
                id="aspirasi-nama"
                name="nama_pengirim"
                type="text"
                maxLength={120}
                value={namaPengirim}
                onChange={(e) => setNamaPengirim(e.target.value)}
                aria-invalid={Boolean(fieldErrors.nama_pengirim)}
                aria-describedby={fieldErrors.nama_pengirim ? "error-nama" : undefined}
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
              />
              {fieldErrors.nama_pengirim && (
                <p id="error-nama" className="text-navy-950 mt-1 text-xs font-semibold">
                  {fieldErrors.nama_pengirim}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="aspirasi-kontak" className="text-label text-ink-muted block">
                Kontak Email / WhatsApp (opsional)
              </label>
              <input
                id="aspirasi-kontak"
                name="kontak_pengirim"
                type="text"
                maxLength={120}
                value={kontakPengirim}
                onChange={(e) => setKontakPengirim(e.target.value)}
                aria-invalid={Boolean(fieldErrors.kontak_pengirim)}
                aria-describedby={fieldErrors.kontak_pengirim ? "error-kontak" : undefined}
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
              />
              {fieldErrors.kontak_pengirim && (
                <p id="error-kontak" className="text-navy-950 mt-1 text-xs font-semibold">
                  {fieldErrors.kontak_pengirim}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Widget Turnstile */}
      <div>
        <TurnstileWidget
          siteKey={turnstileSiteKey}
          resetKey={resetKey}
          onVerify={(token) => {
            setTurnstileToken(token);
            setFieldErrors((prev) => {
              const copy = { ...prev };
              delete copy.turnstileToken;
              return copy;
            });
          }}
          onExpire={() => setTurnstileToken("")}
        />
        {fieldErrors.turnstileToken && (
          <p className="text-navy-950 mt-1.5 flex items-center gap-1.5 text-xs font-semibold">
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>{fieldErrors.turnstileToken}</span>
          </p>
        )}
      </div>

      {serverError && (
        <div
          role="alert"
          aria-live="polite"
          className="border-navy-950 bg-gold-100 text-navy-950 flex items-start gap-2.5 border p-4 text-sm font-medium"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-gold-500 text-navy-950 hover:bg-gold-400 disabled:opacity-60 inline-flex min-h-[44px] items-center justify-center rounded-sm px-6 py-3 text-sm font-semibold transition-colors"
        >
          {isSubmitting ? "Mengirim Aspirasi..." : "Kirim Aspirasi"}
        </button>
      </div>
    </form>
  );
}
