import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";
import { PageSkeleton } from "@/components/sections/PageSkeleton";

export const metadata: Metadata = {
  title: "Sampaikan Aspirasi",
  description: `Kanal aspirasi mahasiswa UPI YPTK Padang yang ditindaklanjuti oleh ${siteConfig.aspirationHandler}.`,
};

export default function AspirasiPage() {
  return (
    <PageSkeleton
      eyebrow="Kanal Mahasiswa"
      title="Sampaikan Aspirasi"
      description={`Aspirasi yang dikirim melalui halaman ini diteruskan dan ditindaklanjuti oleh ${siteConfig.aspirationHandler}.`}
      asideTitle="Ketentuan Kanal"
      asideItems={[
        `Penindak lanjut: ${siteConfig.aspirationHandler}`,
        "Mendukung opsi anonim atau identitas opsional",
        "Validasi server + proteksi anti-spam (Fase 6)",
        "Estimasi waktu tanggapan belum dicantumkan sebelum ketetapan resmi",
      ]}
      placeholderText="[ISI: form aspirasi (kategori, isi aspirasi, opsi anonim, proteksi Turnstile/hCaptcha) akan dibangun pada Fase 6]"
    />
  );
}
