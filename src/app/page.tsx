import { getKabarList, getPengurusList, getProgramList, getSiteSettings } from "@/lib/content";
import { SplashScreen } from "@/components/motion/SplashScreen";
import { HomeHero } from "@/components/sections/HomeHero";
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
  const [settingsRes, programRes, pengurusRes, kabarRes] = await Promise.all([
    getSiteSettings(),
    getProgramList(),
    getPengurusList(),
    getKabarList(),
  ]);

  const manifestoText = settingsRes.data?.manifesto ?? DEFAULT_PHILOSOPHY_MANIFESTO;
  const heroFotoUrl = settingsRes.data?.hero_foto_url ?? null;

  return (
    <>
      <SplashScreen />
      <HomeHero heroFotoUrl={heroFotoUrl} />
      <HomeManifesto manifestoText={manifestoText} />
      <HomeElementsShowcase />
      <HomeProgramsSection programs={programRes.data} />
      <HomeStrukturSection pengurus={pengurusRes.data} />
      <HomeKabarSection articles={kabarRes.data} />
      <HomeAspirasiSection />
    </>
  );
}
