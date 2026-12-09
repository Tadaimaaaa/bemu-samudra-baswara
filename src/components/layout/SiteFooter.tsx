import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { footerSecondaryNavItems, primaryNavItems } from "@/lib/navigation";
import { getSiteSettings } from "@/lib/content";
import { siteConfig } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { CabinetLogoSlot } from "@/components/logo/CabinetLogoSlot";
import { FooterTopWave } from "@/components/layout/FooterTopWave";

const ICON_BTN_CLASS =
  "border-line bg-paper text-navy-950 hover:border-navy-950 hover:bg-navy-950 hover:text-gold-400 inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-colors";

export async function SiteFooter() {
  const { data: settings } = await getSiteSettings();
  const instagram = siteConfig.socials[0];
  const email = settings?.email_resmi ?? null;
  const mapsUrl = settings?.maps_url ?? null;

  return (
    <footer data-surface="light" className="bg-paper-2 text-ink relative">
      <FooterTopWave />

      <Container className="py-8 md:py-9">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Blok identitas & aspirasi */}
          <div className="space-y-3 lg:col-span-4">
            <div className="flex items-center gap-3">
              <CabinetLogoSlot variant="full-color" className="h-10 w-10 shrink-0" />
              <div>
                <p className="text-navy-700 font-mono text-[11px] tracking-[0.12em] uppercase">
                  {siteConfig.organizationName} · {siteConfig.period}
                </p>
                <h2 className="font-display text-navy-950 text-lg font-bold">
                  {siteConfig.cabinetName}
                </h2>
              </div>
            </div>

            <p className="text-ink-muted text-sm leading-snug">
              &ldquo;{siteConfig.tagline}&rdquo;
            </p>

            <p className="border-navy-800 text-ink-muted border-l-2 pl-3 text-xs leading-snug">
              Kanal aspirasi resmi mahasiswa diteruskan dan ditindaklanjuti oleh{" "}
              <strong className="text-navy-950 font-semibold">
                {siteConfig.aspirationHandler}
              </strong>
              .
            </p>

            <div className="pt-0.5">
              <Button href="/aspirasi" variant="primary" className="min-h-[38px] px-4 py-2 text-xs">
                Sampaikan Aspirasi
              </Button>
            </div>
          </div>

          {/* Navigasi situs */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-12 lg:col-span-5">
            <div className="sm:col-span-7">
              <p className="text-label text-navy-800 font-semibold">Halaman</p>
              <ul className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1">
                {primaryNavItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-ink-muted hover:text-navy-950 inline-flex py-1 text-sm transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="sm:col-span-5">
              <p className="text-label text-navy-800 font-semibold">Pintasan</p>
              <ul className="mt-2.5 space-y-1">
                {footerSecondaryNavItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-ink-muted hover:text-navy-950 inline-flex py-1 text-sm transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Kanal resmi & kontak */}
          <div className="lg:col-span-3">
            <p className="text-label text-navy-800 font-semibold">Kanal &amp; Kontak</p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              {instagram && (
                <a
                  href={instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Instagram ${instagram.handle}`}
                  title={`Instagram ${instagram.handle}`}
                  className={ICON_BTN_CLASS}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
              )}

              {email ? (
                <a
                  href={`mailto:${email}`}
                  aria-label={`Email ${email}`}
                  title={`Email ${email}`}
                  className={ICON_BTN_CLASS}
                >
                  <Mail className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </a>
              ) : (
                <Link
                  href="/kontak"
                  aria-label="Email & Kontak Resmi"
                  title="Email & Kontak Resmi"
                  className={ICON_BTN_CLASS}
                >
                  <Mail className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </Link>
              )}

              {mapsUrl ? (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Lokasi Sekretariat di Peta"
                  title="Lokasi Sekretariat di Peta"
                  className={ICON_BTN_CLASS}
                >
                  <MapPin className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </a>
              ) : (
                <Link
                  href="/kontak"
                  aria-label="Lokasi Sekretariat"
                  title="Lokasi Sekretariat"
                  className={ICON_BTN_CLASS}
                >
                  <MapPin className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="border-line text-ink-muted mt-6 flex flex-col gap-2 border-t pt-4 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 BEMU UPI &ldquo;YPTK&rdquo; Padang. All Rights Reserved.</p>
          <p>
            Developed by{" "}
            <a
              href={siteConfig.developer.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-navy-950 hover:text-navy-700 font-semibold underline underline-offset-4 transition-colors"
            >
              {siteConfig.developer.name}
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
}
