import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";
import { getDokumenList, getKementerianLogoList } from "@/lib/content";
import { DokumenHub } from "@/components/sections/DokumenHub";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Unduhan & Dokumen",
  description: `Pusat unduhan logo resmi, dokumen transparansi, dan sertifikat ${siteConfig.organizationName}.`,
};

export default async function DokumenPage() {
  const [docsRes, kementerianLogosRes] = await Promise.all([
    getDokumenList(),
    getKementerianLogoList(),
  ]);

  return <DokumenHub docs={docsRes.data} kementerianLogos={kementerianLogosRes.data} />;
}
