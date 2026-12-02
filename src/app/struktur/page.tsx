import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";
import { PageSkeleton } from "@/components/sections/PageSkeleton";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = {
  title: "Struktur Kabinet",
  description: `Jajaran pimpinan dan ${siteConfig.structureTerm} ${siteConfig.cabinetName}.`,
};

export default function StrukturPage() {
  return (
    <PageSkeleton
      eyebrow="Kepengurusan"
      title="Struktur Kabinet"
      description="Susunan pimpinan utama dan jajaran Kementerian Kabinet Samudra Baswara periode 2026/2027."
      asideTitle="Jajaran Pimpinan"
      asideItems={siteConfig.leadership}
      placeholderText="[ISI: daftar lengkap Kementerian, nama pengurus, jabatan, dan bidang di content/pengurus/]"
    >
      <Placeholder
        text="FOTO: Potret pengurus seragam (rasio 4:5, minimal 800 px)"
        variant="photo"
        surface="light"
        aspectClass="aspect-[4/5] max-w-sm"
      />
    </PageSkeleton>
  );
}
