import { Trash2 } from "lucide-react";
import { getProgramList } from "@/lib/content";
import { ActionForm } from "@/components/admin/ActionForm";
import { AdminEditableRow } from "@/components/admin/AdminEditableRow";
import {
  createProgramAction,
  deleteProgramAction,
  updateProgramAction,
} from "@/app/admin/(panel)/program/actions";

export default async function AdminProgramPage() {
  const { data: list } = await getProgramList();

  return (
    <div className="space-y-10">
      <div className="border-line border-b pb-5">
        <p className="text-label text-ink-muted">Agenda Kabinet</p>
        <h1 className="text-h2 font-display text-navy-950 mt-1 font-bold">Kelola Program Kerja</h1>
        <p className="text-ink-muted mt-2 text-sm">
          Tambahkan, ubah, atau perbarui status pelaksanaan program kerja tiap Kementerian.
        </p>
      </div>

      <section className="border-line bg-paper rounded-2xl border p-5 sm:p-6">
        <h2 className="font-display text-navy-950 mb-4 text-xl font-bold">Tambah Program Kerja</h2>
        <ActionForm action={createProgramAction} submitLabel="Simpan Program">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="judul" className="text-label text-ink-muted block">
                Judul Program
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
              <label htmlFor="kementerian" className="text-label text-ink-muted block">
                Kementerian
              </label>
              <input
                id="kementerian"
                name="kementerian"
                type="text"
                required
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="status" className="text-label text-ink-muted block">
                Status
              </label>
              <select
                id="status"
                name="status"
                defaultValue="direncanakan"
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              >
                <option value="direncanakan">Direncanakan</option>
                <option value="berjalan">Berjalan</option>
                <option value="selesai">Selesai</option>
              </select>
            </div>

            <div>
              <label htmlFor="penanggung_jawab" className="text-label text-ink-muted block">
                Penanggung Jawab
              </label>
              <input
                id="penanggung_jawab"
                name="penanggung_jawab"
                type="text"
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="tanggal_mulai" className="text-label text-ink-muted block">
                Tanggal Mulai (YYYY-MM-DD)
              </label>
              <input
                id="tanggal_mulai"
                name="tanggal_mulai"
                type="date"
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="tanggal_selesai" className="text-label text-ink-muted block">
                Tanggal Selesai (YYYY-MM-DD)
              </label>
              <input
                id="tanggal_selesai"
                name="tanggal_selesai"
                type="date"
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ringkasan" className="text-label text-ink-muted block">
                Ringkasan Singkat (maksimal 200 karakter)
              </label>
              <textarea
                id="ringkasan"
                name="ringkasan"
                rows={2}
                maxLength={200}
                required
                className="border-line bg-paper text-ink mt-1.5 w-full border p-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="konten" className="text-label text-ink-muted block">
                Detail Latar Belakang, Tujuan &amp; Rangkaian Kegiatan
              </label>
              <textarea
                id="konten"
                name="konten"
                rows={5}
                className="border-line bg-paper text-ink mt-1.5 w-full border p-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="gambar" className="text-label text-ink-muted block">
                Gambar Dokumentasi (opsional, maks 5 MB)
              </label>
              <input
                id="gambar"
                name="gambar"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="border-line bg-paper-2 text-ink mt-1.5 block min-h-[44px] w-full border p-2 text-xs"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  name="unggulan"
                  className="border-line accent-navy-800 h-4 w-4"
                />
                <span>Tandai sebagai Program Unggulan Beranda</span>
              </label>
            </div>
          </div>
        </ActionForm>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-navy-950 text-xl font-bold">
          Daftar Program ({list.length})
        </h2>
        {list.length === 0 ? (
          <p className="text-ink-muted text-sm">Belum ada program kerja tersimpan.</p>
        ) : (
          <div className="space-y-3">
            {list.map((item) => (
              <AdminEditableRow
                key={item.id}
                summary={
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-navy-800 font-semibold uppercase">
                        {item.kementerian}
                      </span>
                      <span className="bg-paper-2 border-line text-navy-950 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase">
                        {item.status}
                      </span>
                      {item.unggulan && (
                        <span className="bg-gold-500 text-navy-950 rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                          Unggulan
                        </span>
                      )}
                    </div>
                    <p className="font-display text-navy-950 mt-1 text-base font-bold">
                      {item.judul}
                    </p>
                    <p className="text-ink-muted mt-0.5 text-xs">{item.ringkasan}</p>
                  </div>
                }
                deleteAction={
                  <form action={deleteProgramAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="gambar_url" value={item.gambar_url ?? ""} />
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
                  <ActionForm action={updateProgramAction} submitLabel="Simpan Perubahan">
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="slug" value={item.slug} />
                    <input type="hidden" name="existing_gambar_url" value={item.gambar_url ?? ""} />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`edit-prog-judul-${item.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Judul Program
                        </label>
                        <input
                          id={`edit-prog-judul-${item.id}`}
                          name="judul"
                          type="text"
                          required
                          defaultValue={item.judul}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-prog-kementerian-${item.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Kementerian
                        </label>
                        <input
                          id={`edit-prog-kementerian-${item.id}`}
                          name="kementerian"
                          type="text"
                          required
                          defaultValue={item.kementerian}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-prog-status-${item.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Status
                        </label>
                        <select
                          id={`edit-prog-status-${item.id}`}
                          name="status"
                          defaultValue={item.status}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        >
                          <option value="direncanakan">Direncanakan</option>
                          <option value="berjalan">Berjalan</option>
                          <option value="selesai">Selesai</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-prog-pj-${item.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Penanggung Jawab
                        </label>
                        <input
                          id={`edit-prog-pj-${item.id}`}
                          name="penanggung_jawab"
                          type="text"
                          defaultValue={item.penanggung_jawab ?? ""}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-prog-mulai-${item.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Tanggal Mulai
                        </label>
                        <input
                          id={`edit-prog-mulai-${item.id}`}
                          name="tanggal_mulai"
                          type="date"
                          defaultValue={item.tanggal_mulai ?? ""}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-prog-selesai-${item.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Tanggal Selesai
                        </label>
                        <input
                          id={`edit-prog-selesai-${item.id}`}
                          name="tanggal_selesai"
                          type="date"
                          defaultValue={item.tanggal_selesai ?? ""}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor={`edit-prog-ringkasan-${item.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Ringkasan Singkat
                        </label>
                        <textarea
                          id={`edit-prog-ringkasan-${item.id}`}
                          name="ringkasan"
                          rows={2}
                          maxLength={200}
                          required
                          defaultValue={item.ringkasan}
                          className="border-line bg-paper text-ink mt-1.5 w-full border p-3 text-sm"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor={`edit-prog-konten-${item.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Detail Latar Belakang, Tujuan &amp; Rangkaian Kegiatan
                        </label>
                        <textarea
                          id={`edit-prog-konten-${item.id}`}
                          name="konten"
                          rows={4}
                          defaultValue={item.konten}
                          className="border-line bg-paper text-ink mt-1.5 w-full border p-3 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-prog-gambar-${item.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Ganti Gambar (opsional, maks 5 MB)
                        </label>
                        <input
                          id={`edit-prog-gambar-${item.id}`}
                          name="gambar"
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          className="border-line bg-paper text-ink mt-1.5 block min-h-[44px] w-full border p-2 text-xs"
                        />
                        {item.gambar_url && (
                          <label className="mt-2 inline-flex min-h-[32px] cursor-pointer items-center gap-2 text-xs">
                            <input
                              type="checkbox"
                              name="hapus_gambar"
                              className="border-line accent-navy-800 h-4 w-4"
                            />
                            <span>Hapus gambar saat ini</span>
                          </label>
                        )}
                      </div>

                      <div className="flex items-center pt-2">
                        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm">
                          <input
                            type="checkbox"
                            name="unggulan"
                            defaultChecked={item.unggulan}
                            className="border-line accent-navy-800 h-4 w-4"
                          />
                          <span>Tandai sebagai Program Unggulan Beranda</span>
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
