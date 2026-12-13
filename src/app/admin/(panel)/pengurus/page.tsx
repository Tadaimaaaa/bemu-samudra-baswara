import Image from "next/image";
import { Trash2 } from "lucide-react";
import { getPengurusList } from "@/lib/content";
import { DEFAULT_KABINET_ROSTER, normalizePengurusName } from "@/lib/kabinet-roster";
import { ActionForm } from "@/components/admin/ActionForm";
import { AdminEditableRow } from "@/components/admin/AdminEditableRow";
import {
  createPengurusAction,
  deletePengurusAction,
  syncDefaultKabinetAction,
  updatePengurusAction,
} from "@/app/admin/(panel)/pengurus/actions";

export default async function AdminPengurusPage() {
  const { data: list } = await getPengurusList();
  const existingNames = new Set(list.map((p) => normalizePengurusName(p.nama)));
  const missingCount = DEFAULT_KABINET_ROSTER.filter(
    (member) => !existingNames.has(normalizePengurusName(member.nama))
  ).length;

  return (
    <div className="space-y-10">
      <div className="border-line border-b pb-5">
        <p className="text-label text-ink-muted">Struktur Kabinet</p>
        <h1 className="text-h2 font-display text-navy-950 mt-1 font-bold">Kelola Pengurus</h1>
        <p className="text-ink-muted mt-2 text-sm">
          Tambahkan, ubah, atau hapus pimpinan utama maupun jajaran Kementerian beserta foto resmi
          (maksimal 5 MB).
        </p>
      </div>

      {missingCount > 0 && (
        <section className="border-navy-950/20 bg-gold-100 rounded-2xl border p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="font-display text-navy-950 text-base font-bold">
                Sinkronkan Daftar Resmi Kabinet Samudra Baswara (40 Pengurus)
              </p>
              <p className="text-navy-950/80 text-xs leading-relaxed sm:text-sm">
                Seluruh 40 pengurus sudah tampil di halaman publik <code>/struktur</code>. Klik
                tombol di samping agar <strong>{missingCount}</strong> nama yang belum masuk ke
                database tersimpan di daftar ini sehingga Anda bisa langsung mengunggah foto tiap
                orang (foto yang sudah ada tidak akan tertimpa).
              </p>
            </div>
            <ActionForm
              action={syncDefaultKabinetAction}
              submitLabel="Sinkronkan 40 Pengurus ke Database"
              pendingLabel="Menyinkronkan..."
              className="shrink-0"
            >
              {null}
            </ActionForm>
          </div>
        </section>
      )}

      <section className="border-line bg-paper rounded-2xl border p-5 sm:p-6">
        <h2 className="font-display text-navy-950 mb-4 text-xl font-bold">Tambah Pengurus</h2>
        <ActionForm action={createPengurusAction} submitLabel="Simpan Pengurus">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="nama" className="text-label text-ink-muted block">
                Nama Lengkap
              </label>
              <input
                id="nama"
                name="nama"
                type="text"
                required
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="jabatan" className="text-label text-ink-muted block">
                Jabatan
              </label>
              <input
                id="jabatan"
                name="jabatan"
                type="text"
                required
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="kementerian" className="text-label text-ink-muted block">
                Kementerian (opsional untuk Pimpinan)
              </label>
              <input
                id="kementerian"
                name="kementerian"
                type="text"
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="urutan" className="text-label text-ink-muted block">
                Nomor Urut Tampil
              </label>
              <input
                id="urutan"
                name="urutan"
                type="number"
                min={0}
                defaultValue={0}
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
              <p className="text-ink-muted mt-1 text-[11px]">
                Di Jajaran Kepresidenan, nomor urut yang sama tampil sejajar dalam 1 baris.
              </p>
            </div>

            <div>
              <label htmlFor="foto" className="text-label text-ink-muted block">
                Foto Resmi (rasio 4:5, maks 5 MB)
              </label>
              <input
                id="foto"
                name="foto"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="border-line bg-paper-2 text-ink mt-1.5 block min-h-[44px] w-full border p-2 text-xs"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  name="is_pimpinan"
                  className="border-line accent-navy-800 h-4 w-4"
                />
                <span>Tampilkan di grup Jajaran Kepresidenan</span>
              </label>
            </div>
          </div>
        </ActionForm>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-navy-950 text-xl font-bold">
          Daftar Pengurus ({list.length})
        </h2>
        {list.length === 0 ? (
          <p className="text-ink-muted text-sm">Belum ada data pengurus tersimpan.</p>
        ) : (
          <div className="space-y-3">
            {list.map((person) => (
              <AdminEditableRow
                key={person.id}
                summary={
                  <div className="flex items-center gap-4">
                    <div className="bg-navy-900 border-line relative h-14 w-12 shrink-0 overflow-hidden rounded-xl border">
                      {person.foto_url && (
                        <Image
                          src={person.foto_url}
                          alt={person.nama}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-navy-950 truncate text-base font-bold">
                        {person.nama}
                      </p>
                      <p className="text-ink-muted mt-0.5 text-xs">
                        {person.jabatan}
                        {person.kementerian ? ` · ${person.kementerian}` : ""}
                        {person.is_pimpinan ? " · Pimpinan" : ""}
                        {` · Urutan #${person.urutan}`}
                      </p>
                    </div>
                  </div>
                }
                deleteAction={
                  <form action={deletePengurusAction}>
                    <input type="hidden" name="id" value={person.id} />
                    <input type="hidden" name="foto_url" value={person.foto_url ?? ""} />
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
                  <ActionForm action={updatePengurusAction} submitLabel="Simpan Perubahan">
                    <input type="hidden" name="id" value={person.id} />
                    <input type="hidden" name="existing_foto_url" value={person.foto_url ?? ""} />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`edit-nama-${person.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Nama Lengkap
                        </label>
                        <input
                          id={`edit-nama-${person.id}`}
                          name="nama"
                          type="text"
                          required
                          defaultValue={person.nama}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-jabatan-${person.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Jabatan
                        </label>
                        <input
                          id={`edit-jabatan-${person.id}`}
                          name="jabatan"
                          type="text"
                          required
                          defaultValue={person.jabatan}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-kementerian-${person.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Kementerian (opsional untuk Pimpinan)
                        </label>
                        <input
                          id={`edit-kementerian-${person.id}`}
                          name="kementerian"
                          type="text"
                          defaultValue={person.kementerian ?? ""}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-urutan-${person.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Nomor Urut Tampil
                        </label>
                        <input
                          id={`edit-urutan-${person.id}`}
                          name="urutan"
                          type="number"
                          min={0}
                          defaultValue={person.urutan}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-foto-${person.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Ganti Foto (opsional, rasio 4:5, maks 5 MB)
                        </label>
                        <input
                          id={`edit-foto-${person.id}`}
                          name="foto"
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          className="border-line bg-paper text-ink mt-1.5 block min-h-[44px] w-full border p-2 text-xs"
                        />
                        {person.foto_url && (
                          <label className="mt-2 inline-flex min-h-[32px] cursor-pointer items-center gap-2 text-xs">
                            <input
                              type="checkbox"
                              name="hapus_foto"
                              className="border-line accent-navy-800 h-4 w-4"
                            />
                            <span>Hapus foto saat ini</span>
                          </label>
                        )}
                      </div>

                      <div className="flex items-center pt-2">
                        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm">
                          <input
                            type="checkbox"
                            name="is_pimpinan"
                            defaultChecked={person.is_pimpinan}
                            className="border-line accent-navy-800 h-4 w-4"
                          />
                          <span>Tampilkan di grup Jajaran Kepresidenan</span>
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
