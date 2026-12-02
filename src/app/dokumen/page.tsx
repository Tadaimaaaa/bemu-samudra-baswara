import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";
import { getDokumenList, getKementerianLogoList } from "@/lib/content";
import { Container } from "@/components/ui/Container";
import { PageHeaderBand } from "@/components/sections/PageHeaderBand";
import { DokumenHub } from "@/components/sections/DokumenHub";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Unduhan & Dokumen",
  description: `Pusat unduhan logo resmi, dokumen transparansi, dan sertifikat ${siteConfig.organizationName}.`,
};

export default async function DokumenPage() {
  const [docsRes, kementerianLogosRes] = await Promise.all([
    getDokumenList(),
    getKementerianLogoList(),
  ]);

  return (
    <>
      <PageHeaderBand
        eyebrow="Transparansi & Unduhan"
        title="Pusat Unduhan & Dokumen"
        description={`Pilih dan unduh aset logo resmi, dokumen transparansi, atau sertifikat kegiatan ${siteConfig.organizationName}.`}
      />

      <section data-surface="light" className="bg-paper text-ink section-space">
        <Container>
          <DokumenHub docs={docsRes.data} kementerianLogos={kementerianLogosRes.data} />
        </Container>
      </section>
    </>
  );
}
