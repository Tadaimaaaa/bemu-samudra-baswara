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
      className="bg-navy-950 text-paper section-space"
      aria-labelledby="judul-struktur-beranda"
    >
      <Container>
        <ScrollReveal variant="up">
          <div className="border-line-dark flex flex-col gap-4 border-b pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-gold-400 font-mono text-xs tracking-[0.12em] uppercase">
                03 / Kepengurusan
              </p>
              <h2 id="judul-struktur-beranda" className="text-h2 text-paper mt-2 font-bold">
                Pimpinan &amp; Jajaran {siteConfig.structureTerm}
              </h2>
            </div>

            <Button href="/struktur" variant="secondary-dark">
              Lihat struktur lengkap
            </Button>
          </div>
        </ScrollReveal>

        {featured.length === 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {siteConfig.leadership.map((role, idx) => (
              <ScrollReveal key={role} variant="up" delay={idx * 0.06}>
                <TiltCard className="border-line-dark bg-navy-900/65 flex h-full flex-col justify-between border p-6">
                  <div>
                    <span className="text-gold-400 font-mono text-xs font-bold">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h3 className="text-h3 text-paper mt-3 font-bold">{role}</h3>
                  </div>
                  <p className="text-navy-300 border-line-dark mt-6 border-t pt-3 font-mono text-[11px] uppercase">
                    {siteConfig.cabinetName}
                  </p>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible lg:grid-cols-4">
            {featured.map((person, idx) => (
              <ScrollReveal
                key={person.id}
                variant="up"
                delay={idx * 0.06}
                className="w-[74vw] max-w-[270px] shrink-0 snap-start md:w-auto md:max-w-none"
              >
                <TiltCard className="border-line-dark bg-navy-900 flex h-full flex-col border">
                  {person.foto_url ? (
                    <div className="bg-navy-800 relative aspect-[4/5] w-full overflow-hidden">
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
                    <div className="bg-navy-900 border-line-dark flex aspect-[4/5] items-end border-b p-4">
                      <span className="text-navy-300 font-mono text-[11px] uppercase">
                        Foto menyusul
                      </span>
                    </div>
                  )}
                  <div className="p-4">
                    <p className="text-gold-400 font-mono text-[11px] tracking-widest uppercase">
                      {person.jabatan}
                    </p>
                    <h3 className="font-display text-paper mt-1 text-lg font-bold">
                      {person.nama}
                    </h3>
                  </div>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>
        )}

        <div className="mt-8 md:hidden">
          <Link
            href="/struktur"
            className="text-gold-400 inline-flex min-h-[44px] items-center gap-2 font-mono text-xs uppercase underline underline-offset-4"
          >
            <span>Seluruh jajaran Kementerian</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
