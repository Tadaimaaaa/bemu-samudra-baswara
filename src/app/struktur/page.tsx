import type { Metadata } from "next";
import Image from "next/image";
import { siteConfig } from "@/lib/site";
import { getKementerianLogoList, getPengurusList } from "@/lib/content";
import type { KementerianLogo, Pengurus } from "@/lib/content-schemas";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";
import { PageHeaderBand } from "@/components/sections/PageHeaderBand";
import {
  StrukturKementerianBrowser,
  type KementerianGroup,
} from "@/components/sections/StrukturKementerianBrowser";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Struktur Kabinet",
  description: `Jajaran pimpinan dan ${siteConfig.structureTerm} ${siteConfig.cabinetName} periode ${siteConfig.period}.`,
};

function findMatchingLogoUrl(
  kementerianName: string,
  logos: readonly KementerianLogo[]
): string | null {
  const target = kementerianName.trim().toLowerCase();
  const matched = logos.find((logo) => {
    const namaMatch = logo.nama.trim().toLowerCase() === target;
    const singkatanMatch = logo.singkatan ? logo.singkatan.trim().toLowerCase() === target : false;
    return namaMatch || singkatanMatch;
  });
  return matched?.logo_url ?? null;
}

function PengurusCard({ person }: { person: Pengurus }) {
  return (
    <article className="border-line bg-paper flex w-[76vw] max-w-[280px] shrink-0 snap-start flex-col border md:w-auto md:max-w-none">
      {person.foto_url ? (
        <div className="bg-navy-900 relative aspect-[4/5] w-full overflow-hidden">
          <Image
            src={person.foto_url}
            alt={`${person.nama} — ${person.jabatan}`}
            fill
            loading="lazy"
            sizes="(max-width: 768px) 280px, (max-width: 1280px) 33vw, 25vw"
            className="object-cover"
          />
        </div>
      ) : (
        <Placeholder
          text={`FOTO: Potret ${person.nama} (rasio 4:5)`}
          variant="photo"
          surface="light"
          aspectClass="aspect-[4/5]"
        />
      )}

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="text-label text-navy-700">{person.jabatan}</p>
          <h3 className="font-display text-navy-950 mt-1 text-lg font-bold">{person.nama}</h3>
        </div>
        {person.kementerian && (
          <p className="text-ink-muted border-line mt-3 border-t pt-2.5 text-xs">
            {person.kementerian}
          </p>
        )}
      </div>
    </article>
  );
}

export default async function StrukturPage() {
  const [{ data: list }, { data: kementerianLogos }] = await Promise.all([
    getPengurusList(),
    getKementerianLogoList(),
  ]);

  const pimpinan = list.filter((p) => p.is_pimpinan);
  const kementerianMap = new Map<string, Pengurus[]>();

  for (const person of list) {
    if (person.is_pimpinan) continue;
    const key = person.kementerian ?? "Jajaran Kementerian";
    const group = kementerianMap.get(key) ?? [];
    group.push(person);
    kementerianMap.set(key, group);
  }

  const kementerianGroups: KementerianGroup[] = Array.from(kementerianMap.entries()).map(
    ([nama, members]) => ({
      nama,
      logoUrl: findMatchingLogoUrl(nama, kementerianLogos),
      members,
    })
  );

  return (
    <>
      <PageHeaderBand
        eyebrow="Kepengurusan"
        title="Struktur Kabinet"
        description={`Susunan pimpinan utama (${siteConfig.leadership.join(", ")}) dan jajaran ${siteConfig.structureTerm} ${siteConfig.cabinetName}.`}
      />

      <section data-surface="light" className="bg-paper text-ink section-space">
        <Container className="space-y-16">
          {list.length === 0 ? (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <aside className="border-line border-t pt-5 lg:col-span-4">
                <p className="text-label text-ink-muted">Jajaran Pimpinan</p>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {siteConfig.leadership.map((role) => (
                    <li key={role} className="border-line border-b pb-2.5">
                      {role}
                    </li>
                  ))}
                </ul>
              </aside>
              <div className="space-y-6 lg:col-span-8">
                <Placeholder
                  text="[ISI: data pimpinan dan jajaran Kementerian kabinet melalui Dashboard Admin (/admin/pengurus)]"
                  variant="block"
                  surface="light"
                />
                <Placeholder
                  text="FOTO: Potret pengurus kabinet dengan rasio 4:5 (minimal 800 px)"
                  variant="photo"
                  surface="light"
                  aspectClass="aspect-[4/5] max-w-xs"
                />
              </div>
            </div>
          ) : (
            <>
              {/* Pimpinan Utama */}
              {pimpinan.length > 0 && (
                <div className="space-y-6">
                  <div className="border-line flex flex-col gap-1 border-b pb-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="text-label text-ink-muted">01 / Pimpinan Kabinet</p>
                      <h2 className="text-h2 text-navy-950 mt-1 font-bold">
                        Pimpinan &amp; Sekretariat
                      </h2>
                    </div>
                    <p className="text-ink-muted font-mono text-xs md:hidden">Geser ke samping →</p>
                  </div>

                  <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible lg:grid-cols-4">
                    {pimpinan.map((person) => (
                      <PengurusCard key={person.id} person={person} />
                    ))}
                  </div>
                </div>
              )}

              {/* Direktori Per Kementerian (Sidebar Kiri + Kartu Bulat) */}
              <StrukturKementerianBrowser
                groups={kementerianGroups}
                structureTerm={siteConfig.structureTerm}
                sectionIndexLabel={pimpinan.length > 0 ? "02" : "01"}
              />
            </>
          )}
        </Container>
      </section>
    </>
  );
}
