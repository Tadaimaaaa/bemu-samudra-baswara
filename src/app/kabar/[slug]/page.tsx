import type { Metadata } from "next";
import { PageSkeleton } from "@/components/sections/PageSkeleton";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = {
  title: "Detail Kabar",
  description: "Artikel berita dan laporan kegiatan Kabinet Samudra Baswara.",
};

interface KabarDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function KabarDetailPage({ params }: KabarDetailPageProps) {
  const { slug } = await params;

  return (
    <PageSkeleton
      eyebrow={`Kabar / ${slug}`}
      title="Detail Kabar"
      description="Format artikel editorial dengan lebar baris nyaman (maksimal 68 karakter) dan metadata publikasi."
      asideTitle="Metadata Artikel"
      asideItems={["Tanggal terbit Indonesia", "Kategori", "Penulis", "Estimasi waktu baca"]}
      placeholderText={`[ISI: isi berita MDX untuk slug "${slug}" dari content/kabar/]`}
    >
      <Placeholder
        text="FOTO: Foto utama liputan kegiatan (rasio 16:10)"
        variant="photo"
        surface="light"
      />
    </PageSkeleton>
  );
}
