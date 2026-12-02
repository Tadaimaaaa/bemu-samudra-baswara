import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";
import { getProgramList } from "@/lib/content";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";
import { PageHeaderBand } from "@/components/sections/PageHeaderBand";
import { ProgramCatalog } from "@/components/sections/ProgramCatalog";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Program Kerja",
  description: `Daftar dan status pelaksanaan program kerja ${siteConfig.cabinetName} per ${siteConfig.structureTerm}.`,
};

export default async function ProgramPage() {
  const { data: programs } = await getProgramList();

  return (
    <>
      <PageHeaderBand
        eyebrow={`Transparansi · ${siteConfig.cabinetName}`}
        title="Program Kerja"
        description={`Rencana, status pelaksanaan, dan penanggung jawab program kerja di seluruh ${siteConfig.structureTerm}.`}
      />

      <section data-surface="light" className="bg-paper text-ink section-space">
        <Container>
          {programs.length === 0 ? (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <aside className="border-line border-t pt-5 lg:col-span-4">
                <p className="text-label text-ink-muted">Status Program</p>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li className="border-line border-b pb-2.5">Direncanakan</li>
                  <li className="border-line border-b pb-2.5">Berjalan</li>
                  <li className="border-line border-b pb-2.5">Selesai</li>
                </ul>
              </aside>
              <div className="lg:col-span-8">
                <Placeholder
                  text="[ISI: daftar program kerja per Kementerian melalui Dashboard Admin (/admin/program)]"
                  variant="block"
                  surface="light"
                />
              </div>
            </div>
          ) : (
            <ProgramCatalog programs={programs} />
          )}
        </Container>
      </section>
    </>
  );
}
