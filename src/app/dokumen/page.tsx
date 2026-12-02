import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";
import { getDokumenList, getKementerianLogoList, getSertifikatKegiatanList } from "@/lib/content";
import { DokumenHub } from "@/components/sections/DokumenHub";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Unduhan & Dokumen",
  description: `Pusat unduhan logo resmi, dokumen transparansi, dan cek kelayakan e-sertifikat kegiatan ${siteConfig.organizationName}.`,
};

export default async function DokumenPage() {
  const [docsRes, kementerianLogosRes, sertifikatKegiatanRes] = await Promise.all([
    getDokumenList(),
    getKementerianLogoList(),
    getSertifikatKegiatanList(),
  ]);

  return (
    <DokumenHub
      docs={docsRes.data}
      kementerianLogos={kementerianLogosRes.data}
      sertifikatKegiatan={sertifikatKegiatanRes.data}
    />
  );
}
