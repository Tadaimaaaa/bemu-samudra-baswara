import type { Metadata } from "next";
import { ArrowUpRight, MapPin } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { getSiteSettings } from "@/lib/content";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Placeholder } from "@/components/ui/Placeholder";
import { PageHeaderBand } from "@/components/sections/PageHeaderBand";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Kontak & Sekretariat",
  description: `Informasi kontak resmi, Instagram, dan sekretariat ${siteConfig.organizationName}.`,
};

export default async function KontakPage() {
  const { data: settings } = await getSiteSettings();
  const instagram = siteConfig.socials[0];
  const email = settings?.email_resmi ?? null;
  const address = settings?.alamat_sekretariat ?? siteConfig.secretariatAddress;
  const mapsUrl = settings?.maps_url ?? null;
  const hours = settings?.jam_layanan ?? null;

  return (
    <>
      <PageHeaderBand
        eyebrow="Hubungi Kami"
        title="Kontak &amp; Sekretariat"
        description={`Kanal komunikasi resmi ${siteConfig.organizationName} (${siteConfig.cabinetName}).`}
      />

      <section data-surface="light" className="bg-paper text-ink section-space">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-8 lg:col-span-6">
              {instagram && (
                <div className="border-line border-t pt-5">
                  <p className="text-label text-ink-muted">Instagram Resmi</p>
                  <a
                    href={instagram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-h3 text-navy-900 hover:text-navy-700 mt-2 inline-flex min-h-[44px] items-center gap-2 font-bold underline underline-offset-4"
                  >
                    <span>{instagram.handle}</span>
                    <ArrowUpRight className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </div>
              )}

              <div className="border-line border-t pt-5">
                <p className="text-label text-ink-muted">Email Resmi</p>
                {email ? (
                  <a
                    href={`mailto:${email}`}
                    className="text-h3 text-navy-900 hover:text-navy-700 mt-2 inline-flex min-h-[44px] items-center font-bold underline underline-offset-4"
                  >
                    {email}
                  </a>
                ) : (
                  <div className="mt-3">
                    <Placeholder text={siteConfig.email} variant="inline" surface="light" />
                  </div>
                )}
              </div>

              <div className="border-line border-t pt-5">
                <p className="text-label text-ink-muted">Alamat Sekretariat</p>
                {address ? (
                  <p className="text-body measure mt-2">{address}</p>
                ) : (
                  <div className="mt-3">
                    <Placeholder
                      text={siteConfig.secretariatAddress}
                      variant="inline"
                      surface="light"
                    />
                  </div>
                )}
              </div>

              <div className="border-line border-t pt-5">
                <p className="text-label text-ink-muted">Jam Layanan</p>
                {hours ? (
                  <p className="text-body mt-2">{hours}</p>
                ) : (
                  <div className="mt-3">
                    <Placeholder
                      text="[ISI: jam operasional sekretariat melalui Dashboard Admin (/admin/identitas)]"
                      variant="inline"
                      surface="light"
                    />
                  </div>
                )}
              </div>

              <div className="border-line border-t pt-5">
                <p className="text-label text-ink-muted">Aspirasi Mahasiswa</p>
                <p className="text-body measure text-ink-muted mt-2">
                  Untuk menyampaikan aspirasi atau keluhan mahasiswa kepada{" "}
                  <strong className="text-ink font-semibold">{siteConfig.aspirationHandler}</strong>
                  , gunakan halaman aspirasi resmi.
                </p>
                <div className="mt-4">
                  <Button href="/aspirasi" variant="primary">
                    Buka Form Aspirasi
                  </Button>
                </div>
              </div>
            </div>

            {/* Blok peta statis ringan tanpa embed iframe berat */}
            <div className="lg:col-span-6">
              <div className="bg-navy-950 text-paper border-line-dark flex h-full flex-col justify-between border p-6 sm:p-8">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gold-400 font-mono text-xs tracking-[0.12em] uppercase">
                      Lokasi Kampus
                    </span>
                    <MapPin
                      className="text-gold-400 h-5 w-5"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                  <h2 className="text-h2 text-paper font-bold">{siteConfig.campus}</h2>
                  <p className="text-body text-navy-100">
                    {address ??
                      "Lokasi sekretariat akan ditampilkan setelah diisi melalui Dashboard Admin (/admin/identitas)."}
                  </p>
                </div>

                {/* Skema visual garis koordinat ringan pengganti iframe peta */}
                <div
                  aria-hidden="true"
                  className="border-line-dark bg-navy-900 my-8 flex h-48 items-center justify-center border"
                >
                  <div className="text-center">
                    <p className="text-gold-400 font-mono text-xs tracking-widest uppercase">
                      Peta Statis Ringan
                    </p>
                    <p className="text-navy-300 mt-1 font-mono text-[11px]">
                      Tanpa embed berat demi hemat kuota mahasiswa
                    </p>
                  </div>
                </div>

                <div>
                  {mapsUrl ? (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-gold-500 text-navy-950 hover:bg-gold-400 inline-flex min-h-[44px] items-center gap-2 rounded-sm px-5 py-2.5 text-sm font-semibold transition-colors"
                    >
                      <span>Buka di Google Maps</span>
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  ) : (
                    <Placeholder
                      text="[ISI: tautan Google Maps sekretariat melalui Dashboard Admin (/admin/identitas)]"
                      variant="inline"
                      surface="dark"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
