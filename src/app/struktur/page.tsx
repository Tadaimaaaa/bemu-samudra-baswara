import type { Metadata } from "next";
import Image from "next/image";
import { siteConfig } from "@/lib/site";
import { getKementerianLogoList, getPengurusList } from "@/lib/content";
import { mergeWithDefaultKabinetRoster } from "@/lib/kabinet-roster";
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

function normalizeKementerianKey(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\bkementrian\b/g, "kementerian")
    .replace(/\bnegri\b/g, "negeri");
}

function findMatchingLogoUrl(
  kementerianName: string,
  logos: readonly KementerianLogo[]
): string | null {
  const target = normalizeKementerianKey(kementerianName);
  const matched = logos.find((logo) => {
    const namaMatch = normalizeKementerianKey(logo.nama) === target;
    const singkatanMatch = logo.singkatan
      ? normalizeKementerianKey(logo.singkatan) === target
      : false;
    return namaMatch || singkatanMatch;
  });
  return matched?.logo_url ?? null;
}

function PengurusCard({ person }: { person: Pengurus }) {
  return (
    <article className="border-line bg-paper flex w-[76vw] max-w-[280px] shrink-0 snap-start flex-col border md:w-[270px] md:max-w-none lg:w-[280px]">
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
  const [{ data: rawList }, { data: kementerianLogos }] = await Promise.all([
    getPengurusList(),
    getKementerianLogoList(),
  ]);

  const list = mergeWithDefaultKabinetRoster(rawList);

  const pimpinan = list.filter((p) => p.is_pimpinan);
  const pimpinanRowMap = new Map<number, Pengurus[]>();
  for (const person of pimpinan) {
    const group = pimpinanRowMap.get(person.urutan) ?? [];
    group.push(person);
    pimpinanRowMap.set(person.urutan, group);
  }
  const pimpinanRows = Array.from(pimpinanRowMap.entries()).sort(([a], [b]) => a - b);

  const kementerianMap = new Map<string, { displayName: string; members: Pengurus[] }>();

  for (const person of list) {
    if (person.is_pimpinan) continue;
    const rawName = (person.kementerian ?? "Jajaran Kementerian").trim() || "Jajaran Kementerian";
    const normKey = normalizeKementerianKey(rawName);
    const existing = kementerianMap.get(normKey);
    const hasCleanSpelling = !/\b(kementrian|negri)\b/i.test(rawName);

    if (existing) {
      existing.members.push(person);
      if (hasCleanSpelling && /\b(kementrian|negri)\b/i.test(existing.displayName)) {
        existing.displayName = rawName;
      }
    } else {
      kementerianMap.set(normKey, { displayName: rawName, members: [person] });
    }
  }

  const kementerianGroups: KementerianGroup[] = Array.from(kementerianMap.values()).map(
    ({ displayName, members }) => ({
      nama: displayName,
      logoUrl: findMatchingLogoUrl(displayName, kementerianLogos),
      members,
    })
  );

  return (
    <>
      <PageHeaderBand eyebrow="Kepengurusan" title="Struktur Kabinet" />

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
                  <div className="border-line flex flex-col items-center gap-1 border-b pb-4 text-center">
                    <h2 className="text-h2 text-navy-950 font-bold">Jajaran Kepresidenan</h2>
                    <p className="text-ink-muted font-mono text-xs md:hidden">Geser ke samping →</p>
                  </div>

                  <div className="space-y-8">
                    {pimpinanRows.map(([urutan, rowMembers]) => (
                      <div
                        key={urutan}
                        className={
                          rowMembers.length === 1
                            ? "flex justify-center"
                            : "flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:flex-wrap md:justify-center md:gap-6 md:overflow-visible"
                        }
                      >
                        {rowMembers.map((person) => (
                          <PengurusCard key={person.id} person={person} />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Direktori Per Kementerian (Sidebar Kiri + Kartu Foto 3:4) */}
              <StrukturKementerianBrowser
                groups={kementerianGroups}
                structureTerm={siteConfig.structureTerm}
              />
            </>
          )}
        </Container>
      </section>
    </>
  );
}
