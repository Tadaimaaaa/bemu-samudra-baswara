import Image from "next/image";
import { Trash2 } from "lucide-react";
import { getPengurusList } from "@/lib/content";
import { ActionForm } from "@/components/admin/ActionForm";
import { createPengurusAction, deletePengurusAction } from "@/app/admin/(panel)/pengurus/actions";

export default async function AdminPengurusPage() {
  const { data: list } = await getPengurusList();

  return (
    <div className="space-y-10">
      <div className="border-line border-b pb-5">
        <p className="text-label text-ink-muted">Struktur Kabinet</p>
        <h1 className="text-h2 text-navy-950 mt-1 font-bold">Kelola Pengurus</h1>
        <p className="text-ink-muted mt-2 text-sm">
          Tambahkan pimpinan utama maupun jajaran Kementerian beserta foto resmi (maksimal 5 MB).
        </p>
      </div>

      <section className="border-line bg-paper-2 border p-5 sm:p-6">
        <h2 className="text-h3 text-navy-950 mb-4 font-bold">Tambah Pengurus</h2>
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
              />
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
                className="border-line bg-paper text-ink mt-1.5 block min-h-[44px] w-full rounded-sm border p-2 text-xs"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  name="is_pimpinan"
                  className="border-line h-4 w-4 accent-navy-800"
                />
                <span>Tampilkan di grup Pimpinan &amp; Sekretariat</span>
              </label>
            </div>
          </div>
        </ActionForm>
      </section>

      <section className="space-y-4">
        <h2 className="text-h3 text-navy-950 font-bold">Daftar Pengurus ({list.length})</h2>
        {list.length === 0 ? (
          <p className="text-ink-muted text-sm">Belum ada data pengurus tersimpan.</p>
        ) : (
          <ul className="divide-line border-line divide-y border-y">
            {list.map((person) => (
              <li
                key={person.id}
                className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="bg-navy-900 relative h-14 w-12 shrink-0 overflow-hidden">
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
                  <div>
                    <p className="font-display text-navy-950 font-bold">{person.nama}</p>
                    <p className="text-ink-muted text-xs">
                      {person.jabatan}
                      {person.kementerian ? ` · ${person.kementerian}` : ""}
                      {person.is_pimpinan ? " · Pimpinan" : ""}
                    </p>
                  </div>
                </div>

                <form action={deletePengurusAction}>
                  <input type="hidden" name="id" value={person.id} />
                  <input type="hidden" name="foto_url" value={person.foto_url ?? ""} />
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
