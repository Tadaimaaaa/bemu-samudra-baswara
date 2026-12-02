import { Trash2 } from "lucide-react";
import { getDokumenList } from "@/lib/content";
import { formatFileSizeKB, formatTanggalIndonesia } from "@/lib/format";
import { ActionForm } from "@/components/admin/ActionForm";
import { AdminEditableRow } from "@/components/admin/AdminEditableRow";
import {
  createDokumenAction,
  deleteDokumenAction,
  updateDokumenAction,
} from "@/app/admin/(panel)/dokumen/actions";

const KATEGORI_OPTIONS = ["Dokumen", "Laporan", "SK", "AD/ART", "Logo", "Sertifikat"] as const;

export default async function AdminDokumenPage() {
  const { data: docs } = await getDokumenList();

  return (
    <div className="space-y-10">
      <div className="border-line border-b pb-5">
        <p className="text-label text-ink-muted">Transparansi &amp; Unduhan</p>
        <h1 className="text-h2 font-display text-navy-950 mt-1 font-bold">
          Kelola Dokumen, Logo &amp; Sertifikat
        </h1>
        <p className="text-ink-muted mt-2 text-sm">
          Unggah berkas PDF, aset Logo (PNG/SVG/JPG/WebP), atau Sertifikat kegiatan (maksimal 15
          MB).
        </p>
      </div>

      <section className="border-line bg-paper rounded-2xl border p-5 sm:p-6">
        <h2 className="font-display text-navy-950 mb-4 text-xl font-bold">Unggah Berkas Baru</h2>
        <ActionForm action={createDokumenAction} submitLabel="Unggah Berkas">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="doc-judul" className="text-label text-ink-muted block">
                Judul Berkas / Nama Penerima Sertifikat
              </label>
              <input
                id="doc-judul"
                name="judul"
                type="text"
                required
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="doc-kategori" className="text-label text-ink-muted block">
                Kategori (Dokumen / Logo / Sertifikat)
              </label>
              <select
                id="doc-kategori"
                name="kategori"
                defaultValue="Dokumen"
                required
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              >
                {KATEGORI_OPTIONS.map((kat) => (
                  <option key={kat} value={kat}>
                    {kat}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="doc-file" className="text-label text-ink-muted block">
                Berkas (PDF, PNG, JPG, WebP, atau SVG; maks 15 MB)
              </label>
              <input
                id="doc-file"
                name="berkas"
                type="file"
                accept="application/pdf,.pdf,image/png,image/jpeg,image/webp,image/svg+xml"
                required
                className="border-line bg-paper-2 text-ink mt-1.5 block min-h-[44px] w-full border p-2 text-xs"
              />
            </div>
          </div>
        </ActionForm>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-navy-950 text-xl font-bold">
          Daftar Berkas ({docs.length})
        </h2>
        {docs.length === 0 ? (
          <p className="text-ink-muted text-sm">Belum ada dokumen atau sertifikat diunggah.</p>
        ) : (
          <div className="space-y-3">
            {docs.map((doc) => {
              const hasCustomKategori = !KATEGORI_OPTIONS.some(
                (opt) => opt.toLowerCase() === doc.kategori.trim().toLowerCase()
              );

              return (
                <AdminEditableRow
                  key={doc.id}
                  summary={
                    <div>
                      <p className="text-navy-800 text-xs font-semibold uppercase">
                        {doc.kategori} · {formatTanggalIndonesia(doc.tanggal)} ·{" "}
                        {formatFileSizeKB(doc.ukuran_kb)}
                      </p>
                      <p className="font-display text-navy-950 mt-1 text-base font-bold">
                        {doc.judul}
                      </p>
                    </div>
                  }
                  deleteAction={
                    <form action={deleteDokumenAction}>
                      <input type="hidden" name="id" value={doc.id} />
                      <input type="hidden" name="berkas_url" value={doc.berkas_url} />
                      <button
                        type="submit"
                        className="border-line text-navy-800 hover:border-navy-950 hover:bg-navy-950 hover:text-paper inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </form>
                  }
                  editForm={
                    <ActionForm action={updateDokumenAction} submitLabel="Simpan Perubahan">
                      <input type="hidden" name="id" value={doc.id} />
                      <input type="hidden" name="existing_berkas_url" value={doc.berkas_url} />
                      <input type="hidden" name="existing_ukuran_kb" value={doc.ukuran_kb} />
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor={`edit-doc-judul-${doc.id}`}
                            className="text-label text-ink-muted block"
                          >
                            Judul Berkas / Nama Penerima Sertifikat
                          </label>
                          <input
                            id={`edit-doc-judul-${doc.id}`}
                            name="judul"
                            type="text"
                            required
                            defaultValue={doc.judul}
                            className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`edit-doc-tanggal-${doc.id}`}
                            className="text-label text-ink-muted block"
                          >
                            Tanggal Terbit
                          </label>
                          <input
                            id={`edit-doc-tanggal-${doc.id}`}
                            name="tanggal"
                            type="date"
                            required
                            defaultValue={doc.tanggal}
                            className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`edit-doc-kategori-${doc.id}`}
                            className="text-label text-ink-muted block"
                          >
                            Kategori
                          </label>
                          <select
                            id={`edit-doc-kategori-${doc.id}`}
                            name="kategori"
                            required
                            defaultValue={doc.kategori}
                            className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                          >
                            {hasCustomKategori && (
                              <option value={doc.kategori}>{doc.kategori}</option>
                            )}
                            {KATEGORI_OPTIONS.map((kat) => (
                              <option key={kat} value={kat}>
                                {kat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label
                            htmlFor={`edit-doc-file-${doc.id}`}
                            className="text-label text-ink-muted block"
                          >
                            Ganti Berkas (PDF / Gambar / SVG, opsional, maks 15 MB)
                          </label>
                          <input
                            id={`edit-doc-file-${doc.id}`}
                            name="berkas"
                            type="file"
                            accept="application/pdf,.pdf,image/png,image/jpeg,image/webp,image/svg+xml"
                            className="border-line bg-paper text-ink mt-1.5 block min-h-[44px] w-full border p-2 text-xs"
                          />
                        </div>
                      </div>
                    </ActionForm>
                  }
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
