"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Kabar } from "@/lib/content-schemas";
import { estimateReadingMinutes, formatTanggalIndonesia } from "@/lib/format";
import { Placeholder } from "@/components/ui/Placeholder";

interface KabarCatalogProps {
  articles: readonly Kabar[];
}

export function KabarCatalog({ articles }: KabarCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("semua");

  const categories = useMemo(() => {
    const unique = new Set(articles.map((a) => a.kategori));
    return Array.from(unique).sort((a, b) => a.localeCompare(b, "id"));
  }, [articles]);

  const filtered = useMemo(() => {
    if (selectedCategory === "semua") return articles;
    return articles.filter((a) => a.kategori === selectedCategory);
  }, [articles, selectedCategory]);

  const lead = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="space-y-10">
      <div
        className="border-line flex flex-wrap gap-2 border-y py-4"
        role="group"
        aria-label="Filter kategori kabar"
      >
        <button
          type="button"
          onClick={() => setSelectedCategory("semua")}
          aria-pressed={selectedCategory === "semua"}
          className={`min-h-[44px] rounded-sm border px-4 py-2 font-mono text-xs tracking-wider uppercase transition-colors ${
            selectedCategory === "semua"
              ? "border-navy-950 bg-navy-950 text-paper font-semibold"
              : "border-line text-navy-800 hover:border-navy-800 bg-paper"
          }`}
        >
          Semua Kategori
        </button>

        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={active}
              className={`min-h-[44px] rounded-sm border px-4 py-2 font-mono text-xs tracking-wider uppercase transition-colors ${
                active
                  ? "border-navy-950 bg-navy-950 text-paper font-semibold"
                  : "border-line text-navy-800 hover:border-navy-800 bg-paper"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {!lead ? (
        <div className="border-line bg-paper-2 border p-6">
          <p className="text-body text-ink-muted">Belum ada kabar untuk kategori ini.</p>
        </div>
      ) : (
        <div className="space-y-12">
          {/* Berita sorotan (editorial besar) */}
          <article className="border-line grid grid-cols-1 gap-6 border-b pb-10 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="lg:col-span-7">
              {lead.gambar_url ? (
                <div className="border-line relative aspect-[16/10] w-full overflow-hidden border bg-navy-900">
                  <Image
                    src={lead.gambar_url}
                    alt={lead.judul}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                </div>
              ) : (
                <Placeholder
                  text={`FOTO: Dokumentasi liputan "${lead.judul}"`}
                  variant="photo"
                  surface="light"
                />
              )}
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase">
                <span className="bg-navy-950 text-gold-400 px-2.5 py-0.5">{lead.kategori}</span>
                <time dateTime={lead.tanggal} className="text-ink-muted">
                  {formatTanggalIndonesia(lead.tanggal)}
                </time>
                <span className="text-ink-muted">
                  {estimateReadingMinutes(lead.konten || lead.ringkasan)} menit baca
                </span>
              </div>

              <h2 className="text-h2 text-navy-950 font-bold">
                <Link
                  href={`/kabar/${lead.slug}`}
                  className="hover:text-navy-700 underline-offset-4 hover:underline"
                >
                  {lead.judul}
                </Link>
              </h2>

              <p className="text-body measure text-ink-muted">{lead.ringkasan}</p>

              <Link
                href={`/kabar/${lead.slug}`}
                className="text-navy-800 hover:text-navy-950 inline-flex min-h-[44px] items-center font-mono text-xs font-semibold tracking-wider uppercase underline underline-offset-4"
              >
                Baca laporan lengkap
              </Link>
            </div>
          </article>

          {/* Berita lainnya */}
          {rest.length > 0 && (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((item) => (
                <article
                  key={item.id}
                  className="border-line flex flex-col justify-between border-t pt-5"
                >
                  <div className="space-y-3">
                    {item.gambar_url && (
                      <div className="border-line relative aspect-[16/10] w-full overflow-hidden border bg-navy-900">
                        <Image
                          src={item.gambar_url}
                          alt={item.judul}
                          fill
                          loading="lazy"
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover"
                        />
                      </div>
                    )}

                    <div className="text-ink-muted flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase">
                      <span className="text-navy-800 font-semibold">{item.kategori}</span>
                      <span>·</span>
                      <time dateTime={item.tanggal}>{formatTanggalIndonesia(item.tanggal)}</time>
                    </div>

                    <h3 className="text-h3 text-navy-950 font-bold">
                      <Link
                        href={`/kabar/${item.slug}`}
                        className="hover:text-navy-700 underline-offset-4 hover:underline"
                      >
                        {item.judul}
                      </Link>
                    </h3>

                    <p className="text-sm leading-relaxed text-ink-muted">{item.ringkasan}</p>
                  </div>

                  <div className="mt-4">
                    <Link
                      href={`/kabar/${item.slug}`}
                      className="text-navy-800 hover:text-navy-950 inline-flex min-h-[44px] items-center font-mono text-xs font-semibold tracking-wider uppercase underline underline-offset-4"
                    >
                      Baca tulisan ({estimateReadingMinutes(item.konten || item.ringkasan)} mnt)
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
