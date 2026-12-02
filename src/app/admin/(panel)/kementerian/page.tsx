import Image from "next/image";
import { Trash2 } from "lucide-react";
import { getKementerianLogoList } from "@/lib/content";
import { ActionForm } from "@/components/admin/ActionForm";
import { AdminEditableRow } from "@/components/admin/AdminEditableRow";
import {
  createKementerianLogoAction,
  deleteKementerianLogoAction,
  updateKementerianLogoAction,
} from "@/app/admin/(panel)/kementerian/actions";

export default async function AdminKementerianPage() {
  const { data: logos, error } = await getKementerianLogoList();

  return (
    <div className="space-y-10">
      <div className="border-line border-b pb-5">
        <p className="text-label text-ink-muted">Beranda &amp; Kabinet</p>
        <h1 className="text-h2 font-display text-navy-950 mt-1 font-bold">
          Kelola Logo Kementerian
        </h1>
        <p className="text-ink-muted mt-2 text-sm">
          Unggah logo masing-masing Kementerian agar tampil bergerak dari kiri ke kanan tepat di
          bawah Sambutan Presiden Mahasiswa.
        </p>
      </div>

      {error && (
        <div className="border-navy-950/30 bg-gold-100 text-navy-950 rounded-2xl border p-4 text-sm">
          Tabel <code>kementerian_logos</code> belum siap ({error}). Jalankan migrasi{" "}
          <code>supabase/migrations/005_kementerian_logos.sql</code> di Supabase SQL Editor.
        </div>
      )}

      <section className="border-line bg-paper rounded-2xl border p-5 sm:p-6">
        <h2 className="font-display text-navy-950 mb-4 text-xl font-bold">
          Tambah Logo Kementerian
        </h2>
        <ActionForm action={createKementerianLogoAction} submitLabel="Simpan Logo">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="kementerian-nama" className="text-label text-ink-muted block">
                Nama Kementerian
              </label>
              <input
                id="kementerian-nama"
                name="nama"
                type="text"
                placeholder="Mis. Kementerian Teknologi Informasi"
                required
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="kementerian-singkatan" className="text-label text-ink-muted block">
                Singkatan / Subjudul (opsional)
              </label>
              <input
                id="kementerian-singkatan"
                name="singkatan"
                type="text"
                placeholder="Mis. Kementekinfo / Inovasi"
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="kementerian-logo" className="text-label text-ink-muted block">
                Berkas Logo (PNG/WebP transparan disarankan, maks 5 MB)
              </label>
              <input
                id="kementerian-logo"
                name="logo"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                required
                className="border-line bg-paper-2 text-ink mt-1.5 block min-h-[44px] w-full border p-2 text-xs"
              />
            </div>

            <div>
              <label htmlFor="kementerian-urutan" className="text-label text-ink-muted block">
                Nomor Urut Tampil
              </label>
              <input
                id="kementerian-urutan"
                name="urutan"
                type="number"
                min={0}
                defaultValue={0}
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
            </div>
          </div>
        </ActionForm>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-navy-950 text-xl font-bold">
          Daftar Logo Kementerian ({logos.length})
        </h2>
        {logos.length === 0 ? (
          <p className="text-ink-muted text-sm">
            Belum ada logo kementerian diunggah (Beranda sementara menampilkan 6 slot contoh).
          </p>
        ) : (
          <div className="space-y-3">
            {logos.map((item) => (
              <AdminEditableRow
                key={item.id}
                summary={
                  <div className="flex items-center gap-4">
                    <div className="border-line bg-paper-2 relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border p-1.5">
                      <Image
                        src={item.logo_url}
                        alt={`Logo ${item.nama}`}
                        width={56}
                        height={56}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-navy-950 truncate text-base font-bold">
                        {item.nama}
                      </p>
                      <p className="text-ink-muted mt-0.5 text-xs">
                        {item.singkatan ? `${item.singkatan} · ` : ""}Urutan #{item.urutan}
                      </p>
                    </div>
                  </div>
                }
                deleteAction={
                  <form action={deleteKementerianLogoAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="logo_url" value={item.logo_url} />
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
                  <ActionForm action={updateKementerianLogoAction} submitLabel="Simpan Perubahan">
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="existing_logo_url" value={item.logo_url} />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`edit-kem-nama-${item.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Nama Kementerian
                        </label>
                        <input
                          id={`edit-kem-nama-${item.id}`}
                          name="nama"
                          type="text"
                          required
                          defaultValue={item.nama}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-kem-singkatan-${item.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Singkatan / Subjudul (opsional)
                        </label>
                        <input
                          id={`edit-kem-singkatan-${item.id}`}
                          name="singkatan"
                          type="text"
                          defaultValue={item.singkatan ?? ""}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-kem-logo-${item.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Ganti Berkas Logo (opsional, maks 5 MB)
                        </label>
                        <input
                          id={`edit-kem-logo-${item.id}`}
                          name="logo"
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          className="border-line bg-paper text-ink mt-1.5 block min-h-[44px] w-full border p-2 text-xs"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-kem-urutan-${item.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Nomor Urut Tampil
                        </label>
                        <input
                          id={`edit-kem-urutan-${item.id}`}
                          name="urutan"
                          type="number"
                          min={0}
                          defaultValue={item.urutan}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                        />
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
