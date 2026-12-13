import {
  getKabarList,
  getKementerianLogoList,
  getPengurusList,
  getProgramList,
  getSiteSettings,
} from "@/lib/content";
import { mergeWithDefaultKabinetRoster } from "@/lib/kabinet-roster";
import { HomeHero } from "@/components/sections/HomeHero";
import { HomeSambutanSection } from "@/components/sections/HomeSambutanSection";
import { HomeKementerianMarquee } from "@/components/sections/HomeKementerianMarquee";
import { HomeManifesto } from "@/components/sections/HomeManifesto";
import { HomeElementsShowcase } from "@/components/sections/HomeElementsShowcase";
import { HomeProgramsSection } from "@/components/sections/HomeProgramsSection";
import { HomeStrukturSection } from "@/components/sections/HomeStrukturSection";
import { HomeKabarSection } from "@/components/sections/HomeKabarSection";
import { HomeAspirasiSection } from "@/components/sections/HomeAspirasiSection";

export const revalidate = 60;

const DEFAULT_PHILOSOPHY_MANIFESTO =
  "Samudra Baswara menyatukan berbagai aspirasi mahasiswa menjadi kekuatan kolektif yang bergerak bersama, teguh pada prinsip, dan menuntun perubahan yang berdampak nyata.";

export default async function HomePage() {
  const [settingsRes, programRes, pengurusRes, kabarRes, kementerianLogoRes] = await Promise.all([
    getSiteSettings(),
    getProgramList(),
    getPengurusList(),
    getKabarList(),
    getKementerianLogoList(),
  ]);

  const pengurusList = mergeWithDefaultKabinetRoster(pengurusRes.data);
  const manifestoText = settingsRes.data?.manifesto ?? DEFAULT_PHILOSOPHY_MANIFESTO;
  const presmaPengurus = pengurusList.find(
    (p) =>
      p.jabatan.toLowerCase().includes("presiden mahasiswa") &&
      !p.jabatan.toLowerCase().includes("wakil")
  );
  const presmaNama = settingsRes.data?.presma_nama ?? presmaPengurus?.nama ?? null;
  const presmaFotoUrl = settingsRes.data?.presma_foto_url ?? presmaPengurus?.foto_url ?? null;
  const presmaSambutan = settingsRes.data?.presma_sambutan ?? null;

  return (
    <>
      <HomeHero />
      <HomeSambutanSection nama={presmaNama} fotoUrl={presmaFotoUrl} sambutan={presmaSambutan} />
      <HomeKementerianMarquee logos={kementerianLogoRes.data} />
      <HomeManifesto manifestoText={manifestoText} />
      <HomeElementsShowcase />
      <HomeProgramsSection programs={programRes.data} />
      <HomeStrukturSection pengurus={pengurusList} />
      <HomeKabarSection articles={kabarRes.data} />
      <HomeAspirasiSection />
    </>
  );
}
