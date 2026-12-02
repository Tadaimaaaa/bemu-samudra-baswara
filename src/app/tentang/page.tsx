import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";
import { getSiteSettings } from "@/lib/content";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";
import { RichText } from "@/components/ui/RichText";
import { PageHeaderBand } from "@/components/sections/PageHeaderBand";
import { AnatomiLogoSection } from "@/components/sections/AnatomiLogoSection";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Tentang Kabinet",
  description: `Cerita kabinet, visi misi, makna Samudra Baswara, dan Anatomi Logo ${siteConfig.organizationName}.`,
};

export default async function TentangPage() {
  const { data: settings } = await getSiteSettings();

  return (
    <>
      <PageHeaderBand
        eyebrow={`${siteConfig.organizationName} · Periode ${siteConfig.period}`}
        title={siteConfig.cabinetName}
        description={`"${siteConfig.tagline}"`}
      />

      {/* Cerita kabinet & makna nama */}
      <section data-surface="light" className="bg-paper text-ink section-space">
        <Container className="space-y-16">
          <div className="border-line grid grid-cols-1 gap-8 border-t pt-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="text-label text-ink-muted">01 / Identitas Gerak</p>
              <h2 className="text-h2 text-navy-950 mt-2 font-bold">Makna Samudra Baswara</h2>
            </div>

            <div className="space-y-6 lg:col-span-8">
              <p className="text-body measure">
                Nama <strong className="text-navy-950 font-semibold">Samudra Baswara</strong>{" "}
                menjadi fondasi seluruh identitas kabinet. Setiap kata membawa makna tersendiri, dan
                keduanya saling melengkapi:
              </p>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="border-line bg-paper-2 border-t-2 border-t-navy-800 border p-6">
                  <p className="text-label text-navy-800">Samudra</p>
                  <p className="text-body mt-3">
                    Menggambarkan keluasan, kedalaman, dan kekuatan yang besar. Samudra tersusun
                    dari jutaan gelombang yang bergerak bersama, sebagaimana kabinet tersusun dari
                    banyak individu dengan ide dan potensi berbeda.
                  </p>
                </div>

                <div className="border-line bg-paper-2 border-t-2 border-t-gold-600 border p-6">
                  <p className="text-label text-navy-800">Baswara</p>
                  <p className="text-body mt-3">
                    Dapat dimaknai sebagai cahaya atau sinar yang memancarkan harapan. Cahaya ini
                    menjadi penuntun arah sekaligus penanda bahwa kekuatan harus menghasilkan
                    manfaat.
                  </p>
                </div>
              </div>

              <p className="border-gold-600 text-navy-950 border-l-2 pl-4 font-medium">
                Keduanya menyatu dalam satu filosofi: kekuatan besar yang bergerak bersama, memiliki
                arah, dan mampu menghadirkan cahaya perubahan.
              </p>

              <div className="border-line border-t pt-6">
                <p className="text-label text-ink-muted mb-3">Cerita Kabinet</p>
                {settings?.cerita_kabinet ? (
                  <RichText content={settings.cerita_kabinet} />
                ) : (
                  <Placeholder
                    text="[ISI: cerita latar belakang dan narasi kabinet melalui Dashboard Admin (/admin/identitas)]"
                    variant="block"
                    surface="light"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Visi & Misi */}
          <div className="border-line grid grid-cols-1 gap-8 border-t pt-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="text-label text-ink-muted">02 / Arah Kebijakan</p>
              <h2 className="text-h2 text-navy-950 mt-2 font-bold">Visi &amp; Misi</h2>
            </div>

            <div className="space-y-8 lg:col-span-8">
              <div>
                <p className="text-label text-navy-800">Visi</p>
                {settings?.visi ? (
                  <p className="text-h3 text-navy-950 measure mt-3 font-bold">{settings.visi}</p>
                ) : (
                  <div className="mt-3">
                    <Placeholder
                      text="[ISI: visi resmi Kabinet Samudra Baswara melalui Dashboard Admin (/admin/identitas)]"
                      variant="block"
                      surface="light"
                    />
                  </div>
                )}
              </div>

              <div className="border-line border-t pt-6">
                <p className="text-label text-navy-800">Misi</p>
                {settings && settings.misi.length > 0 ? (
                  <ol className="divide-line border-line mt-4 divide-y border-y">
                    {settings.misi.map((item, idx) => (
                      <li key={idx} className="flex items-baseline gap-4 py-4">
                        <span className="text-navy-700 font-mono text-xs font-bold">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <p className="text-body measure">{item}</p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <div className="mt-3">
                    <Placeholder
                      text="[ISI: daftar poin misi resmi Kabinet Samudra Baswara melalui Dashboard Admin (/admin/identitas)]"
                      variant="block"
                      surface="light"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Anatomi Logo (fitur penanda halaman Tentang) */}
      <AnatomiLogoSection />

      {/* Timeline periode */}
      <section data-surface="light" className="bg-paper text-ink section-space">
        <Container>
          <div className="border-line grid grid-cols-1 gap-8 border-t pt-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="text-label text-ink-muted">03 / Linimasa</p>
              <h2 className="text-h2 text-navy-950 mt-2 font-bold">Periode {siteConfig.period}</h2>
            </div>

            <div className="lg:col-span-8">
              {settings && settings.timeline.length > 0 ? (
                <ol className="border-navy-800 space-y-6 border-l-2 pl-6">
                  {settings.timeline.map((step, idx) => (
                    <li key={idx} className="relative">
                      <span
                        aria-hidden="true"
                        className="bg-gold-500 border-navy-950 absolute top-1.5 -left-[31px] h-3 w-3 border"
                      />
                      <p className="text-label text-navy-700">{step.periode}</p>
                      <h3 className="text-h3 text-navy-950 mt-1 font-bold">{step.judul}</h3>
                      {step.keterangan && (
                        <p className="text-body measure text-ink-muted mt-1">{step.keterangan}</p>
                      )}
                    </li>
                  ))}
                </ol>
              ) : (
                <Placeholder
                  text="[ISI: timeline periode kepengurusan 2026/2027 melalui Dashboard Admin (/admin/identitas)]"
                  variant="block"
                  surface="light"
                />
              )}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
