import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";
import { getKabarList } from "@/lib/content";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";
import { PageHeaderBand } from "@/components/sections/PageHeaderBand";
import { KabarCatalog } from "@/components/sections/KabarCatalog";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Kabar & Kegiatan",
  description: `Rilis resmi, catatan kegiatan, dan kabar terbaru ${siteConfig.organizationName}.`,
};

export default async function KabarPage() {
  const { data: articles } = await getKabarList();

  return (
    <>
      <PageHeaderBand
        eyebrow={`Publikasi · ${siteConfig.cabinetName}`}
        title="Kabar &amp; Kegiatan"
        description="Berita kegiatan, pernyataan resmi, dan dokumentasi tertulis Kabinet Samudra Baswara."
      />

      <section data-surface="light" className="bg-paper text-ink section-space">
        <Container>
          {articles.length === 0 ? (
            <Placeholder
              text="[ISI: daftar berita dan rilis kegiatan melalui Dashboard Admin (/admin/kabar)]"
              variant="block"
              surface="light"
            />
          ) : (
            <KabarCatalog articles={articles} />
          )}
        </Container>
      </section>
    </>
  );
}
