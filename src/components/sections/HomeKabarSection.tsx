import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Kabar } from "@/lib/content-schemas";
import { estimateReadingMinutes, formatTanggalIndonesia } from "@/lib/format";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

interface HomeKabarSectionProps {
  articles: readonly Kabar[];
}

export function HomeKabarSection({ articles }: HomeKabarSectionProps) {
  const lead = articles[0] ?? null;
  const secondary = articles.slice(1, 3);

  return (
    <section
      data-surface="light"
      className="bg-paper text-ink section-space"
      aria-labelledby="judul-kabar-beranda"
    >
      <Container>
        <ScrollReveal variant="up">
          <div className="border-line flex flex-col gap-4 border-b pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-label text-ink-muted">04 / Publikasi</p>
              <h2 id="judul-kabar-beranda" className="text-h2 text-navy-950 mt-2 font-bold">
                Kabar Terbaru
              </h2>
            </div>

            <Button href="/kabar" variant="secondary">
              Arsip semua kabar
            </Button>
          </div>
        </ScrollReveal>

        {!lead ? (
          <ScrollReveal variant="up" delay={0.08}>
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <p className="text-h3 text-navy-950 font-bold">
                  Catatan kegiatan dan pernyataan sikap kabinet akan diterbitkan di sini.
                </p>
                <p className="text-body measure text-ink-muted mt-3">
                  Pengurus dapat menulis berita langsung dari Dashboard Admin untuk langsung tampil
                  dengan tata letak editorial.
                </p>
              </div>
              <div className="border-line bg-paper-2 border p-6 lg:col-span-5">
                <p className="text-label text-navy-800">Arsip Publikasi</p>
                <p className="mt-2 text-sm text-ink-muted">
                  Belum ada berita yang diterbitkan saat ini.
                </p>
                <Link
                  href="/kabar"
                  className="text-navy-800 hover:text-navy-950 mt-4 inline-flex min-h-[44px] items-center gap-2 font-mono text-xs font-semibold uppercase underline underline-offset-4"
                >
                  <span>Buka halaman Kabar</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
            {/* 1 sorotan besar */}
            <article className="space-y-4 lg:col-span-7">
              {lead.gambar_url && (
                <ScrollReveal variant="clip">
                  <div className="border-line bg-navy-900 relative aspect-[16/10] w-full overflow-hidden border">
                    <Image
                      src={lead.gambar_url}
                      alt={lead.judul}
                      fill
                      loading="lazy"
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="reveal-media object-cover"
                    />
                  </div>
                </ScrollReveal>
              )}

              <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase">
                <span className="bg-navy-950 text-gold-400 px-2.5 py-0.5">{lead.kategori}</span>
                <time dateTime={lead.tanggal} className="text-ink-muted">
                  {formatTanggalIndonesia(lead.tanggal)}
                </time>
                <span className="text-ink-muted">
                  {estimateReadingMinutes(lead.konten || lead.ringkasan)} menit baca
                </span>
              </div>

              <h3 className="text-h2 text-navy-950 font-bold">
                <Link
                  href={`/kabar/${lead.slug}`}
                  className="hover:text-navy-700 underline-offset-4 hover:underline"
                >
                  {lead.judul}
                </Link>
              </h3>

              <p className="text-body measure text-ink-muted">{lead.ringkasan}</p>
            </article>

            {/* 2 kabar pendukung */}
            <div className="divide-line border-line divide-y border-y lg:col-span-5">
              {secondary.length === 0 ? (
                <div className="py-6">
                  <p className="text-sm text-ink-muted">
                    Berita berikutnya akan tampil di kolom ini.
                  </p>
                </div>
              ) : (
                secondary.map((item) => (
                  <article key={item.id} className="space-y-2.5 py-6">
                    <div className="text-ink-muted flex items-center gap-2 font-mono text-[11px] uppercase">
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
                  </article>
                ))
              )}
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
