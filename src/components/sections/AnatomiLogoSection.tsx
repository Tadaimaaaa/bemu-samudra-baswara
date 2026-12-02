"use client";

import { useEffect, useRef, useState } from "react";
import { CabinetLogoSlot } from "@/components/logo/CabinetLogoSlot";
import type { LogoPartGroup } from "@/components/logo/logoPaths";

type LogoPartId = LogoPartGroup;

interface LogoElementSpec {
  readonly id: LogoPartId;
  readonly urutan: string;
  readonly judul: string;
  readonly kataKunci: readonly string[];
  readonly makna: string;
}

const LOGO_ELEMENTS: readonly LogoElementSpec[] = [
  {
    id: "gelombang",
    urutan: "01",
    judul: "Gelombang Samudra",
    kataKunci: ["Kekuatan", "Persatuan", "Pergerakan"],
    makna:
      "Melambangkan samudra yang luas dan dinamis. Menggambarkan berbagai aspirasi dan potensi mahasiswa yang bergerak bersama.",
  },
  {
    id: "pilar",
    urutan: "02",
    judul: "Pilar Tegak di Bagian Tengah",
    kataKunci: ["Keteguhan", "Kepemimpinan", "Teknologi"],
    makna:
      "Merepresentasikan keteguhan prinsip, fokus, serta orientasi ke masa depan. Juga melambangkan perkembangan ilmu pengetahuan dan teknologi.",
  },
  {
    id: "cahaya",
    urutan: "03",
    judul: "Cahaya Keemasan",
    kataKunci: ["Harapan", "Visi", "Dampak"],
    makna:
      "Melambangkan Baswara: sinar yang menjadi arah dan harapan. Mengingatkan bahwa kekuatan harus menghasilkan sesuatu yang berarti.",
  },
  {
    id: "lengkungan",
    urutan: "04",
    judul: "Lengkungan Keemasan",
    kataKunci: ["Perlindungan", "Kesatuan", "Cita-cita"],
    makna:
      "Menjadi penghubung seluruh elemen, menggambarkan kesatuan visi dan proses menuju tujuan bersama.",
  },
];

export function AnatomiLogoSection() {
  const [activePart, setActivePart] = useState<LogoPartId>("gelombang");
  const itemRefs = useRef<Partial<Record<LogoPartId, HTMLLIElement | null>>>({});

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const partId = entry.target.getAttribute("data-element-id") as LogoPartId | null;
            if (partId) {
              setActivePart(partId);
            }
          }
        }
      },
      {
        rootMargin: "-35% 0px -45% 0px",
        threshold: 0.2,
      }
    );

    for (const spec of LOGO_ELEMENTS) {
      const el = itemRefs.current[spec.id];
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const currentSpec = LOGO_ELEMENTS.find((item) => item.id === activePart) ?? LOGO_ELEMENTS[0]!;

  return (
    <section
      id="anatomi-logo"
      aria-labelledby="judul-anatomi-logo"
      className="bg-navy-950 text-paper section-space"
    >
      <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
        <div className="border-line-dark border-b pb-8">
          <p className="text-gold-400 font-mono text-xs tracking-[0.12em] uppercase">
            Anatomi Logo · Alur Cerita dari Bawah ke Atas
          </p>
          <h2 id="judul-anatomi-logo" className="text-h2 text-paper mt-2 font-bold">
            Empat Elemen Kabinet Samudra Baswara
          </h2>
          <p className="text-body measure text-navy-100 mt-3">
            Logo terdiri atas empat elemen yang saling berkaitan. Bila dibaca berurutan dari bawah
            ke atas, keempatnya membentuk alur cerita: dari kekuatan kolektif, menuju keteguhan
            prinsip, hingga cita-cita yang ingin dicapai.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Diagram tersemat di desktop */}
          <div className="border-line-dark bg-navy-900/70 border p-6 lg:sticky lg:top-24 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-gold-400 font-mono text-[11px] tracking-widest uppercase">
                Elemen {currentSpec.urutan} / 04
              </span>
              <span className="text-navy-300 font-mono text-[11px] uppercase">
                Simbol Resmi 11 Lapisan
              </span>
            </div>

            <div className="my-6 flex justify-center">
              <CabinetLogoSlot
                variant="reversed"
                activePart={activePart}
                className="h-56 w-56 sm:h-64 sm:w-64 lg:h-72 lg:w-72"
              />
            </div>

            <div className="border-line-dark border-t pt-4">
              <p className="font-display text-paper text-lg font-bold">{currentSpec.judul}</p>
              <p className="text-navy-300 mt-1 text-xs leading-relaxed">
                Sorotan aktif pada elemen filosofis dari logo vektor resmi Kabinet Samudra Baswara.
              </p>
            </div>
          </div>

          {/* Daftar 4 elemen interaktif */}
          <ol className="divide-line-dark border-line-dark divide-y border-y lg:col-span-7">
            {LOGO_ELEMENTS.map((item) => {
              const isActive = item.id === activePart;

              return (
                <li
                  key={item.id}
                  data-element-id={item.id}
                  ref={(node) => {
                    itemRefs.current[item.id] = node;
                  }}
                  className="py-6 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setActivePart(item.id)}
                    aria-pressed={isActive}
                    className="group w-full text-left"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-4">
                        <span
                          className={`font-mono text-sm font-bold ${
                            isActive ? "text-gold-400" : "text-navy-300"
                          }`}
                        >
                          {item.urutan}
                        </span>
                        <h3
                          className={`text-h3 font-bold transition-colors ${
                            isActive ? "text-gold-400" : "text-paper group-hover:text-gold-200"
                          }`}
                        >
                          {item.judul}
                        </h3>
                      </div>

                      <span className="font-mono text-[11px] tracking-widest uppercase">
                        {isActive ? "Disorot" : "Pilih"}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 pl-9">
                      {item.kataKunci.map((kw) => (
                        <span
                          key={kw}
                          className={`border px-2.5 py-1 font-mono text-[11px] tracking-wider uppercase ${
                            isActive
                              ? "border-gold-500/60 text-gold-400"
                              : "border-line-dark text-navy-300"
                          }`}
                        >
                          {kw}
                        </span>
                      ))}
                    </div>

                    <p
                      className={`text-body measure mt-3 pl-9 transition-opacity ${
                        isActive ? "text-paper opacity-100" : "text-navy-100/75 opacity-85"
                      }`}
                    >
                      {item.makna}
                    </p>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
