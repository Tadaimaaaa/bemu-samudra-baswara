import { Trash2 } from "lucide-react";
import { getProgramList } from "@/lib/content";
import { ActionForm } from "@/components/admin/ActionForm";
import { createProgramAction, deleteProgramAction } from "@/app/admin/(panel)/program/actions";

export default async function AdminProgramPage() {
  const { data: list } = await getProgramList();

  return (
    <div className="space-y-10">
      <div className="border-line border-b pb-5">
        <p className="text-label text-ink-muted">Agenda Kabinet</p>
        <h1 className="text-h2 text-navy-950 mt-1 font-bold">Kelola Program Kerja</h1>
        <p className="text-ink-muted mt-2 text-sm">
          Tambahkan rencana maupun pelaksanaan program kerja tiap Kementerian.
        </p>
      </div>

      <section className="border-line bg-paper-2 border p-5 sm:p-6">
        <h2 className="text-h3 text-navy-950 mb-4 font-bold">Tambah Program Kerja</h2>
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 w-full rounded-sm border p-3 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 w-full rounded-sm border p-3 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 block min-h-[44px] w-full rounded-sm border p-2 text-xs"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  name="unggulan"
                  className="border-line h-4 w-4 accent-navy-800"
                />
                <span>Tandai sebagai Program Unggulan Beranda</span>
              </label>
            </div>
          </div>
        </ActionForm>
      </section>

      <section className="space-y-4">
        <h2 className="text-h3 text-navy-950 font-bold">Daftar Program ({list.length})</h2>
        {list.length === 0 ? (
          <p className="text-ink-muted text-sm">Belum ada program kerja tersimpan.</p>
        ) : (
          <ul className="divide-line border-line divide-y border-y">
            {list.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-mono text-xs text-navy-700 uppercase">
                    {item.kementerian} · {item.status}
                  </p>
                  <p className="font-display text-navy-950 mt-0.5 font-bold">{item.judul}</p>
                  <p className="text-ink-muted text-xs">{item.ringkasan}</p>
                </div>

                <form action={deleteProgramAction}>
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="gambar_url" value={item.gambar_url ?? ""} />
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
