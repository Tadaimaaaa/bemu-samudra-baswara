import { siteConfig } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Placeholder } from "@/components/ui/Placeholder";

export default function HomePage() {
  return (
    <>
      {/* Band Hero Kerangka (satu rumpun navy-950 -> navy-800 + satu busur emas terpotong) */}
      <section className="text-paper relative overflow-hidden bg-[linear-gradient(160deg,var(--navy-950)_0%,var(--navy-800)_100%)] pt-28 pb-16 md:pt-36 md:pb-24">
        <svg
          aria-hidden="true"
          viewBox="0 0 600 600"
          className="text-gold-500/20 pointer-events-none absolute -top-24 -right-24 h-[340px] w-[340px] md:-top-32 md:-right-20 md:h-[520px] md:w-[520px]"
          fill="none"
        >
          <path
            d="M120 490 A230 230 0 1 1 510 210"
            stroke="currentColor"
            strokeWidth="28"
            strokeLinecap="butt"
          />
        </svg>

        <Container className="relative">
          <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="text-gold-400 font-mono text-xs tracking-[0.12em] uppercase">
                {siteConfig.organizationName} · Periode {siteConfig.period}
              </p>
              <h1 className="text-display-xl text-paper mt-4 font-bold">
                {siteConfig.cabinetName}
              </h1>
              <p className="text-body measure text-navy-100 mt-5 text-lg">
                &ldquo;{siteConfig.tagline}&rdquo;
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/program" variant="primary">
                  Lihat Program Kerja
                </Button>
                <Button href="/aspirasi" variant="secondary-dark">
                  Sampaikan Aspirasi
                </Button>
              </div>
            </div>

            <div className="lg:col-span-4">
              <Placeholder
                text="FOTO: Dokumentasi resmi atau simbol kabinet di Hero Beranda"
                variant="photo"
                surface="dark"
                aspectClass="aspect-[4/5]"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Kerangka Section Beranda (tata letak asimetris, diisi penuh pada Fase 4) */}
      <section data-surface="light" className="bg-paper text-ink section-space">
        <Container className="space-y-16 md:space-y-24">
          {/* Kerangka Manifesto */}
          <div className="border-line grid grid-cols-1 gap-6 border-t pt-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-4">
              <p className="text-label text-ink-muted">01 / Sikap Kabinet</p>
              <h2 className="text-h2 text-navy-900 mt-2 font-bold">Manifesto</h2>
            </div>
            <div className="lg:col-span-8">
              <Placeholder
                text="[ISI: 2-3 kalimat sikap resmi Kabinet Samudra Baswara untuk section Manifesto Beranda]"
                variant="block"
                surface="light"
              />
            </div>
          </div>

          {/* Kerangka Program Unggulan */}
          <div className="border-line grid grid-cols-1 gap-6 border-t pt-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <p className="text-label text-ink-muted">02 / Agenda Utama</p>
              <h2 className="text-h2 text-navy-900 mt-2 font-bold">Program Unggulan</h2>
              <p className="text-body measure text-ink-muted mt-3">
                Daftar bernomor program unggulan kabinet akan disusun pada Fase 4.
              </p>
              <div className="mt-6">
                <Button href="/program" variant="secondary">
                  Buka halaman Program
                </Button>
              </div>
            </div>
            <div className="lg:col-span-7">
              <Placeholder
                text="[ISI: daftar program kerja unggulan beserta penanggung jawab dan tautan detail]"
                variant="block"
                surface="light"
              />
            </div>
          </div>

          {/* Kerangka Struktur & Kabar Terbaru */}
          <div className="border-line grid grid-cols-1 gap-10 border-t pt-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <p className="text-label text-ink-muted">03 / Kepengurusan</p>
              <h2 className="text-h3 text-navy-900 font-bold">Pimpinan &amp; Kementerian</h2>
              <Placeholder
                text="[ISI: teaser pimpinan kabinet (Presiden Mahasiswa, Wakil Presiden Mahasiswa, Sekretaris Negara, Sekretaris Kabinet)]"
                variant="block"
                surface="light"
              />
              <Button href="/struktur" variant="secondary">
                Lihat Struktur Lengkap
              </Button>
            </div>

            <div className="space-y-4 lg:col-span-7">
              <p className="text-label text-ink-muted">04 / Publikasi</p>
              <h2 className="text-h3 text-navy-900 font-bold">Kabar Terbaru</h2>
              <Placeholder
                text="FOTO: Foto kegiatan utama terbaru untuk blok kabar editorial"
                variant="photo"
                surface="light"
                aspectClass="aspect-[16/10]"
              />
              <Placeholder
                text="[ISI: ringkasan 1 berita utama dan 2 berita pendukung dari Kabinet Samudra Baswara]"
                variant="block"
                surface="light"
              />
              <Button href="/kabar" variant="secondary">
                Arsip Kabar
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
