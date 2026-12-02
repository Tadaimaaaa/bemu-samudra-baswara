import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getProgramBySlug } from "@/lib/content";
import { formatTanggalIndonesia } from "@/lib/format";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";
import { RichText } from "@/components/ui/RichText";
import { PageHeaderBand } from "@/components/sections/PageHeaderBand";

export const revalidate = 60;

interface ProgramDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProgramDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { data: program } = await getProgramBySlug(slug);

  if (!program) {
    return {
      title: "Detail Program Kerja",
    };
  }

  return {
    title: program.judul,
    description: program.ringkasan,
  };
}

export default async function ProgramDetailPage({ params }: ProgramDetailPageProps) {
  const { slug } = await params;
  const { configured, data: program } = await getProgramBySlug(slug);

  if (configured && !program) {
    notFound();
  }

  if (!program) {
    return (
      <>
        <PageHeaderBand
          eyebrow={`Program / ${slug}`}
          title="Detail Program Kerja"
          description="Menunggu pengisian data program kerja di database Supabase."
        />
        <section data-surface="light" className="bg-paper text-ink section-space">
          <Container className="space-y-6">
            <Placeholder
              text={`[ISI: detail program kerja untuk slug "${slug}" melalui Dashboard Admin (/admin/program)]`}
              variant="block"
              surface="light"
            />
            <Link
              href="/program"
              className="text-navy-800 hover:text-navy-950 inline-flex min-h-[44px] items-center gap-2 font-mono text-xs uppercase underline underline-offset-4"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              Kembali ke daftar program
            </Link>
          </Container>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeaderBand
        eyebrow={`${program.kementerian} · ${program.status}`}
        title={program.judul}
        description={program.ringkasan}
      />

      <section data-surface="light" className="bg-paper text-ink section-space">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <aside className="border-line space-y-5 border-t pt-5 lg:col-span-4">
              <div>
                <p className="text-label text-ink-muted">Kementerian</p>
                <p className="mt-1 font-medium">{program.kementerian}</p>
              </div>
              <div className="border-line border-t pt-4">
                <p className="text-label text-ink-muted">Status</p>
                <p className="mt-1 font-mono text-sm uppercase">{program.status}</p>
              </div>
              {program.tanggal_mulai && (
                <div className="border-line border-t pt-4">
                  <p className="text-label text-ink-muted">Waktu Pelaksanaan</p>
                  <p className="mt-1 font-mono text-sm">
                    {formatTanggalIndonesia(program.tanggal_mulai)}
                    {program.tanggal_selesai
                      ? ` — ${formatTanggalIndonesia(program.tanggal_selesai)}`
                      : ""}
                  </p>
                </div>
              )}
              {program.penanggung_jawab && (
                <div className="border-line border-t pt-4">
                  <p className="text-label text-ink-muted">Penanggung Jawab</p>
                  <p className="mt-1">{program.penanggung_jawab}</p>
                </div>
              )}

              <div className="border-line border-t pt-4">
                <Link
                  href="/program"
                  className="text-navy-800 hover:text-navy-950 inline-flex min-h-[44px] items-center gap-2 font-mono text-xs uppercase underline underline-offset-4"
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  Semua Program Kerja
                </Link>
              </div>
            </aside>

            <div className="space-y-8 lg:col-span-8">
              {program.gambar_url ? (
                <div className="border-line relative aspect-[16/10] w-full overflow-hidden border bg-navy-900">
                  <Image
                    src={program.gambar_url}
                    alt={program.judul}
                    fill
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    className="object-cover"
                  />
                </div>
              ) : (
                <Placeholder
                  text={`FOTO: Dokumentasi kegiatan "${program.judul}" (rasio 16:10)`}
                  variant="photo"
                  surface="light"
                />
              )}

              {program.konten ? (
                <RichText content={program.konten} />
              ) : (
                <Placeholder
                  text="[ISI: latar belakang, tujuan, dan rangkaian kegiatan program kerja melalui /admin/program]"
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
