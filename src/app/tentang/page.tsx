import type { Metadata } from "next";
import { PageSkeleton } from "@/components/sections/PageSkeleton";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = {
  title: "Tentang Kabinet",
  description:
    "Profil Kabinet Samudra Baswara, ruang visi dan misi, serta Anatomi Logo BEMU REMA UPI YPTK Padang.",
};

export default function TentangPage() {
  return (
    <PageSkeleton
      eyebrow="Tentang Kabinet"
      title="Kabinet Samudra Baswara"
      description="Kekuatan besar yang bergerak bersama, memiliki arah, dan mampu menghadirkan cahaya perubahan."
      asideTitle="Struktur Halaman"
      asideItems={[
        "Cerita & arah gerak kabinet",
        "Ruang Visi dan Misi resmi",
        "Anatomi Logo (4 elemen resmi)",
        "Timeline periode 2026/2027",
      ]}
      placeholderText="[ISI: cerita kabinet, teks resmi Visi, dan poin-poin resmi Misi Kabinet Samudra Baswara]"
    >
      <div id="anatomi-logo" className="border-line space-y-4 border-t pt-6">
        <p className="text-label text-ink-muted">Anatomi Logo (4 Elemen Resmi)</p>
        <ol className="divide-line divide-y border-y border-line">
          <li className="py-3">
            <strong className="font-display text-navy-900">1. Gelombang Samudra</strong> — Kekuatan,
            Persatuan, Pergerakan. Menggambarkan berbagai aspirasi dan potensi mahasiswa yang
            bergerak bersama.
          </li>
          <li className="py-3">
            <strong className="font-display text-navy-900">2. Pilar Tegak di Bagian Tengah</strong>{" "}
            — Keteguhan, Kepemimpinan, Teknologi.
          </li>
          <li className="py-3">
            <strong className="font-display text-navy-900">3. Cahaya Keemasan</strong> — Harapan,
            Visi, Dampak (Baswara).
          </li>
          <li className="py-3">
            <strong className="font-display text-navy-900">4. Lengkungan Keemasan</strong> —
            Perlindungan, Kesatuan, Cita-cita.
          </li>
        </ol>
        <Placeholder
          text="[ISI: timeline periode kepengurusan 2026/2027 untuk halaman Tentang]"
          variant="block"
          surface="light"
        />
      </div>
    </PageSkeleton>
  );
}
