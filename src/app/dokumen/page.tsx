import type { Metadata } from "next";
import { Download, FileText } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { getDokumenList } from "@/lib/content";
import { formatFileSizeKB, formatTanggalIndonesia } from "@/lib/format";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";
import { PageHeaderBand } from "@/components/sections/PageHeaderBand";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Dokumen Publik",
  description: `Arsip dokumen publik dan transparansi ${siteConfig.organizationName}.`,
};

export default async function DokumenPage() {
  const { data: docs } = await getDokumenList();

  return (
    <>
      <PageHeaderBand
        eyebrow="Transparansi"
        title="Dokumen Publik"
        description="Arsip AD/ART, surat keputusan, laporan kegiatan, dan berkas publik resmi dalam format PDF."
      />

      <section data-surface="light" className="bg-paper text-ink section-space">
        <Container>
          {docs.length === 0 ? (
            <Placeholder
              text="[ISI: unggah dokumen publik PDF (AD/ART, SK, laporan) melalui Dashboard Admin (/admin/dokumen)]"
              variant="block"
              surface="light"
            />
          ) : (
            <div className="divide-line border-line divide-y border-y">
              {docs.map((doc) => (
                <article
                  key={doc.id}
                  className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-4">
                    <FileText
                      className="text-navy-800 mt-1 h-5 w-5 shrink-0"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-ink-muted flex flex-wrap items-center gap-2 font-mono text-xs uppercase">
                        <span className="text-navy-800 font-semibold">{doc.kategori}</span>
                        <span>·</span>
                        <time dateTime={doc.tanggal}>{formatTanggalIndonesia(doc.tanggal)}</time>
                        <span>·</span>
                        <span>PDF {formatFileSizeKB(doc.ukuran_kb)}</span>
                      </div>
                      <h2 className="text-h3 text-navy-950 mt-1 font-bold">{doc.judul}</h2>
                    </div>
                  </div>

                  <a
                    href={doc.berkas_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border-navy-800 text-navy-800 hover:bg-navy-800 hover:text-paper inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-sm border px-4 py-2 font-mono text-xs font-semibold tracking-wider uppercase transition-colors"
                  >
                    <Download className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    <span>Unduh PDF</span>
                  </a>
                </article>
              ))}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
