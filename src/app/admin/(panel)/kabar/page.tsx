import { Trash2 } from "lucide-react";
import { getKabarList } from "@/lib/content";
import { formatTanggalIndonesia } from "@/lib/format";
import { ActionForm } from "@/components/admin/ActionForm";
import { createKabarAction, deleteKabarAction } from "@/app/admin/(panel)/kabar/actions";

export default async function AdminKabarPage() {
  const { data: list } = await getKabarList(true);

  return (
    <div className="space-y-10">
      <div className="border-line border-b pb-5">
        <p className="text-label text-ink-muted">Publikasi</p>
        <h1 className="text-h2 text-navy-950 mt-1 font-bold">Kelola Kabar &amp; Berita</h1>
        <p className="text-ink-muted mt-2 text-sm">
          Tulis rilis resmi, laporan kegiatan, dan kabar terbaru mahasiswa.
        </p>
      </div>

      <section className="border-line bg-paper-2 border p-5 sm:p-6">
        <h2 className="text-h3 text-navy-950 mb-4 font-bold">Tambah Berita Baru</h2>
        <ActionForm action={createKabarAction} submitLabel="Simpan Berita">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="judul" className="text-label text-ink-muted block">
                Judul Berita
              </label>
              <input
                id="judul"
                name="judul"
                type="text"
                required
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="tanggal" className="text-label text-ink-muted block">
                Tanggal Terbit
              </label>
              <input
                id="tanggal"
                name="tanggal"
                type="date"
                required
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="kategori" className="text-label text-ink-muted block">
                Kategori
              </label>
              <input
                id="kategori"
                name="kategori"
                type="text"
                required
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="penulis" className="text-label text-ink-muted block">
                Penulis / Kementerian (opsional)
              </label>
              <input
                id="penulis"
                name="penulis"
                type="text"
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="gambar" className="text-label text-ink-muted block">
                Foto Utama Liputan (opsional, maks 5 MB)
              </label>
              <input
                id="gambar"
                name="gambar"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="border-line bg-paper text-ink mt-1.5 block min-h-[44px] w-full rounded-sm border p-2 text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ringkasan" className="text-label text-ink-muted block">
                Ringkasan Berita
              </label>
              <textarea
                id="ringkasan"
                name="ringkasan"
                rows={2}
                maxLength={320}
                required
                className="border-line bg-paper text-ink mt-1.5 w-full rounded-sm border p-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="konten" className="text-label text-ink-muted block">
                Isi Berita Lengkap (mendukung ## subjudul, - daftar, &gt; kutipan, **tebal**)
              </label>
              <textarea
                id="konten"
                name="konten"
                rows={8}
                required
                className="border-line bg-paper text-ink mt-1.5 w-full rounded-sm border p-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  name="published"
                  defaultChecked
                  className="border-line h-4 w-4 accent-navy-800"
                />
                <span>Langsung terbitkan ke halaman publik</span>
              </label>
            </div>
          </div>
        </ActionForm>
      </section>

      <section className="space-y-4">
        <h2 className="text-h3 text-navy-950 font-bold">Daftar Berita ({list.length})</h2>
        {list.length === 0 ? (
          <p className="text-ink-muted text-sm">Belum ada berita tersimpan.</p>
        ) : (
          <ul className="divide-line border-line divide-y border-y">
            {list.map((article) => (
              <li
                key={article.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-navy-700 font-mono text-xs uppercase">
                    {article.kategori} · {formatTanggalIndonesia(article.tanggal)} ·{" "}
                    {article.published ? "Terbit" : "Draf"}
                  </p>
                  <p className="font-display text-navy-950 mt-0.5 font-bold">{article.judul}</p>
                </div>

                <form action={deleteKabarAction}>
                  <input type="hidden" name="id" value={article.id} />
                  <input type="hidden" name="gambar_url" value={article.gambar_url ?? ""} />
                  <button
                    type="submit"
                    className="border-line text-navy-800 hover:border-navy-950 hover:bg-navy-950 hover:text-paper inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border px-3 py-2 font-mono text-xs transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
