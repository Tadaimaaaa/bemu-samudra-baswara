import { getKabarList, getPengurusList, getProgramList, getSiteSettings } from "@/lib/content";
import { HomeHero } from "@/components/sections/HomeHero";
import { HomeManifesto } from "@/components/sections/HomeManifesto";
import { HomeProgramsSection } from "@/components/sections/HomeProgramsSection";
import { HomeStrukturSection } from "@/components/sections/HomeStrukturSection";
import { HomeKabarSection } from "@/components/sections/HomeKabarSection";
import { HomeAspirasiSection } from "@/components/sections/HomeAspirasiSection";
import { WaveDivider } from "@/components/motion/WaveDivider";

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

  return (
    <>
      <HomeHero />
      <WaveDivider from="navy" to="paper" />
      <HomeManifesto manifestoText={manifestoText} />
      <WaveDivider from="paper" to="paper-2" flip />
      <HomeProgramsSection programs={programRes.data} />
      <WaveDivider from="paper-2" to="navy" />
      <HomeStrukturSection pengurus={pengurusRes.data} />
      <WaveDivider from="navy" to="paper" flip />
      <HomeKabarSection articles={kabarRes.data} />
      <WaveDivider from="paper" to="navy" />
      <HomeAspirasiSection />
    </>
  );
}
