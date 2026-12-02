import Image from "next/image";
import { Trash2 } from "lucide-react";
import { getGaleriAlbums } from "@/lib/content";
import { formatTanggalIndonesia } from "@/lib/format";
import { ActionForm } from "@/components/admin/ActionForm";
import {
  createAlbumAction,
  deleteGaleriAlbumAction,
  deleteGaleriFotoAction,
  uploadGaleriFotoAction,
} from "@/app/admin/(panel)/galeri/actions";

export default async function AdminGaleriPage() {
  const { data: albums } = await getGaleriAlbums();

  return (
    <div className="space-y-10">
      <div className="border-line border-b pb-5">
        <p className="text-label text-ink-muted">Dokumentasi</p>
        <h1 className="text-h2 text-navy-950 mt-1 font-bold">Kelola Galeri Kegiatan</h1>
        <p className="text-ink-muted mt-2 text-sm">
          Buat album per kegiatan lalu unggah foto dokumentasi asli (maks 5 MB per foto).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="border-line bg-paper-2 border p-5 sm:p-6">
          <h2 className="text-h3 text-navy-950 mb-4 font-bold">1. Buat Album Baru</h2>
          <ActionForm action={createAlbumAction} submitLabel="Buat Album">
            <div>
              <label htmlFor="album-judul" className="text-label text-ink-muted block">
                Nama Kegiatan / Album
              </label>
              <input
                id="album-judul"
                name="judul"
                type="text"
                required
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="album-tanggal" className="text-label text-ink-muted block">
                  Tanggal Kegiatan
                </label>
                <input
                  id="album-tanggal"
                  name="tanggal"
                  type="date"
                  className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="album-urutan" className="text-label text-ink-muted block">
                  Urutan
                </label>
                <input
                  id="album-urutan"
                  name="urutan"
                  type="number"
                  min={0}
                  defaultValue={0}
                  className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="album-deskripsi" className="text-label text-ink-muted block">
                Deskripsi Singkat (opsional)
              </label>
              <textarea
                id="album-deskripsi"
                name="deskripsi"
                rows={2}
                className="border-line bg-paper text-ink mt-1.5 w-full rounded-sm border p-3 text-sm"
              />
            </div>
          </ActionForm>
        </section>

        <section className="border-line bg-paper-2 border p-5 sm:p-6">
          <h2 className="text-h3 text-navy-950 mb-4 font-bold">2. Unggah Foto ke Album</h2>
          {albums.length === 0 ? (
            <p className="text-ink-muted text-sm">
              Buat minimal satu album terlebih dahulu sebelum mengunggah foto.
            </p>
          ) : (
            <ActionForm action={uploadGaleriFotoAction} submitLabel="Unggah Foto">
              <div>
                <label htmlFor="foto-album" className="text-label text-ink-muted block">
                  Pilih Album
                </label>
                <select
                  id="foto-album"
                  name="album_id"
                  required
                  className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
                >
                  {albums.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.judul}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="foto-file" className="text-label text-ink-muted block">
                  File Foto (JPG/PNG/WebP, maks 5 MB)
                </label>
                <input
                  id="foto-file"
                  name="foto"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  required
                  className="border-line bg-paper text-ink mt-1.5 block min-h-[44px] w-full rounded-sm border p-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label htmlFor="foto-caption" className="text-label text-ink-muted block">
                    Keterangan Foto
                  </label>
                  <input
                    id="foto-caption"
                    name="caption"
                    type="text"
                    required
                    className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="foto-urutan" className="text-label text-ink-muted block">
                    Urutan
                  </label>
                  <input
                    id="foto-urutan"
                    name="urutan"
                    type="number"
                    min={0}
                    defaultValue={0}
                    className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </ActionForm>
          )}
        </section>
      </div>

      <section className="space-y-6">
        <h2 className="text-h3 text-navy-950 font-bold">Daftar Album ({albums.length})</h2>
        {albums.map((album) => (
          <div key={album.id} className="border-line space-y-4 border p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-display text-navy-950 text-lg font-bold">{album.judul}</p>
                {album.tanggal && (
                  <p className="text-ink-muted font-mono text-xs">
                    {formatTanggalIndonesia(album.tanggal)}
                  </p>
                )}
              </div>

              <form action={deleteGaleriAlbumAction}>
                <input type="hidden" name="id" value={album.id} />
                <button
                  type="submit"
                  className="border-line text-navy-800 hover:bg-navy-950 hover:text-paper inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border px-3 py-2 font-mono text-xs transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  <span>Hapus Album</span>
                </button>
              </form>
            </div>

            {album.galeri_foto.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {album.galeri_foto.map((foto) => (
                  <div key={foto.id} className="border-line bg-paper-2 space-y-2 border p-2">
                    <div className="bg-navy-900 relative aspect-[4/3] w-full overflow-hidden">
                      <Image
                        src={foto.gambar_url}
                        alt={foto.caption}
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                    </div>
                    <p className="truncate text-xs">{foto.caption}</p>
                    <form action={deleteGaleriFotoAction}>
                      <input type="hidden" name="id" value={foto.id} />
                      <input type="hidden" name="gambar_url" value={foto.gambar_url} />
                      <button
                        type="submit"
                        className="text-navy-800 min-h-[36px] font-mono text-[11px] underline"
                      >
                        Hapus foto
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
