import { Trash2 } from "lucide-react";
import { getKabarList } from "@/lib/content";
import { formatTanggalIndonesia } from "@/lib/format";
import { ActionForm } from "@/components/admin/ActionForm";
import { AdminEditableRow } from "@/components/admin/AdminEditableRow";
import {
  createKabarAction,
  deleteKabarAction,
  updateKabarAction,
} from "@/app/admin/(panel)/kabar/actions";

export default async function AdminKabarPage() {
  const { data: list } = await getKabarList(true);

  return (
    <div className="space-y-10">
      <div className="border-line border-b pb-5">
        <p className="text-label text-ink-muted">Publikasi</p>
        <h1 className="text-h2 font-display text-navy-950 mt-1 font-bold">
          Kelola Kabar &amp; Berita
        </h1>
        <p className="text-ink-muted mt-2 text-sm">
          Tulis, sunting, atau kelola status publikasi rilis resmi dan kabar terbaru mahasiswa.
        </p>
      </div>

      <section className="border-line bg-paper rounded-2xl border p-5 sm:p-6">
        <h2 className="font-display text-navy-950 mb-4 text-xl font-bold">Tambah Berita Baru</h2>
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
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
                className="border-line bg-paper-2 text-ink mt-1.5 block min-h-[44px] w-full border p-2 text-xs"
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
                className="border-line bg-paper text-ink mt-1.5 w-full border p-3 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 w-full border p-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  name="published"
                  defaultChecked
                  className="border-line accent-navy-800 h-4 w-4"
                />
                <span>Langsung terbitkan ke halaman publik</span>
              </label>
            </div>
          </div>
        </ActionForm>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-navy-950 text-xl font-bold">
          Daftar Berita ({list.length})
        </h2>
        {list.length === 0 ? (
          <p className="text-ink-muted text-sm">Belum ada berita tersimpan.</p>
        ) : (
          <div className="space-y-3">
            {list.map((article) => (
              <AdminEditableRow
                key={article.id}
                summary={
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-navy-800 font-semibold uppercase">
                        {article.kategori}
                      </span>
                      <span className="text-ink-muted">·</span>
                      <span className="text-ink-muted">
                        {formatTanggalIndonesia(article.tanggal)}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          article.published
                            ? "bg-navy-100 text-navy-950"
                            : "bg-gold-100 text-navy-950"
                        }`}
                      >
                        {article.published ? "Terbit" : "Draf"}
                      </span>
                    </div>
                    <p className="font-display text-navy-950 mt-1 text-base font-bold">
                      {article.judul}
                    </p>
                  </div>
                }
                deleteAction={
                  <form action={deleteKabarAction}>
                    <input type="hidden" name="id" value={article.id} />
                    <input type="hidden" name="gambar_url" value={article.gambar_url ?? ""} />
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
                  <ActionForm action={updateKabarAction} submitLabel="Simpan Perubahan">
                    <input type="hidden" name="id" value={article.id} />
                    <input type="hidden" name="slug" value={article.slug} />
                    <input
                      type="hidden"
                      name="existing_gambar_url"
                      value={article.gambar_url ?? ""}
                    />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor={`edit-kabar-judul-${article.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Judul Berita
                        </label>
                        <input
                          id={`edit-kabar-judul-${article.id}`}
                          name="judul"
                          type="text"
                          required
                          defaultValue={article.judul}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-kabar-tanggal-${article.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Tanggal Terbit
                        </label>
                        <input
                          id={`edit-kabar-tanggal-${article.id}`}
                          name="tanggal"
                          type="date"
                          required
                          defaultValue={article.tanggal}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-kabar-kategori-${article.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Kategori
                        </label>
                        <input
                          id={`edit-kabar-kategori-${article.id}`}
                          name="kategori"
                          type="text"
                          required
                          defaultValue={article.kategori}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-kabar-penulis-${article.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Penulis / Kementerian (opsional)
                        </label>
                        <input
                          id={`edit-kabar-penulis-${article.id}`}
                          name="penulis"
                          type="text"
                          defaultValue={article.penulis ?? ""}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-kabar-gambar-${article.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Ganti Foto Utama (opsional, maks 5 MB)
                        </label>
                        <input
                          id={`edit-kabar-gambar-${article.id}`}
                          name="gambar"
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          className="border-line bg-paper text-ink mt-1.5 block min-h-[44px] w-full border p-2 text-xs"
                        />
                        {article.gambar_url && (
                          <label className="mt-2 inline-flex min-h-[32px] cursor-pointer items-center gap-2 text-xs">
                            <input
                              type="checkbox"
                              name="hapus_gambar"
                              className="border-line accent-navy-800 h-4 w-4"
                            />
                            <span>Hapus foto saat ini</span>
                          </label>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor={`edit-kabar-ringkasan-${article.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Ringkasan Berita
                        </label>
                        <textarea
                          id={`edit-kabar-ringkasan-${article.id}`}
                          name="ringkasan"
                          rows={2}
                          maxLength={320}
                          required
                          defaultValue={article.ringkasan}
                          className="border-line bg-paper text-ink mt-1.5 w-full border p-3 text-sm"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor={`edit-kabar-konten-${article.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Isi Berita Lengkap
                        </label>
                        <textarea
                          id={`edit-kabar-konten-${article.id}`}
                          name="konten"
                          rows={6}
                          required
                          defaultValue={article.konten}
                          className="border-line bg-paper text-ink mt-1.5 w-full border p-3 text-sm"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm">
                          <input
                            type="checkbox"
                            name="published"
                            defaultChecked={article.published}
                            className="border-line accent-navy-800 h-4 w-4"
                          />
                          <span>Terbitkan ke halaman publik</span>
                        </label>
                      </div>
                    </div>
                  </ActionForm>
                }
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
