"use client";

import Image from "next/image";
import { useState } from "react";
import type { Pengurus } from "@/lib/content-schemas";

export interface KementerianGroup {
  readonly nama: string;
  readonly logoUrl: string | null;
  readonly members: readonly Pengurus[];
}

interface StrukturKementerianBrowserProps {
  groups: readonly KementerianGroup[];
  structureTerm: string;
}

function getInitials(nama: string): string {
  const parts = nama.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "BN";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

function getJabatanRank(jabatan: string): number {
  const role = jabatan.trim().toLowerCase();

  if (/\b(menteri koordinator|menko)\b/.test(role)) return 0;
  if (/\b(wakil menteri|wamen|wakil kepala|wakil ketua)\b/.test(role)) return 2;
  if (
    /\b(wakil koordinator|wakadiv|wakabid|wakabiro|wakil direktur|wakil kadiv|wakil kabid)\b/.test(
      role
    )
  ) {
    return 6;
  }
  if (
    /\b(direktur|dirjen|kepala divisi|kepala bidang|kepala biro|kadiv|kabid|kabiro|koordinator|koor)\b/.test(
      role
    )
  ) {
    return 5;
  }
  if (/\b(menteri|kepala|ketua)\b/.test(role)) return 1;
  if (/\b(sekretaris|sekjen)\b/.test(role)) return 3;
  if (/\bbendahara\b/.test(role)) return 4;
  if (/\b(staf ahli|staff ahli)\b/.test(role)) return 7;
  if (/\b(staf|staff|anggota|pengurus)\b/.test(role)) return 8;
  return 9;
}

function isLeadRole(jabatan: string): boolean {
  return /\b(menteri|koordinator|kepala|ketua|sekretaris|bendahara|direktur|dirjen|kadiv|kabid|kabiro|menko|wamen)\b/i.test(
    jabatan
  );
}

/**
 * Direktori kementerian interaktif dengan sidebar daftar kementerian di kiri
 * dan grid kartu anggota berfoto 3:4 yang diurutkan berdasarkan hierarki jabatan.
 */
export function StrukturKementerianBrowser({
  groups,
  structureTerm,
}: StrukturKementerianBrowserProps) {
  const [activeName, setActiveName] = useState<string>(groups[0]?.nama ?? "");

  if (groups.length === 0) {
    return null;
  }

  const activeGroup = groups.find((group) => group.nama === activeName) ?? groups[0]!;
  const sortedMembers = [...activeGroup.members].sort((a, b) => {
    const rankDiff = getJabatanRank(a.jabatan) - getJabatanRank(b.jabatan);
    if (rankDiff !== 0) return rankDiff;
    const orderDiff = a.urutan - b.urutan;
    if (orderDiff !== 0) return orderDiff;
    return a.nama.localeCompare(b.nama, "id");
  });

  return (
    <div className="space-y-6">
      <div className="border-line flex flex-col gap-1 border-b pb-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="text-h2 text-navy-950 font-bold">Jajaran {structureTerm}</h2>
        <p className="text-ink-muted text-xs">
          {groups.length} {structureTerm} terdaftar
        </p>
      </div>

      <div className="border-line bg-paper rounded-2xl border p-4 shadow-xs sm:p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-7">
          {/* Sidebar kiri daftar kementerian */}
          <div
            role="tablist"
            aria-label={`Daftar ${structureTerm}`}
            className="border-line flex gap-2 overflow-x-auto pb-2 lg:col-span-4 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:border-r lg:pr-5 lg:pb-0 xl:col-span-3"
          >
            {groups.map((group) => {
              const active = group.nama === activeGroup.nama;
              return (
                <button
                  key={group.nama}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveName(group.nama)}
                  className={`flex shrink-0 cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors lg:w-full ${
                    active
                      ? "bg-navy-950 text-paper font-semibold shadow-xs"
                      : "bg-paper-2/70 text-ink-muted hover:bg-paper-2 hover:text-navy-950 font-medium"
                  }`}
                >
                  <span className="truncate">{group.nama}</span>
                  <span
                    className={`flex h-6 min-w-[24px] shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                      active
                        ? "bg-gold-500 text-navy-950"
                        : "border-line bg-paper text-navy-800 border"
                    }`}
                  >
                    {group.members.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Panel kanan: header + grid kartu anggota berfoto bulat */}
          <div role="tabpanel" className="min-w-0 lg:col-span-8 xl:col-span-9">
            <div className="border-line flex flex-wrap items-center justify-between gap-3 border-b pb-4">
              <div className="flex min-w-0 items-center gap-3">
                {activeGroup.logoUrl && (
                  <div className="border-line bg-paper-2 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border p-1.5">
                    <Image
                      src={activeGroup.logoUrl}
                      alt={`Logo ${activeGroup.nama}`}
                      width={40}
                      height={40}
                      className="h-full w-full object-contain"
                    />
                  </div>
                )}
                <h3 className="font-display text-navy-950 truncate text-xl font-bold sm:text-2xl">
                  {activeGroup.nama}
                </h3>
              </div>

              <span className="border-line bg-paper-2 text-navy-950 shrink-0 rounded-full border px-3.5 py-1 text-xs font-semibold">
                {activeGroup.members.length} Personel
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {sortedMembers.map((person) => {
                const lead = isLeadRole(person.jabatan);
                return (
                  <article
                    key={person.id}
                    className="border-line bg-paper-2/70 hover:border-navy-800 hover:bg-paper flex flex-col items-center rounded-2xl border px-5 py-6 text-center transition-all hover:shadow-xs"
                  >
                    <div className="border-line bg-navy-950 relative flex aspect-[3/4] w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl border shadow-xs">
                      {person.foto_url ? (
                        <Image
                          src={person.foto_url}
                          alt={`${person.nama} — ${person.jabatan}`}
                          fill
                          sizes="128px"
                          className="object-cover object-top"
                        />
                      ) : (
                        <span className="font-display text-gold-400 text-xl font-bold tracking-wider">
                          {getInitials(person.nama)}
                        </span>
                      )}
                    </div>

                    <h4 className="font-display text-navy-950 mt-4 text-base leading-snug font-bold">
                      {person.nama}
                    </h4>

                    <span
                      className={`mt-3 inline-flex items-center rounded-lg px-3.5 py-1 text-xs font-semibold ${
                        lead ? "bg-navy-950 text-gold-400" : "bg-navy-100 text-navy-950"
                      }`}
                    >
                      {person.jabatan}
                    </span>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
