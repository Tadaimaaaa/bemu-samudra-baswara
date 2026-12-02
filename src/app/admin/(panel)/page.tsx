import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  CheckCircle2,
  CircleAlert,
  FileText,
  Images,
  Inbox,
  Newspaper,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import {
  getDokumenList,
  getGaleriAlbums,
  getKabarList,
  getPengurusList,
  getProgramList,
  getSertifikatKegiatanList,
  getSiteSettings,
} from "@/lib/content";
import { siteConfig } from "@/lib/site";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CabinetLogoSlot } from "@/components/logo/CabinetLogoSlot";

export default async function AdminHomePage() {
  const supabase = await createSupabaseServerClient();

  const [
    settingsRes,
    pengurusRes,
    programRes,
    kabarRes,
    galeriRes,
    dokumenRes,
    sertifikatKegiatanRes,
    aspirasiTotalRes,
    aspirasiBaruRes,
  ] = await Promise.all([
    getSiteSettings(),
    getPengurusList(),
    getProgramList(),
    getKabarList(true),
    getGaleriAlbums(),
    getDokumenList(),
    getSertifikatKegiatanList(true),
    supabase
      ? supabase.from("aspirasi").select("id", { count: "exact", head: true })
      : Promise.resolve({ count: 0 }),
    supabase
      ? supabase.from("aspirasi").select("id", { count: "exact", head: true }).eq("status", "baru")
      : Promise.resolve({ count: 0 }),
  ]);

  const aspirasiTotal = aspirasiTotalRes.count ?? 0;
  const aspirasiBaru = aspirasiBaruRes.count ?? 0;
  const settings = settingsRes.data;

  const cards = [
    {
      label: "Pengurus",
      count: pengurusRes.data.length,
      href: "/admin/pengurus",
      desc: "Pimpinan utama & jajaran Kementerian",
      icon: Users,
      badge: null as string | null,
    },
    {
      label: "Program Kerja",
      count: programRes.data.length,
      href: "/admin/program",
      desc: "Agenda per Kementerian & status",
      icon: Briefcase,
      badge: null as string | null,
    },
    {
      label: "Kabar & Berita",
      count: kabarRes.data.length,
      href: "/admin/kabar",
      desc: "Artikel terbit maupun draf",
      icon: Newspaper,
      badge: null as string | null,
    },
    {
      label: "Album Galeri",
      count: galeriRes.data.length,
      href: "/admin/galeri",
      desc: "Album & foto dokumentasi kegiatan",
      icon: Images,
      badge: null as string | null,
    },
    {
      label: "Dokumen Publik",
      count: dokumenRes.data.length,
      href: "/admin/dokumen",
      desc: "Berkas PDF AD/ART, SK, & laporan",
      icon: FileText,
      badge: null as string | null,
    },
    {
      label: "Sertifikat Kegiatan",
      count: sertifikatKegiatanRes.data.length,
      href: "/admin/sertifikat",
      desc: "Kegiatan & daftar mahasiswa layak sertifikat",
      icon: Award,
      badge: null as string | null,
    },
    {
      label: "Aspirasi Masuk",
      count: aspirasiTotal,
      href: "/admin/aspirasi",
      desc: "Laporan mahasiswa untuk Kemendagri",
      icon: Inbox,
      badge: aspirasiBaru > 0 ? `${aspirasiBaru} Baru` : null,
    },
  ] as const;

  const profileChecklist = [
    {
      label: "Sambutan & Nama Presiden Mahasiswa",
      done: Boolean(settings?.presma_nama && settings?.presma_sambutan),
    },
    {
      label: "Foto Potret Presiden Mahasiswa",
      done: Boolean(settings?.presma_foto_url),
    },
    {
      label: "Visi & Misi Resmi Kabinet",
      done: Boolean(settings?.visi && settings.misi.length > 0),
    },
    {
      label: "Cerita Kabinet & Manifesto Beranda",
      done: Boolean(settings?.cerita_kabinet && settings?.manifesto),
    },
    {
      label: "Linimasa Periode 2026/2027",
      done: Boolean(settings && settings.timeline.length > 0),
    },
    {
      label: "Email & Alamat Sekretariat",
      done: Boolean(settings?.email_resmi && settings?.alamat_sekretariat),
    },
  ] as const;

  const completedChecklist = profileChecklist.filter((item) => item.done).length;

  return (
    <div className="space-y-8">
      {/* Banner Selamat Datang */}
      <section className="bg-navy-950 text-paper border-line-dark relative overflow-hidden rounded-2xl border p-6 sm:p-8">
        <svg
          aria-hidden="true"
          viewBox="0 0 360 360"
          className="text-gold-500/15 pointer-events-none absolute -top-20 -right-16 h-64 w-64 sm:h-80 sm:w-80"
          fill="none"
        >
          <path d="M56 290 A145 145 0 1 1 305 110" stroke="currentColor" strokeWidth="18" />
        </svg>

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="bg-navy-900 border-line-dark hidden shrink-0 rounded-2xl border p-3 sm:block">
              <CabinetLogoSlot variant="reversed" className="h-12 w-12" />
            </div>
            <div>
              <p className="text-gold-400 text-xs font-semibold tracking-[0.14em] uppercase">
                Dashboard Pengurus · Periode {siteConfig.period}
              </p>
              <h1 className="font-display text-paper mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                {siteConfig.cabinetName}
              </h1>
              <p className="text-navy-300 mt-2 max-w-2xl text-sm leading-relaxed">
                Kelola profil resmi, pengurus, program kerja, kabar, dokumentasi, dan aspirasi
                mahasiswa. Setiap perubahan yang disimpan langsung memperbarui situs publik.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin/identitas"
              className="bg-gold-500 text-navy-950 hover:bg-gold-400 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors"
            >
              <SlidersHorizontal className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>Identitas &amp; Sambutan</span>
            </Link>

            <Link
              href="/admin/aspirasi"
              className="border-line-dark bg-navy-900/70 text-paper hover:border-gold-500 inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors"
            >
              <Inbox className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Tinjau Aspirasi</span>
              {aspirasiBaru > 0 && (
                <span className="bg-gold-500 text-navy-950 rounded-full px-2 py-0.5 text-[11px] font-bold">
                  {aspirasiBaru}
                </span>
              )}
            </Link>
          </div>
        </div>
      </section>

      {/* Grid Kartu Statistik Konten */}
      <section aria-labelledby="judul-statistik">
        <h2 id="judul-statistik" className="sr-only">
          Statistik Konten Website
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group border-line bg-paper hover:border-navy-800 flex flex-col justify-between rounded-2xl border p-5 transition-all hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="bg-paper-2 border-line text-navy-950 flex h-11 w-11 items-center justify-center rounded-xl border transition-colors group-hover:bg-navy-950 group-hover:text-paper">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </div>

                  <div className="flex items-center gap-2">
                    {card.badge && (
                      <span className="bg-gold-500 text-navy-950 rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                        {card.badge}
                      </span>
                    )}
                    <ArrowUpRight
                      className="text-ink-muted group-hover:text-navy-950 h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <p className="font-display text-navy-950 text-4xl font-bold tabular-nums">
                    {card.count}
                  </p>
                  <p className="text-navy-950 mt-1 text-sm font-semibold">{card.label}</p>
                  <p className="text-ink-muted mt-0.5 text-xs">{card.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Checklist Kelengkapan & Aksi Cepat */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="border-line bg-paper rounded-2xl border p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-navy-950 text-xl font-bold">
                Kelengkapan Profil Kabinet
              </h2>
              <p className="text-ink-muted mt-1 text-xs">
                {completedChecklist} dari {profileChecklist.length} bagian utama sudah terisi di
                database.
              </p>
            </div>
            <Link
              href="/admin/identitas"
              className="border-line text-navy-950 hover:border-navy-800 hover:bg-paper-2 inline-flex min-h-[38px] items-center rounded-xl border px-3.5 text-xs font-semibold transition-colors"
            >
              Lengkapi Sekarang
            </Link>
          </div>

          <ul className="divide-line mt-5 divide-y">
            {profileChecklist.map((item) => (
              <li key={item.label} className="flex items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-2.5 text-sm">
                  {item.done ? (
                    <CheckCircle2
                      className="text-navy-800 h-4 w-4 shrink-0"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  ) : (
                    <CircleAlert
                      className="text-ink-muted h-4 w-4 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                  <span className={item.done ? "text-navy-950 font-medium" : "text-ink-muted"}>
                    {item.label}
                  </span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    item.done ? "bg-navy-100 text-navy-950" : "bg-gold-100 text-navy-950"
                  }`}
                >
                  {item.done ? "Terisi" : "Belum diisi"}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-line bg-paper rounded-2xl border p-6 lg:col-span-5">
          <h2 className="font-display text-navy-950 text-xl font-bold">Pintasan Kelola Cepat</h2>
          <p className="text-ink-muted mt-1 text-xs">
            Akses cepat ke modul yang paling sering diperbarui pengurus.
          </p>

          <div className="mt-5 space-y-2.5">
            {[
              {
                title: "Tambah Pengurus Baru",
                sub: "Atur urutan pimpinan & unggah foto 4:5",
                href: "/admin/pengurus",
              },
              {
                title: "Publikasi Program Kerja",
                sub: "Perbarui status direncanakan, berjalan, atau selesai",
                href: "/admin/program",
              },
              {
                title: "Tulis Kabar & Berita",
                sub: "Publikasikan liputan kegiatan terbaru BEMU",
                href: "/admin/kabar",
              },
              {
                title: "Unggah Dokumen Transparansi",
                sub: "Tambahkan SK, AD/ART, atau laporan berkas PDF",
                href: "/admin/dokumen",
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="border-line bg-paper-2 hover:border-navy-800 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-navy-950 text-sm font-semibold">{item.title}</p>
                  <p className="text-ink-muted truncate text-xs">{item.sub}</p>
                </div>
                <ArrowUpRight className="text-navy-800 h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
