import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";
import { PageSkeleton } from "@/components/sections/PageSkeleton";
import { Placeholder } from "@/components/ui/Placeholder";

export const metadata: Metadata = {
  title: "Kontak & Sekretariat",
  description: `Kontak resmi dan informasi sekretariat ${siteConfig.organizationName}.`,
};

export default function KontakPage() {
  const instagram = siteConfig.socials[0];

  return (
    <PageSkeleton
      eyebrow="Hubungi Kami"
      title="Kontak &amp; Sekretariat"
      description="Informasi kanal komunikasi resmi dan lokasi sekretariat BEMU REMA UPI YPTK Padang."
      asideTitle="Kanal Resmi"
      asideItems={[
        instagram ? `Instagram: ${instagram.handle}` : "Instagram resmi",
        "Email resmi (menunggu pengisian)",
        "Alamat sekretariat (menunggu pengisian)",
        "Peta lokasi statis ringan",
      ]}
      placeholderText="[ISI: detail jam layanan sekretariat dan peta lokasi statis untuk halaman Kontak]"
    >
      <div className="border-line space-y-4 border-t pt-6">
        <div>
          <p className="text-label text-ink-muted">Instagram Resmi</p>
          {instagram && (
            <a
              href={instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-navy-800 hover:text-navy-950 mt-1 inline-flex min-h-[44px] items-center font-medium underline underline-offset-4"
            >
              {instagram.handle}
            </a>
          )}
        </div>

        <div>
          <p className="text-label text-ink-muted">Email Resmi</p>
          <div className="mt-2">
            <Placeholder text={siteConfig.email} variant="inline" surface="light" />
          </div>
        </div>

        <div>
          <p className="text-label text-ink-muted">Alamat Sekretariat</p>
          <div className="mt-2">
            <Placeholder text={siteConfig.secretariatAddress} variant="inline" surface="light" />
          </div>
        </div>
      </div>
    </PageSkeleton>
  );
}
