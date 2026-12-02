import type { Metadata } from "next";
import { PageSkeleton } from "@/components/sections/PageSkeleton";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = {
  title: "Galeri Dokumentasi",
  description: "Arsip foto kegiatan Kabinet Samudra Baswara periode 2026/2027.",
};

export default function GaleriPage() {
  return (
    <PageSkeleton
      eyebrow="Dokumentasi"
      title="Galeri Kegiatan"
      description="Arsip visual kegiatan mahasiswa selama masa kepengurusan Kabinet Samudra Baswara."
      asideTitle="Ketentuan Galeri"
      asideItems={[
        "Hanya foto kegiatan asli (minimal 10 foto awal)",
        "Dikelompokkan per kegiatan",
        "Lightbox dengan navigasi keyboard",
        "Lazy-load ketat untuk kuota hemat",
      ]}
      placeholderText="[ISI: daftar album kegiatan dan keterangan foto di galeri]"
    >
      <Placeholder
        text="FOTO: Arsip foto dokumentasi kegiatan asli (minimal 10 foto untuk awal)"
        variant="photo"
        surface="light"
      />
    </PageSkeleton>
  );
}
