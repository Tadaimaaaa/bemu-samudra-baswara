import type { Metadata } from "next";
import Link from "next/link";
import { PageSkeleton } from "@/components/sections/PageSkeleton";

export const metadata: Metadata = {
  title: "Kabar & Kegiatan",
  description: "Laporan kegiatan, rilis resmi, dan kabar mahasiswa BEMU REMA UPI YPTK Padang.",
};

export default function KabarPage() {
  return (
    <PageSkeleton
      eyebrow="Publikasi"
      title="Kabar &amp; Kegiatan"
      description="Dokumentasi tulisan dan rilis kegiatan resmi Kabinet Samudra Baswara."
      asideTitle="Struktur Daftar"
      asideItems={["Filter kategori", "Urutan terbaru", "Estimasi waktu baca", "Artikel MDX"]}
      placeholderText="[ISI: daftar artikel dan berita kegiatan di content/kabar/*.mdx]"
    >
      <div className="border-line border-t pt-4">
        <Link
          href="/kabar/contoh-kerangka"
          className="text-navy-800 hover:text-navy-950 inline-flex min-h-[44px] items-center font-mono text-xs underline underline-offset-4"
        >
          Pratinjau rute kerangka /kabar/[slug]
        </Link>
      </div>
    </PageSkeleton>
  );
}
