import Link from "next/link";
import {
  getDokumenList,
  getGaleriAlbums,
  getKabarList,
  getPengurusList,
  getProgramList,
} from "@/lib/content";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AdminHomePage() {
  const supabase = await createSupabaseServerClient();

  const [pengurusRes, programRes, kabarRes, galeriRes, dokumenRes, aspirasiCountRes] =
    await Promise.all([
      getPengurusList(),
      getProgramList(),
      getKabarList(true),
      getGaleriAlbums(),
      getDokumenList(),
      supabase
        ? supabase.from("aspirasi").select("id", { count: "exact", head: true })
        : Promise.resolve({ count: 0 }),
    ]);

  const cards = [
    {
      label: "Pengurus",
      count: pengurusRes.data.length,
      href: "/admin/pengurus",
      desc: "Pimpinan utama & jajaran Kementerian",
    },
    {
      label: "Program Kerja",
      count: programRes.data.length,
      href: "/admin/program",
      desc: "Agenda per Kementerian & status",
    },
    {
      label: "Kabar & Berita",
      count: kabarRes.data.length,
      href: "/admin/kabar",
      desc: "Artikel terbit maupun draf",
    },
    {
      label: "Album Galeri",
      count: galeriRes.data.length,
      href: "/admin/galeri",
      desc: "Album & foto dokumentasi kegiatan",
    },
    {
      label: "Dokumen Publik",
      count: dokumenRes.data.length,
      href: "/admin/dokumen",
      desc: "Berkas PDF AD/ART, SK, & laporan",
    },
    {
      label: "Aspirasi Masuk",
      count: aspirasiCountRes.count ?? 0,
      href: "/admin/aspirasi",
      desc: "Laporan mahasiswa untuk Kemendagri",
    },
  ] as const;

  return (
    <div className="space-y-8">
      <div className="border-line border-b pb-5">
        <p className="text-label text-ink-muted">Dashboard Pengurus</p>
        <h1 className="text-h2 text-navy-950 mt-1 font-bold">Ringkasan Konten Situs</h1>
        <p className="text-ink-muted mt-2 text-sm">
          Setiap perubahan yang Anda simpan di sini langsung memperbarui halaman publik website.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="border-line bg-paper-2 hover:border-navy-800 flex flex-col justify-between border p-5 transition-colors"
          >
            <div>
              <p className="text-label text-ink-muted">{card.label}</p>
              <p className="font-display text-navy-950 mt-2 text-4xl font-bold">{card.count}</p>
            </div>
            <p className="text-ink-muted border-line mt-4 border-t pt-3 text-xs">{card.desc}</p>
          </Link>
        ))}

        <Link
          href="/admin/identitas"
          className="bg-navy-950 text-paper border-line-dark hover:bg-navy-900 flex flex-col justify-between border p-5 transition-colors"
        >
          <div>
            <p className="text-gold-400 font-mono text-xs tracking-widest uppercase">Pengaturan</p>
            <p className="font-display text-paper mt-2 text-xl font-bold">
              Identitas, Visi &amp; Kontak
            </p>
          </div>
          <p className="text-navy-300 border-line-dark mt-4 border-t pt-3 text-xs">
            Perbarui Visi, Misi, Cerita Kabinet, Email, dan Sekretariat
          </p>
        </Link>
      </div>
    </div>
  );
}
