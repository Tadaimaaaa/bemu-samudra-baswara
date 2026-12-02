import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getKabarBySlug } from "@/lib/content";
import { estimateReadingMinutes, formatTanggalIndonesia } from "@/lib/format";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";
import { RichText } from "@/components/ui/RichText";
import { PageHeaderBand } from "@/components/sections/PageHeaderBand";

export const revalidate = 60;

interface KabarDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: KabarDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { data: article } = await getKabarBySlug(slug);

  if (!article) {
    return {
      title: "Detail Kabar",
    };
  }

  return {
    title: article.judul,
    description: article.ringkasan,
  };
}

export default async function KabarDetailPage({ params }: KabarDetailPageProps) {
  const { slug } = await params;
  const { configured, data: article } = await getKabarBySlug(slug);

  if (configured && !article) {
    notFound();
  }

  if (!article) {
    return (
      <>
        <PageHeaderBand
          eyebrow={`Kabar / ${slug}`}
          title="Detail Kabar"
          description="Menunggu pengisian artikel berita di database Supabase."
        />
        <section data-surface="light" className="bg-paper text-ink section-space">
          <Container className="space-y-6">
            <Placeholder
              text={`[ISI: isi berita untuk slug "${slug}" melalui Dashboard Admin (/admin/kabar)]`}
              variant="block"
              surface="light"
            />
            <Link
              href="/kabar"
              className="text-navy-800 hover:text-navy-950 inline-flex min-h-[44px] items-center gap-2 font-mono text-xs uppercase underline underline-offset-4"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              Kembali ke Kabar
            </Link>
          </Container>
        </section>
      </>
    );
  }

  const minutes = estimateReadingMinutes(article.konten || article.ringkasan);

  return (
    <>
      <PageHeaderBand
        eyebrow={`${article.kategori} · ${formatTanggalIndonesia(article.tanggal)}`}
        title={article.judul}
        description={article.ringkasan}
        meta={
          <div className="text-navy-300 flex flex-wrap items-center gap-4 font-mono text-xs">
            <span>Estimasi baca: {minutes} menit</span>
            {article.penulis && <span>Penulis: {article.penulis}</span>}
          </div>
        }
      />

      <section data-surface="light" className="bg-paper text-ink section-space">
        <Container>
          <article className="mx-auto max-w-3xl space-y-8">
            {article.gambar_url ? (
              <div className="border-line relative aspect-[16/10] w-full overflow-hidden border bg-navy-900">
                <Image
                  src={article.gambar_url}
                  alt={article.judul}
                  fill
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="object-cover"
                />
              </div>
            ) : (
              <Placeholder
                text={`FOTO: Foto utama liputan "${article.judul}" (rasio 16:10)`}
                variant="photo"
                surface="light"
              />
            )}

            <RichText content={article.konten} />

            <div className="border-line border-t pt-6">
              <Link
                href="/kabar"
                className="text-navy-800 hover:text-navy-950 inline-flex min-h-[44px] items-center gap-2 font-mono text-xs uppercase underline underline-offset-4"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                Kembali ke daftar Kabar
              </Link>
            </div>
          </article>
        </Container>
      </section>
    </>
  );
}
