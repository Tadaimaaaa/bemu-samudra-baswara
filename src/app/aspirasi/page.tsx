import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { PageHeaderBand } from "@/components/sections/PageHeaderBand";
import { AspirasiForm } from "@/components/sections/AspirasiForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sampaikan Aspirasi",
  description: `Kanal aspirasi resmi mahasiswa ${siteConfig.campus} yang diteruskan dan ditindaklanjuti oleh ${siteConfig.aspirationHandler}.`,
};

export default function AspirasiPage() {
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

  return (
    <>
      <PageHeaderBand
        eyebrow={`Kanal Mahasiswa · ${siteConfig.cabinetName}`}
        title="Sampaikan Aspirasi"
        description={`Laporan, masukan, dan aspirasi mahasiswa diteruskan langsung ke ${siteConfig.aspirationHandler} untuk ditinjau dan ditindaklanjuti.`}
      />

      <section data-surface="light" className="bg-paper text-ink section-space">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <aside className="border-line space-y-6 border-t pt-5 lg:col-span-4">
              <div>
                <p className="text-label text-ink-muted">Alur Penanganan</p>
                <p className="text-body mt-2 text-sm">
                  Setiap kiriman masuk ke sistem internal yang dikelola oleh{" "}
                  <strong className="text-navy-950 font-semibold">
                    {siteConfig.aspirationHandler}
                  </strong>{" "}
                  {siteConfig.organizationName}.
                </p>
              </div>

              <div className="border-line border-t pt-5">
                <p className="text-label text-ink-muted">Privasi &amp; Anonimitas</p>
                <ul className="mt-3 space-y-2.5 text-sm text-ink-muted">
                  <li>
                    Bila opsi <strong className="text-ink">Kirim sebagai anonim</strong> aktif, nama
                    dan kontak tidak dikirim maupun disimpan di basis data.
                  </li>
                  <li>Isi aspirasi tidak dipublikasikan ke halaman umum tanpa persetujuan.</li>
                  <li>
                    Alamat IP hanya dipakai sementara dalam bentuk hash terenkripsi untuk membatasi
                    spam.
                  </li>
                </ul>
              </div>
            </aside>

            <div className="lg:col-span-8">
              <AspirasiForm turnstileSiteKey={turnstileSiteKey} />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
