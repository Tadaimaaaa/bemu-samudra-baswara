import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { footerSecondaryNavItems, primaryNavItems } from "@/lib/navigation";
import { siteConfig } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Placeholder } from "@/components/ui/Placeholder";
import { CabinetLogoSlot } from "@/components/logo/CabinetLogoSlot";
import { FooterTopWave } from "@/components/layout/FooterTopWave";

export function SiteFooter() {
  const instagram = siteConfig.socials[0];

  return (
    <footer data-surface="light" className="bg-paper-2 text-ink relative">
      <FooterTopWave />

      <Container className="pt-14 pb-10 md:pt-16 md:pb-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Blok identitas & aspirasi */}
          <div className="space-y-5 lg:col-span-5">
            <div className="flex items-start gap-4">
              <CabinetLogoSlot variant="full-color" className="h-12 w-12 shrink-0" />
              <div>
                <p className="text-navy-700 font-mono text-xs tracking-[0.12em] uppercase">
                  {siteConfig.organizationName} · {siteConfig.period}
                </p>
                <h2 className="text-h3 text-navy-950 mt-1 font-bold">{siteConfig.cabinetName}</h2>
              </div>
            </div>

            <p className="text-body measure text-ink-muted">&ldquo;{siteConfig.tagline}&rdquo;</p>

            <div className="border-navy-800 border-l-2 pl-4">
              <p className="text-ink-muted text-xs leading-relaxed">
                Kanal aspirasi resmi mahasiswa diteruskan dan ditindaklanjuti oleh{" "}
                <strong className="text-navy-950 font-semibold">
                  {siteConfig.aspirationHandler}
                </strong>
                .
              </p>
            </div>

            <div className="pt-1">
              <Button href="/aspirasi" variant="primary">
                Sampaikan Aspirasi
              </Button>
            </div>
          </div>

          {/* Navigasi situs */}
          <div className="grid grid-cols-2 gap-8 sm:gap-10 lg:col-span-4">
            <div>
              <p className="text-label text-navy-800 font-semibold">Halaman</p>
              <ul className="mt-4 space-y-0.5">
                {primaryNavItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-ink-muted hover:text-navy-950 inline-flex min-h-[44px] items-center text-sm transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-label text-navy-800 font-semibold">Pintasan</p>
              <ul className="mt-4 space-y-0.5">
                {footerSecondaryNavItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-ink-muted hover:text-navy-950 inline-flex min-h-[44px] items-center text-sm transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Kanal resmi & kontak */}
          <div className="space-y-5 lg:col-span-3">
            <p className="text-label text-navy-800 font-semibold">Kanal &amp; Kontak</p>
            <div className="space-y-4">
              {instagram && (
                <div>
                  <p className="text-ink-muted font-mono text-[11px] uppercase">Instagram</p>
                  <a
                    href={instagram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-navy-950 hover:text-navy-700 mt-1 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
                  >
                    <span>{instagram.handle}</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </div>
              )}

              <div>
                <p className="text-ink-muted font-mono text-[11px] uppercase">Email Resmi</p>
                <div className="mt-1.5">
                  <Placeholder text={siteConfig.email} variant="inline" surface="light" />
                </div>
              </div>

              <div>
                <p className="text-ink-muted font-mono text-[11px] uppercase">Sekretariat</p>
                <div className="mt-1.5">
                  <Placeholder
                    text={siteConfig.secretariatAddress}
                    variant="inline"
                    surface="light"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-line text-ink-muted mt-10 flex flex-col gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            {siteConfig.organizationName} · {siteConfig.cabinetName} ({siteConfig.period})
          </p>
          <p className="font-mono">Kampus {siteConfig.campus}</p>
        </div>
      </Container>
    </footer>
  );
}
