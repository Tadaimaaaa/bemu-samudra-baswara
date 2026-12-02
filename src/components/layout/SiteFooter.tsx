import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { footerSecondaryNavItems, primaryNavItems } from "@/lib/navigation";
import { siteConfig } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Placeholder } from "@/components/ui/Placeholder";

export function SiteFooter() {
  const instagram = siteConfig.socials[0];

  return (
    <footer className="bg-navy-950 text-paper relative">
      {/* Pembatas ombak sederhana dari paper ke navy-950 */}
      <div aria-hidden="true" className="bg-paper w-full overflow-hidden leading-none">
        <svg
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          className="text-navy-950 block h-8 w-full md:h-12"
        >
          <path
            fill="currentColor"
            d="M0,26 C260,54 520,2 780,22 C1040,42 1260,8 1440,20 L1440,48 L0,48 Z"
          />
        </svg>
      </div>

      <Container className="pt-12 pb-10 md:pt-16 md:pb-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Blok identitas & aspirasi */}
          <div className="space-y-5 lg:col-span-5">
            <div>
              <p className="text-gold-400 font-mono text-xs tracking-[0.12em] uppercase">
                {siteConfig.organizationName} · Periode {siteConfig.period}
              </p>
              <h2 className="text-h2 text-paper mt-2 font-bold">{siteConfig.cabinetName}</h2>
              <p className="text-body measure text-navy-100 mt-3">
                &ldquo;{siteConfig.tagline}&rdquo;
              </p>
            </div>

            <div className="border-line-dark border-l-2 pl-4">
              <p className="text-navy-300 text-xs leading-relaxed">
                Kanal aspirasi resmi mahasiswa diteruskan dan ditindaklanjuti oleh{" "}
                <strong className="text-paper font-semibold">{siteConfig.aspirationHandler}</strong>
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
              <p className="text-gold-400 font-mono text-xs tracking-[0.12em] uppercase">Halaman</p>
              <ul className="mt-4 space-y-1">
                {primaryNavItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-paper/85 hover:text-gold-400 inline-flex min-h-[44px] items-center text-sm transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-gold-400 font-mono text-xs tracking-[0.12em] uppercase">
                Pintasan
              </p>
              <ul className="mt-4 space-y-1">
                {footerSecondaryNavItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-paper/85 hover:text-gold-400 inline-flex min-h-[44px] items-center text-sm transition-colors"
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
            <div>
              <p className="text-gold-400 font-mono text-xs tracking-[0.12em] uppercase">
                Kanal & Kontak
              </p>
              <div className="mt-4 space-y-4">
                {instagram && (
                  <div>
                    <p className="text-navy-300 font-mono text-[11px] uppercase">Instagram</p>
                    <a
                      href={instagram.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-paper hover:text-gold-400 mt-1 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium transition-colors"
                    >
                      <span>{instagram.handle}</span>
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  </div>
                )}

                <div>
                  <p className="text-navy-300 font-mono text-[11px] uppercase">Email Resmi</p>
                  <div className="mt-1.5">
                    <Placeholder text={siteConfig.email} variant="inline" surface="dark" />
                  </div>
                </div>

                <div>
                  <p className="text-navy-300 font-mono text-[11px] uppercase">Sekretariat</p>
                  <div className="mt-1.5">
                    <Placeholder
                      text={siteConfig.secretariatAddress}
                      variant="inline"
                      surface="dark"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-line-dark text-navy-300 mt-10 flex flex-col gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            {siteConfig.organizationName} · {siteConfig.cabinetName} ({siteConfig.period})
          </p>
          <p className="font-mono">Kampus {siteConfig.campus}</p>
        </div>
      </Container>
    </footer>
  );
}
