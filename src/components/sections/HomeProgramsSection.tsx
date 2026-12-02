"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { Program } from "@/lib/content-schemas";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

interface HomeProgramsSectionProps {
  programs: readonly Program[];
}

const STATUS_LABEL: Record<Program["status"], string> = {
  direncanakan: "Direncanakan",
  berjalan: "Berjalan",
  selesai: "Selesai",
};

export function HomeProgramsSection({ programs }: HomeProgramsSectionProps) {
  const featured = programs.slice(0, 5);
  const [activeId, setActiveId] = useState<string | null>(featured[0]?.id ?? null);
  const activeProgram = featured.find((item) => item.id === activeId) ?? featured[0] ?? null;

  return (
    <section
      data-surface="light"
      className="bg-paper-2 text-ink section-space"
      aria-labelledby="judul-program-unggulan"
    >
      <Container>
        <ScrollReveal variant="up">
          <div className="border-line flex flex-col gap-4 border-b pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-label text-ink-muted">02 / Agenda Kerja</p>
              <h2 id="judul-program-unggulan" className="text-h2 text-navy-950 mt-2 font-bold">
                Program Kerja Kabinet
              </h2>
            </div>

            <Button href="/program" variant="secondary">
              Lihat semua program
            </Button>
          </div>
        </ScrollReveal>

        {featured.length === 0 ? (
          <ScrollReveal variant="up" delay={0.08}>
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <p className="text-h3 text-navy-950 font-bold">
                  Agenda lintas Kementerian disiapkan secara terbuka untuk mahasiswa.
                </p>
                <p className="text-body measure text-ink-muted mt-3">
                  Daftar program kerja, status pelaksanaan (direncanakan, berjalan, selesai), dan
                  penanggung jawab tiap Kementerian akan tampil di sini segera setelah diisi
                  pengurus.
                </p>
              </div>
              <div className="border-line bg-paper flex flex-col justify-between gap-4 border p-6 lg:col-span-5">
                <p className="text-label text-navy-800">Status Saat Ini</p>
                <p className="text-sm text-ink-muted">
                  Belum ada data program kerja terpublikasi di basis data.
                </p>
                <Link
                  href="/program"
                  className="text-navy-800 hover:text-navy-950 inline-flex min-h-[44px] items-center gap-2 font-mono text-xs font-semibold tracking-wider uppercase underline underline-offset-4"
                >
                  <span>Buka direktori program</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            {/* Daftar bernomor (hover di desktop, akordeon di mobile) */}
            <ol className="divide-line border-line divide-y border-b lg:col-span-7">
              {featured.map((program, idx) => {
                const isSelected = activeId === program.id;
                return (
                  <li key={program.id}>
                    {/* Desktop row */}
                    <div
                      onMouseEnter={() => setActiveId(program.id)}
                      onFocus={() => setActiveId(program.id)}
                      className="hidden py-5 lg:block"
                    >
                      <Link
                        href={`/program/${program.slug}`}
                        className="group flex items-baseline justify-between gap-6"
                      >
                        <div className="flex items-baseline gap-5">
                          <span
                            className={`font-mono text-sm font-bold transition-colors ${
                              isSelected ? "text-navy-950" : "text-ink-muted"
                            }`}
                          >
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <div>
                            <p className="text-label text-ink-muted">{program.kementerian}</p>
                            <h3
                              className={`text-h3 mt-1 font-bold transition-colors ${
                                isSelected
                                  ? "text-navy-950 underline decoration-gold-500 decoration-2 underline-offset-4"
                                  : "text-navy-900 group-hover:text-navy-950"
                              }`}
                            >
                              {program.judul}
                            </h3>
                          </div>
                        </div>

                        <span className="text-navy-800 shrink-0 font-mono text-xs uppercase">
                          {STATUS_LABEL[program.status]} →
                        </span>
                      </Link>
                    </div>

                    {/* Mobile akordeon */}
                    <div className="py-4 lg:hidden">
                      <button
                        type="button"
                        onClick={() => setActiveId(isSelected ? null : program.id)}
                        aria-expanded={isSelected}
                        className="flex min-h-[48px] w-full items-center justify-between gap-3 text-left"
                      >
                        <div className="flex items-baseline gap-3">
                          <span className="text-navy-700 font-mono text-xs font-bold">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <div>
                            <p className="text-label text-ink-muted">{program.kementerian}</p>
                            <p className="font-display text-navy-950 mt-0.5 text-lg font-bold">
                              {program.judul}
                            </p>
                          </div>
                        </div>
                        <ChevronDown
                          className={`text-navy-800 h-5 w-5 shrink-0 transition-transform duration-200 ${
                            isSelected ? "rotate-180" : ""
                          }`}
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </button>

                      {isSelected && (
                        <div className="mt-3 space-y-3 pl-7">
                          <p className="text-sm text-ink-muted">{program.ringkasan}</p>
                          <Link
                            href={`/program/${program.slug}`}
                            className="text-navy-800 inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-semibold uppercase underline underline-offset-4"
                          >
                            <span>Rincian program</span>
                            <ArrowRight
                              className="h-3.5 w-3.5"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            {/* Panel pratinjau sticky desktop */}
            {activeProgram && (
              <div className="border-line bg-paper hidden border p-6 lg:sticky lg:top-24 lg:col-span-5 lg:block">
                <div className="flex items-center justify-between gap-2 font-mono text-xs uppercase">
                  <span className="text-navy-800 font-semibold">{activeProgram.kementerian}</span>
                  <span className="bg-navy-950 text-gold-400 px-2 py-0.5">
                    {STATUS_LABEL[activeProgram.status]}
                  </span>
                </div>

                {activeProgram.gambar_url && (
                  <div className="border-line bg-navy-900 relative mt-4 aspect-[16/10] w-full overflow-hidden border">
                    <Image
                      src={activeProgram.gambar_url}
                      alt={activeProgram.judul}
                      fill
                      sizes="420px"
                      className="object-cover"
                    />
                  </div>
                )}

                <h3 className="text-h3 text-navy-950 mt-4 font-bold">{activeProgram.judul}</h3>
                <p className="text-body mt-2 text-sm text-ink-muted">{activeProgram.ringkasan}</p>

                <div className="border-line mt-5 border-t pt-4">
                  <Link
                    href={`/program/${activeProgram.slug}`}
                    className="text-navy-800 hover:text-navy-950 inline-flex min-h-[44px] items-center gap-2 font-mono text-xs font-semibold tracking-wider uppercase underline underline-offset-4"
                  >
                    <span>Lihat detail program</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </Container>
    </section>
  );
}
