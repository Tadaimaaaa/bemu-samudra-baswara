import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/lib/site";
import type { Pengurus } from "@/lib/content-schemas";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { TiltCard } from "@/components/motion/TiltCard";

interface HomeStrukturSectionProps {
  pengurus: readonly Pengurus[];
}

export function HomeStrukturSection({ pengurus }: HomeStrukturSectionProps) {
  const pimpinan = pengurus.filter((p) => p.is_pimpinan).slice(0, 4);
  const featured = pimpinan.length > 0 ? pimpinan : pengurus.slice(0, 4);

  return (
    <section
      data-surface="light"
      className="bg-paper-2 text-ink section-space"
      aria-labelledby="judul-struktur-beranda"
    >
      <Container>
        <ScrollReveal variant="up">
          <div className="border-line flex flex-col gap-4 border-b pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-label text-navy-800 font-semibold">Kepengurusan</p>
              <h2 id="judul-struktur-beranda" className="text-h2 text-navy-950 mt-2 font-bold">
                Pimpinan &amp; Jajaran {siteConfig.structureTerm}
              </h2>
            </div>

            <Button href="/struktur" variant="secondary">
              Lihat struktur lengkap
            </Button>
          </div>
        </ScrollReveal>

        {featured.length === 0 ? (
          /* Daftar editorial terbuka bergaya credit-list (tanpa 4 kotak seragam) */
          <ol className="divide-line border-line mt-4 divide-y border-b">
            {siteConfig.leadership.map((role, idx) => (
              <li key={role}>
                <ScrollReveal variant="up" delay={idx * 0.05}>
                  <Link
                    href="/struktur"
                    className="group flex min-h-[76px] items-center justify-between gap-4 py-5 transition-transform duration-300 ease-[var(--ease-out-expo)] hover:translate-x-2"
                  >
                    <div className="flex items-baseline gap-5">
                      <span className="text-navy-700 font-mono text-xs font-bold">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h3 className="font-display text-navy-950 text-xl font-bold sm:text-3xl">
                        {role}
                      </h3>
                    </div>
                    <span className="text-ink-muted group-hover:text-navy-950 inline-flex items-center gap-2 font-mono text-xs uppercase transition-colors">
                      <span className="hidden sm:inline">{siteConfig.cabinetName}</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                  </Link>
                </ScrollReveal>
              </li>
            ))}
          </ol>
        ) : (
          <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible lg:grid-cols-4">
            {featured.map((person, idx) => (
              <ScrollReveal
                key={person.id}
                variant="up"
                delay={idx * 0.06}
                className="w-[74vw] max-w-[270px] shrink-0 snap-start md:w-auto md:max-w-none"
              >
                <TiltCard className="border-line bg-paper flex h-full flex-col border">
                  {person.foto_url ? (
                    <div className="bg-navy-100 relative aspect-[4/5] w-full overflow-hidden">
                      <Image
                        src={person.foto_url}
                        alt={`${person.nama} — ${person.jabatan}`}
                        fill
                        loading="lazy"
                        sizes="(max-width: 768px) 270px, 25vw"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="bg-paper-2 border-line flex aspect-[4/5] items-end border-b p-4">
                      <span className="text-ink-muted font-mono text-[11px] uppercase">
                        Foto menyusul
                      </span>
                    </div>
                  )}
                  <div className="p-4">
                    <p className="text-navy-700 font-mono text-[11px] tracking-widest uppercase">
                      {person.jabatan}
                    </p>
                    <h3 className="font-display text-navy-950 mt-1 text-lg font-bold">
                      {person.nama}
                    </h3>
                  </div>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
