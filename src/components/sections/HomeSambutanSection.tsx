import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

interface HomeSambutanSectionProps {
  nama: string | null;
  fotoUrl: string | null;
  sambutan: string | null;
}

/**
 * Section Sambutan Presiden Mahasiswa di halaman utama, tepat di bawah Hero.
 */
export function HomeSambutanSection({ nama, fotoUrl, sambutan }: HomeSambutanSectionProps) {
  const paragraphs = sambutan
    ? sambutan
        .split(/\r?\n\s*\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <section
      data-surface="light"
      className="bg-paper text-ink border-line section-space border-b"
      aria-labelledby="judul-sambutan-presma"
    >
      <Container>
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Kolom kiri: Potret resmi Presiden Mahasiswa & identitas jabatan */}
          <ScrollReveal variant="up" className="lg:col-span-4">
            <figure className="mx-auto max-w-[280px] space-y-4 sm:max-w-[320px] lg:mx-0">
              <div className="border-line bg-navy-900 relative aspect-[3/4] w-full overflow-hidden rounded-[24px] border">
                {fotoUrl ? (
                  <Image
                    src={fotoUrl}
                    alt={
                      nama
                        ? `Potret resmi ${nama}, Presiden Mahasiswa ${siteConfig.cabinetName}`
                        : `Potret resmi Presiden Mahasiswa ${siteConfig.cabinetName}`
                    }
                    fill
                    sizes="(max-width: 1024px) 320px, 320px"
                    className="object-cover object-top"
                  />
                ) : (
                  <Placeholder
                    text="FOTO: Potret resmi Presiden Mahasiswa Kabinet Samudra Baswara 2026/2027 (rasio 3:4, unggah via /admin/identitas)"
                    variant="photo"
                    surface="light"
                    aspectClass="h-full min-h-[320px]"
                    className="border-0"
                  />
                )}
              </div>

              <figcaption className="border-line border-l-2 pl-4">
                <div className="font-display text-navy-950 text-xl font-bold tracking-tight">
                  {nama ? (
                    nama
                  ) : (
                    <Placeholder variant="inline" text="[ISI: Nama Presiden Mahasiswa]" />
                  )}
                </div>
                <p className="text-navy-800 mt-0.5 text-sm font-semibold">Presiden Mahasiswa</p>
                <p className="text-ink-muted mt-0.5 text-xs">
                  {siteConfig.organizationName} · {siteConfig.period}
                </p>
              </figcaption>
            </figure>
          </ScrollReveal>

          {/* Kolom kanan: Teks sambutan editorial */}
          <ScrollReveal variant="up" delay={0.08} className="lg:col-span-8">
            <div className="flex items-start gap-4">
              <div aria-hidden="true" className="mt-1 flex gap-1.5">
                <span className="bg-navy-950 block h-9 w-[2px]" />
                <span className="bg-gold-600 block h-9 w-[2px]" />
              </div>
              <div>
                <p className="text-label text-navy-800 font-semibold">Sambutan Pimpinan</p>
                <h2
                  id="judul-sambutan-presma"
                  className="text-display-m font-display text-navy-950 mt-2 font-bold"
                >
                  Sambutan Presiden Mahasiswa
                </h2>
                <div aria-hidden="true" className="bg-gold-500 mt-4 h-0.5 w-16" />
              </div>
            </div>

            <div className="mt-8 space-y-5">
              {paragraphs.length > 0 ? (
                paragraphs.map((paragraph, idx) => (
                  <p
                    key={`sambutan-p-${idx}`}
                    className="text-body measure text-ink text-base leading-[1.75] sm:text-lg"
                  >
                    {paragraph}
                  </p>
                ))
              ) : (
                <Placeholder
                  variant="block"
                  surface="light"
                  text="[ISI: Teks sambutan resmi Presiden Mahasiswa Kabinet Samudra Baswara 2026/2027 (2–3 paragraf). Isi melalui /admin/identitas.]"
                />
              )}
            </div>

            <div className="border-line mt-8 border-t pt-6">
              <Link
                href="/struktur"
                className="link-draw text-navy-950 inline-flex min-h-[44px] items-center text-sm font-semibold"
              >
                Lihat Struktur Kepengurusan →
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </Container>
    </section>
  );
}
