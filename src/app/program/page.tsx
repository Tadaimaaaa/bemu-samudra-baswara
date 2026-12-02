import type { Metadata } from "next";
import Link from "next/link";
import { PageSkeleton } from "@/components/sections/PageSkeleton";

export const metadata: Metadata = {
  title: "Program Kerja",
  description: "Daftar program kerja Kabinet Samudra Baswara dengan filter Kementerian dan status.",
};

export default function ProgramPage() {
  return (
    <PageSkeleton
      eyebrow="Program Kerja"
      title="Agenda &amp; Program"
      description="Transparansi rencana, pelaksanaan, dan capaian program kerja di seluruh Kementerian."
      asideTitle="Filter &amp; Status"
      asideItems={["Direncanakan", "Berjalan", "Selesai", "Filter per Kementerian"]}
      placeholderText="[ISI: data program kerja di content/program/*.mdx (judul, kementerian, status, tujuan, waktu, penanggung jawab)]"
    >
      <div className="border-line border-t pt-4">
        <Link
          href="/program/contoh-kerangka"
          className="text-navy-800 hover:text-navy-950 inline-flex min-h-[44px] items-center font-mono text-xs underline underline-offset-4"
        >
          Pratinjau rute kerangka /program/[slug]
        </Link>
      </div>
    </PageSkeleton>
  );
}
