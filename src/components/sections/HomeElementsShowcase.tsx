"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight } from "lucide-react";
import { getMotionTier } from "@/lib/motion";
import { Container } from "@/components/ui/Container";
import { CabinetLogoSlot } from "@/components/logo/CabinetLogoSlot";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

type ElementKey = "gelombang" | "pilar" | "cahaya" | "lengkungan";

interface ElementInfo {
  readonly key: ElementKey;
  readonly nomor: string;
  readonly nama: string;
  readonly kataKunci: string;
  readonly deskripsi: string;
}

const ELEMENTS: readonly ElementInfo[] = [
  {
    key: "gelombang",
    nomor: "01",
    nama: "Gelombang Samudra",
    kataKunci: "Kekuatan · Persatuan · Pergerakan",
    deskripsi:
      "Menggambarkan berbagai aspirasi dan potensi mahasiswa yang bergerak bersama dalam satu samudra yang dinamis.",
  },
  {
    key: "pilar",
    nomor: "02",
    nama: "Pilar Tegak di Tengah",
    kataKunci: "Keteguhan · Kepemimpinan · Teknologi",
    deskripsi:
      "Merepresentasikan keteguhan prinsip, fokus, orientasi ke masa depan, serta perkembangan ilmu pengetahuan dan teknologi.",
  },
  {
    key: "cahaya",
    nomor: "03",
    nama: "Cahaya Keemasan",
    kataKunci: "Harapan · Visi · Dampak",
    deskripsi:
      "Melambangkan Baswara: sinar yang menjadi arah dan harapan, mengingatkan bahwa kekuatan harus menghasilkan sesuatu yang berarti.",
  },
  {
    key: "lengkungan",
    nomor: "04",
    nama: "Lengkungan Keemasan",
    kataKunci: "Perlindungan · Kesatuan · Cita-Cita",
    deskripsi:
      "Menjadi penghubung seluruh elemen, menggambarkan kesatuan visi dan proses menuju tujuan bersama.",
  },
];

export function HomeElementsShowcase() {
  const [active, setActive] = useState<ElementKey>("gelombang");
  const logoRef = useRef<HTMLDivElement>(null);
  const current = ELEMENTS.find((item) => item.key === active) ?? ELEMENTS[0]!;

  useEffect(() => {
    const container = logoRef.current;
    if (!container) return;

    const tier = getMotionTier();
    const parts: ElementKey[] = ["gelombang", "pilar", "cahaya", "lengkungan"];

    for (const partKey of parts) {
      const el = container.querySelector(`[data-part="${partKey}"]`);
      if (!el) continue;
      const isTarget = partKey === active;

      if (tier === "minimal") {
        gsap.set(el, { opacity: isTarget ? 1 : 0.22, scale: 1 });
      } else {
        gsap.to(el, {
          opacity: isTarget ? 1 : 0.22,
          scale: isTarget ? 1.04 : 0.98,
          transformOrigin: "center center",
          duration: 0.38,
          ease: "expo.out",
          overwrite: "auto",
        });
      }
    }
  }, [active]);

  return (
    <section
      data-surface="light"
      className="bg-paper-2 text-ink section-space"
      aria-labelledby="judul-empat-elemen"
    >
      <Container>
        <ScrollReveal variant="up">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-label text-navy-800 font-semibold">Filosofi Simbol</p>
              <h2 id="judul-empat-elemen" className="text-h2 text-navy-950 mt-2 font-bold">
                Empat Elemen, Satu Alur Cerita
              </h2>
            </div>

            <Link
              href="/tentang#anatomi-logo"
              className="text-navy-800 hover:text-navy-950 inline-flex min-h-[44px] items-center gap-2 font-mono text-xs font-semibold tracking-wider uppercase underline underline-offset-4"
            >
              <span>Jelajahi Anatomi Logo</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Daftar tipografi interaktif */}
          <ol className="divide-line border-line divide-y border-y lg:col-span-7">
            {ELEMENTS.map((item) => {
              const isSelected = item.key === active;
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(item.key)}
                    onFocus={() => setActive(item.key)}
                    onClick={() => setActive(item.key)}
                    aria-pressed={isSelected}
                    className={`group relative flex min-h-[72px] w-full items-center justify-between gap-4 py-5 text-left transition-transform duration-300 ease-[var(--ease-out-expo)] ${
                      isSelected ? "translate-x-2" : "hover:translate-x-1.5"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`bg-gold-500 absolute top-4 bottom-4 -left-2 w-1 transition-transform duration-300 ${
                        isSelected ? "scale-y-100" : "scale-y-0"
                      }`}
                    />

                    <div className="flex items-baseline gap-4 pl-2">
                      <span
                        className={`font-mono text-xs font-bold ${
                          isSelected ? "text-navy-950" : "text-ink-muted"
                        }`}
                      >
                        {item.nomor}
                      </span>
                      <div>
                        <p
                          className={`font-display text-xl font-bold transition-colors sm:text-2xl ${
                            isSelected
                              ? "text-navy-950"
                              : "text-navy-800/70 group-hover:text-navy-950"
                          }`}
                        >
                          {item.nama}
                        </p>
                        <p className="text-ink-muted mt-0.5 font-mono text-[11px] uppercase">
                          {item.kataKunci}
                        </p>
                      </div>
                    </div>

                    <ArrowRight
                      className={`h-4 w-4 shrink-0 transition-transform duration-300 ${
                        isSelected
                          ? "text-navy-950 translate-x-0 opacity-100"
                          : "text-ink-muted -translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                      }`}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Panggung simbol interaktif di sisi kanan */}
          <div className="bg-paper border-line flex flex-col items-center border p-8 text-center lg:col-span-5">
            <div ref={logoRef} className="relative flex items-center justify-center py-4">
              <CabinetLogoSlot variant="full-color" className="h-44 w-44 sm:h-52 sm:w-52" />
            </div>

            <div className="border-line mt-4 w-full border-t pt-5 text-left">
              <div className="flex items-center justify-between gap-2">
                <span className="bg-gold-500 text-navy-950 px-2 py-0.5 font-mono text-[11px] font-bold uppercase">
                  Elemen {current.nomor}
                </span>
                <span className="text-ink-muted font-mono text-[11px] uppercase">
                  {current.kataKunci}
                </span>
              </div>
              <h3 className="text-h3 text-navy-950 mt-3 font-bold">{current.nama}</h3>
              <p className="text-body text-ink-muted mt-2 text-sm">{current.deskripsi}</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
