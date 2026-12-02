"use client";

import Image from "next/image";
import { useState } from "react";
import { CabinetLogoSlot } from "@/components/logo/CabinetLogoSlot";
import { CabinetLogoLockup } from "@/components/logo/CabinetLogoLockup";
import { LOGO_VECTOR_PARTS, type LogoVectorId } from "@/components/logo/logoPaths";
import { Container } from "@/components/ui/Container";

const ZOOM_LEVELS = [1, 4, 16] as const;
type ZoomLevel = (typeof ZOOM_LEVELS)[number];

interface FocalRegion {
  readonly id: string;
  readonly label: string;
  readonly origin: string;
}

const FOCAL_REGIONS: readonly FocalRegion[] = [
  { id: "star", label: "Bintang & Lengkungan", origin: "50% 21%" },
  { id: "pillars", label: "Pilar Tengah", origin: "50% 42%" },
  { id: "waves", label: "Sayap & Gelombang Kiri", origin: "30% 66%" },
  { id: "leaf", label: "Daun & Gelombang Kanan", origin: "70% 65%" },
];

export function LogoComparisonBoard() {
  const [zoom, setZoom] = useState<ZoomLevel>(1);
  const [focalId, setFocalId] = useState<string>("star");
  const [selectedVectorId, setSelectedVectorId] = useState<LogoVectorId | null>(null);

  const focal = FOCAL_REGIONS.find((r) => r.id === focalId) ?? FOCAL_REGIONS[0]!;
  const totalCommands = LOGO_VECTOR_PARTS.reduce((sum, part) => sum + part.cmdCount, 0);

  return (
    <div className="bg-paper text-ink min-h-screen pt-28 pb-20 lg:pt-32">
      <Container className="space-y-16">
        {/* Header Uji */}
        <header className="border-line border-b pb-6">
          <p className="text-label text-navy-800 font-semibold">Uji Visual Internal · Fase 2</p>
          <h1 className="text-display-m font-display text-navy-950 mt-2 font-bold">
            Verifikasi Logo SVG Berlapis vs PNG Asli
          </h1>
          <p className="text-body measure text-ink-muted mt-3">
            Perbandingan presisi 11 komponen vektor ({totalCommands} total perintah jalur Bézier)
            terhadap berkas sumber 1024×1024 px pada perbesaran 1×, 4×, dan 16×.
          </p>
        </header>

        {/* 1. Perbandingan 1x / 4x / 16x */}
        <section aria-labelledby="uji-perbandingan" className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 id="uji-perbandingan" className="text-h2 text-navy-950 font-bold">
                1. Perbandingan Zoom 1×, 4×, dan 16×
              </h2>
              <p className="text-ink-muted mt-1 text-sm">
                Pilih tingkat perbesaran dan titik fokus untuk memeriksa ketajaman tepi vektor.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {ZOOM_LEVELS.map((level) => {
                const active = zoom === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setZoom(level)}
                    aria-pressed={active}
                    className={`min-h-[44px] min-w-[56px] cursor-pointer rounded-sm border px-4 text-sm font-semibold transition-colors ${
                      active
                        ? "border-navy-950 bg-navy-950 text-paper"
                        : "border-line bg-paper text-navy-950 hover:border-navy-800"
                    }`}
                  >
                    {level}×
                  </button>
                );
              })}
            </div>
          </div>

          {zoom > 1 && (
            <div className="bg-paper-2 border-line flex flex-wrap items-center gap-2 rounded-sm border p-3">
              <span className="text-ink-muted mr-2 text-xs font-semibold tracking-wider uppercase">
                Titik Fokus ({zoom}×):
              </span>
              {FOCAL_REGIONS.map((region) => {
                const active = focalId === region.id;
                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => setFocalId(region.id)}
                    aria-pressed={active}
                    className={`min-h-[38px] cursor-pointer rounded-sm border px-3 text-xs font-medium transition-colors ${
                      active
                        ? "border-navy-900 bg-navy-900 text-paper"
                        : "border-line bg-paper text-ink hover:border-navy-800"
                    }`}
                  >
                    {region.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="border-line bg-paper rounded-sm border p-4">
              <div className="mb-3 flex items-center justify-between text-xs">
                <span className="text-navy-950 font-semibold">PNG Asli (1024×1024 px)</span>
                <span className="text-ink-muted font-mono">Raster</span>
              </div>
              <div className="border-line bg-paper relative aspect-square w-full overflow-hidden rounded-sm border">
                <div
                  className="h-full w-full transition-transform duration-200"
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: zoom === 1 ? "center center" : focal.origin,
                  }}
                >
                  <Image
                    src="/images/logo-kabinet-asli.png"
                    alt="Logo Kabinet Samudra Baswara sumber PNG asli"
                    width={1024}
                    height={1024}
                    unoptimized
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            </div>

            <div className="border-line bg-paper rounded-sm border p-4">
              <div className="mb-3 flex items-center justify-between text-xs">
                <span className="text-navy-950 font-semibold">SVG Berlapis (11 Jalur)</span>
                <span className="text-navy-800 font-mono">Vektor</span>
              </div>
              <div className="border-line bg-paper relative aspect-square w-full overflow-hidden rounded-sm border">
                <div
                  className="h-full w-full transition-transform duration-200"
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: zoom === 1 ? "center center" : focal.origin,
                  }}
                >
                  <CabinetLogoSlot
                    variant="full-color"
                    viewBoxMode="original"
                    className="h-full w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Varian Full-Color & Reversed */}
        <section aria-labelledby="uji-varian" className="space-y-6">
          <h2 id="uji-varian" className="text-h2 text-navy-950 font-bold">
            2. Varian Latar Terang &amp; Gelap
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="border-line bg-paper flex flex-col items-center justify-center rounded-sm border p-10 text-center">
              <CabinetLogoSlot variant="full-color" className="h-44 w-44" />
              <p className="text-navy-950 mt-5 text-sm font-semibold">
                Varian Full-Color (Latar Terang)
              </p>
              <p className="text-ink-muted mt-1 font-mono text-xs">
                var(--navy-800) + var(--gold-500) di atas var(--paper)
              </p>
            </div>

            <div className="border-line-dark bg-navy-950 flex flex-col items-center justify-center rounded-sm border p-10 text-center">
              <CabinetLogoSlot variant="reversed" className="h-44 w-44" />
              <p className="text-paper mt-5 text-sm font-semibold">Varian Reversed (Latar Gelap)</p>
              <p className="text-navy-300 mt-1 font-mono text-xs">
                var(--paper) + var(--gold-500) di atas var(--navy-950)
              </p>
            </div>
          </div>
        </section>

        {/* 3. Lockup Horizontal & Vertikal */}
        <section aria-labelledby="uji-lockup" className="space-y-6">
          <h2 id="uji-lockup" className="text-h2 text-navy-950 font-bold">
            3. Lockup Horizontal &amp; Vertikal
          </h2>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="border-line bg-paper flex items-center justify-center rounded-sm border p-8">
              <CabinetLogoLockup orientation="horizontal" surface="light" />
            </div>
            <div className="border-line-dark bg-navy-950 flex items-center justify-center rounded-sm border p-8">
              <CabinetLogoLockup orientation="horizontal" surface="dark" />
            </div>
            <div className="border-line bg-paper flex items-center justify-center rounded-sm border p-8">
              <CabinetLogoLockup orientation="vertical" surface="light" />
            </div>
            <div className="border-line-dark bg-navy-950 flex items-center justify-center rounded-sm border p-8">
              <CabinetLogoLockup orientation="vertical" surface="dark" />
            </div>
          </div>
        </section>

        {/* 4. Inspektor 11 Lapisan SVG */}
        <section aria-labelledby="uji-lapisan" className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 id="uji-lapisan" className="text-h2 text-navy-950 font-bold">
                4. Inspektor 11 Grup &amp; ID Lapisan SVG
              </h2>
              <p className="text-ink-muted mt-1 text-sm">
                Klik salah satu ID komponen untuk menyorot bagian tersebut secara terpisah.
              </p>
            </div>
            {selectedVectorId && (
              <button
                type="button"
                onClick={() => setSelectedVectorId(null)}
                className="border-line text-navy-950 hover:border-navy-800 min-h-[44px] cursor-pointer rounded-sm border px-4 text-xs font-semibold uppercase"
              >
                Tampilkan Semua Lapisan
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="border-line bg-paper-2 flex flex-col items-center justify-center rounded-sm border p-8 lg:col-span-5">
              <CabinetLogoSlot
                variant="full-color"
                activeId={selectedVectorId}
                withPartIds
                className="h-64 w-64 sm:h-72 sm:w-72"
              />
              <p className="text-ink-muted mt-4 font-mono text-xs">
                {selectedVectorId
                  ? `Sorotan aktif: #${selectedVectorId}`
                  : "Semua 11 lapisan aktif"}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-7">
              {LOGO_VECTOR_PARTS.map((part) => {
                const active = selectedVectorId === part.id;
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => setSelectedVectorId(active ? null : part.id)}
                    aria-pressed={active}
                    className={`flex min-h-[52px] cursor-pointer items-center justify-between rounded-sm border px-4 py-2.5 text-left transition-colors ${
                      active
                        ? "border-navy-950 bg-navy-950 text-paper"
                        : "border-line bg-paper text-ink hover:border-navy-800"
                    }`}
                  >
                    <div>
                      <p className="font-mono text-xs font-bold">#{part.id}</p>
                      <p className={`text-xs ${active ? "text-paper/80" : "text-ink-muted"}`}>
                        {part.label} · {part.group}
                      </p>
                    </div>
                    <span
                      className={`font-mono text-[11px] ${
                        active ? "text-gold-400" : "text-ink-muted"
                      }`}
                    >
                      {part.cmdCount} seg
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </Container>
    </div>
  );
}
