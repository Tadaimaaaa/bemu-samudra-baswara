import type { Metadata } from "next";
import { PageSkeleton } from "@/components/sections/PageSkeleton";

export const metadata: Metadata = {
  title: "Dokumen Publik",
  description: "Arsip dokumen publik dan transparansi BEMU REMA UPI YPTK Padang.",
};

export default function DokumenPage() {
  return (
    <PageSkeleton
      eyebrow="Transparansi"
      title="Dokumen Publik"
      description="Daftar dokumen resmi (AD/ART, SK, laporan, dan berkas transparansi) dalam format PDF."
      asideTitle="Format Daftar"
      asideItems={["Judul dokumen", "Kategori", "Tanggal terbit", "Ukuran berkas (KB/MB)"]}
      placeholderText="[ISI: daftar file PDF publik di content/dokumen/ dan berkas di public/documents/]"
    />
  );
}
