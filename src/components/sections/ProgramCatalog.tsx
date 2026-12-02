"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Program } from "@/lib/content-schemas";
import { formatTanggalIndonesia } from "@/lib/format";

interface ProgramCatalogProps {
  programs: readonly Program[];
}

const STATUS_LABELS: Record<Program["status"], string> = {
  direncanakan: "Direncanakan",
  berjalan: "Berjalan",
  selesai: "Selesai",
};

const STATUS_STYLES: Record<Program["status"], string> = {
  direncanakan: "border-navy-300 text-navy-800 bg-paper-2",
  berjalan: "border-gold-600 bg-gold-500 text-navy-950 font-semibold",
  selesai: "border-navy-800 bg-navy-800 text-paper",
};

export function ProgramCatalog({ programs }: ProgramCatalogProps) {
  const [selectedKementerian, setSelectedKementerian] = useState<string>("semua");
  const [selectedStatus, setSelectedStatus] = useState<string>("semua");

  const kementerianList = useMemo(() => {
    const unique = new Set(programs.map((p) => p.kementerian));
    return Array.from(unique).sort((a, b) => a.localeCompare(b, "id"));
  }, [programs]);

  const filtered = useMemo(() => {
    return programs.filter((item) => {
      const matchMinistry =
        selectedKementerian === "semua" || item.kementerian === selectedKementerian;
      const matchStatus = selectedStatus === "semua" || item.status === selectedStatus;
      return matchMinistry && matchStatus;
    });
  }, [programs, selectedKementerian, selectedStatus]);

  return (
    <div className="space-y-8">
      {/* Bar filter */}
      <div className="border-line flex flex-col gap-4 border-y py-5 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter status program">
          {(["semua", "direncanakan", "berjalan", "selesai"] as const).map((status) => {
            const active = selectedStatus === status;
            const label = status === "semua" ? "Semua Status" : STATUS_LABELS[status];
            return (
              <button
                key={status}
                type="button"
                onClick={() => setSelectedStatus(status)}
                aria-pressed={active}
                className={`min-h-[44px] rounded-sm border px-4 py-2 font-mono text-xs tracking-wider uppercase transition-colors ${
                  active
                    ? "border-navy-950 bg-navy-950 text-paper font-semibold"
                    : "border-line text-navy-800 hover:border-navy-800 bg-paper"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="w-full md:w-72">
          <label htmlFor="filter-kementerian" className="text-label text-ink-muted block">
            Filter Kementerian
          </label>
          <select
            id="filter-kementerian"
            value={selectedKementerian}
            onChange={(e) => setSelectedKementerian(e.target.value)}
            className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
          >
            <option value="semua">Semua Kementerian</option>
            {kementerianList.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Daftar baris editorial bernomor */}
      {filtered.length === 0 ? (
        <div className="border-line bg-paper-2 border p-6">
          <p className="text-body text-ink-muted">
            Tidak ada program kerja yang sesuai dengan filter tersebut.
          </p>
        </div>
      ) : (
        <ol className="divide-line border-line divide-y border-b">
          {filtered.map((item, idx) => (
            <li key={item.id} className="py-6 sm:py-8">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-baseline lg:gap-8">
                <div className="flex items-center justify-between lg:col-span-3 lg:flex-col lg:items-start lg:gap-2">
                  <span className="text-navy-700 font-mono text-sm font-bold">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`inline-block rounded-xs border px-2.5 py-0.5 font-mono text-[11px] tracking-wider uppercase ${STATUS_STYLES[item.status]}`}
                  >
                    {STATUS_LABELS[item.status]}
                  </span>
                </div>

                <div className="space-y-2 lg:col-span-6">
                  <p className="text-label text-ink-muted">{item.kementerian}</p>
                  <h2 className="text-h3 text-navy-950 font-bold">
                    <Link
                      href={`/program/${item.slug}`}
                      className="hover:text-navy-700 underline-offset-4 hover:underline"
                    >
                      {item.judul}
                    </Link>
                  </h2>
                  <p className="text-body measure text-ink-muted">{item.ringkasan}</p>
                </div>

                <div className="flex flex-col items-start justify-between gap-3 lg:col-span-3 lg:items-end lg:text-right">
                  <div className="text-ink-muted space-y-1 text-xs">
                    {item.tanggal_mulai && (
                      <p className="font-mono">
                        {formatTanggalIndonesia(item.tanggal_mulai)}
                        {item.tanggal_selesai
                          ? ` — ${formatTanggalIndonesia(item.tanggal_selesai)}`
                          : ""}
                      </p>
                    )}
                    {item.penanggung_jawab && <p>PJ: {item.penanggung_jawab}</p>}
                  </div>

                  <Link
                    href={`/program/${item.slug}`}
                    className="text-navy-800 hover:text-navy-950 inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-semibold tracking-wider uppercase underline underline-offset-4"
                  >
                    <span>Rincian Program</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
