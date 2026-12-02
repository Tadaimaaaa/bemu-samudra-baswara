import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";
import { getGaleriAlbums } from "@/lib/content";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";
import { PageHeaderBand } from "@/components/sections/PageHeaderBand";
import { GaleriBrowser } from "@/components/sections/GaleriBrowser";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Galeri Dokumentasi",
  description: `Arsip foto kegiatan asli ${siteConfig.cabinetName} periode ${siteConfig.period}.`,
};

export default async function GaleriPage() {
  const { data: albums } = await getGaleriAlbums();

  return (
    <>
      <PageHeaderBand
        eyebrow="Arsip Visual"
        title="Galeri Kegiatan"
        description="Dokumentasi kegiatan mahasiswa selama masa kepengurusan Kabinet Samudra Baswara, dikelompokkan per album."
      />

      <section data-surface="light" className="bg-paper text-ink section-space">
        <Container>
          {albums.length === 0 ? (
            <div className="space-y-6">
              <Placeholder
                text="[ISI: buat album kegiatan dan unggah minimal 10 foto kegiatan asli melalui Dashboard Admin (/admin/galeri)]"
                variant="block"
                surface="light"
              />
              <Placeholder
                text="FOTO: Dokumentasi kegiatan asli kabinet (tidak menggunakan foto stock)"
                variant="photo"
                surface="light"
              />
            </div>
          ) : (
            <GaleriBrowser albums={albums} />
          )}
        </Container>
      </section>
    </>
  );
}
