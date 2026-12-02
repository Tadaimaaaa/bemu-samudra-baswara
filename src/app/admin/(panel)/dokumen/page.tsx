import { Trash2 } from "lucide-react";
import { getDokumenList } from "@/lib/content";
import { formatFileSizeKB, formatTanggalIndonesia } from "@/lib/format";
import { ActionForm } from "@/components/admin/ActionForm";
import { createDokumenAction, deleteDokumenAction } from "@/app/admin/(panel)/dokumen/actions";

export default async function AdminDokumenPage() {
  const { data: docs } = await getDokumenList();

  return (
    <div className="space-y-10">
      <div className="border-line border-b pb-5">
        <p className="text-label text-ink-muted">Transparansi</p>
        <h1 className="text-h2 text-navy-950 mt-1 font-bold">Kelola Dokumen Publik</h1>
        <p className="text-ink-muted mt-2 text-sm">
          Unggah berkas PDF resmi (AD/ART, SK, laporan kegiatan; maksimal 15 MB).
        </p>
      </div>

      <section className="border-line bg-paper-2 border p-5 sm:p-6">
        <h2 className="text-h3 text-navy-950 mb-4 font-bold">Unggah Dokumen Baru</h2>
        <ActionForm action={createDokumenAction} submitLabel="Unggah Dokumen">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="doc-judul" className="text-label text-ink-muted block">
                Judul Dokumen
              </label>
              <input
                id="doc-judul"
                name="judul"
                type="text"
                required
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="doc-tanggal" className="text-label text-ink-muted block">
                Tanggal Terbit
              </label>
              <input
                id="doc-tanggal"
                name="tanggal"
                type="date"
                required
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="doc-kategori" className="text-label text-ink-muted block">
                Kategori (mis. AD/ART, SK, Laporan)
              </label>
              <input
                id="doc-kategori"
                name="kategori"
                type="text"
                required
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="doc-file" className="text-label text-ink-muted block">
                Berkas PDF (maks 15 MB)
              </label>
              <input
                id="doc-file"
                name="berkas"
                type="file"
                accept="application/pdf,.pdf"
                required
                className="border-line bg-paper text-ink mt-1.5 block min-h-[44px] w-full rounded-sm border p-2 text-xs"
              />
            </div>
          </div>
        </ActionForm>
      </section>

      <section className="space-y-4">
        <h2 className="text-h3 text-navy-950 font-bold">Daftar Dokumen ({docs.length})</h2>
        {docs.length === 0 ? (
          <p className="text-ink-muted text-sm">Belum ada dokumen publik diunggah.</p>
        ) : (
          <ul className="divide-line border-line divide-y border-y">
            {docs.map((doc) => (
              <li
                key={doc.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-navy-700 font-mono text-xs uppercase">
                    {doc.kategori} · {formatTanggalIndonesia(doc.tanggal)} ·{" "}
                    {formatFileSizeKB(doc.ukuran_kb)}
                  </p>
                  <p className="font-display text-navy-950 mt-0.5 font-bold">{doc.judul}</p>
                </div>

                <form action={deleteDokumenAction}>
                  <input type="hidden" name="id" value={doc.id} />
                  <input type="hidden" name="berkas_url" value={doc.berkas_url} />
                  <button
                    type="submit"
                    className="border-line text-navy-800 hover:bg-navy-950 hover:text-paper inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border px-3 py-2 font-mono text-xs transition-colors"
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
