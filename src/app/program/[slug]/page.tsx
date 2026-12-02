import type { Metadata } from "next";
import { PageSkeleton } from "@/components/sections/PageSkeleton";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = {
  title: "Detail Program Kerja",
  description: "Rincian latar belakang, tujuan, dan rangkaian kegiatan program kerja kabinet.",
};

interface ProgramDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProgramDetailPage({ params }: ProgramDetailPageProps) {
  const { slug } = await params;

  return (
    <PageSkeleton
      eyebrow={`Program / ${slug}`}
      title="Detail Program Kerja"
      description="Halaman rincian program kerja yang memuat latar belakang, tujuan, rangkaian kegiatan, dan dokumentasi."
      asideTitle="Informasi Program"
      asideItems={[
        "Kementerian penanggung jawab",
        "Status pelaksanaan",
        "Rentang tanggal",
        "Dokumentasi",
      ]}
      placeholderText={`[ISI: konten detail program kerja untuk slug "${slug}" dari content/program/]`}
    >
      <Placeholder
        text="FOTO: Dokumentasi pelaksanaan program kerja (rasio 16:10)"
        variant="photo"
        surface="light"
      />
    </PageSkeleton>
  );
}
