import Image from "next/image";
import { getSiteSettings } from "@/lib/content";
import { ActionForm } from "@/components/admin/ActionForm";
import { updateIdentitasAction } from "@/app/admin/(panel)/identitas/actions";

export default async function AdminIdentitasPage() {
  const { data: settings } = await getSiteSettings();

  const misiDefault = settings?.misi.join("\n") ?? "";
  const timelineDefault =
    settings?.timeline
      .map((item) => [item.periode, item.judul, item.keterangan].filter(Boolean).join(" | "))
      .join("\n") ?? "";

  return (
    <div className="space-y-8">
      <div className="border-line border-b pb-5">
        <p className="text-label text-ink-muted">Pengaturan Umum</p>
        <h1 className="text-h2 font-display text-navy-950 mt-1 font-bold">
          Identitas, Sambutan &amp; Kontak
        </h1>
        <p className="text-ink-muted mt-2 text-sm">
          Mengisi data Sambutan Presiden Mahasiswa di Beranda, Manifesto, halaman Tentang, dan
          Kontak Sekretariat.
        </p>
      </div>

      <ActionForm action={updateIdentitasAction} submitLabel="Simpan Semua Perubahan">
        <input type="hidden" name="existing_hero_foto_url" value={settings?.hero_foto_url ?? ""} />
        <input
          type="hidden"
          name="existing_presma_foto_url"
          value={settings?.presma_foto_url ?? ""}
        />

        <div className="space-y-6">
          {/* 1. Sambutan Presiden Mahasiswa */}
          <section className="border-line bg-paper space-y-5 rounded-2xl border p-5 sm:p-6">
            <div className="border-line border-b pb-4">
              <p className="text-label text-navy-800 font-semibold">Bagian 01</p>
              <h2 className="font-display text-navy-950 mt-1 text-xl font-bold">
                Sambutan Presiden Mahasiswa (Beranda)
              </h2>
              <p className="text-ink-muted mt-1 text-xs">
                Tampil tepat di bawah Hero halaman utama bersama potret resmi Presiden Mahasiswa.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-5">
                <label htmlFor="presma_foto" className="text-label text-ink-muted block">
                  Foto Potret Presiden Mahasiswa (rasio 3:4, maks 5 MB)
                </label>
                {settings?.presma_foto_url && (
                  <div className="space-y-2.5">
                    <div className="border-line bg-navy-100 relative aspect-[3/4] w-full max-w-[200px] overflow-hidden rounded-2xl border">
                      <Image
                        src={settings.presma_foto_url}
                        alt="Foto Presiden Mahasiswa saat ini"
                        fill
                        sizes="200px"
                        className="object-cover object-top"
                      />
                    </div>
                    <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        name="hapus_presma_foto"
                        className="border-line accent-navy-800 h-4 w-4"
                      />
                      <span>Hapus foto Presiden Mahasiswa saat ini</span>
                    </label>
                  </div>
                )}
                <input
                  id="presma_foto"
                  name="presma_foto"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="border-line bg-paper-2 text-ink block min-h-[44px] w-full border p-2 text-xs"
                />
              </div>

              <div className="space-y-4 lg:col-span-7">
                <div>
                  <label htmlFor="presma_nama" className="text-label text-ink-muted block">
                    Nama Lengkap Presiden Mahasiswa
                  </label>
                  <input
                    id="presma_nama"
                    name="presma_nama"
                    type="text"
                    defaultValue={settings?.presma_nama ?? ""}
                    placeholder="Contoh: Nama Lengkap Presma"
                    className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="presma_sambutan" className="text-label text-ink-muted block">
                    Isi Sambutan Presiden Mahasiswa (pisahkan paragraf dengan baris kosong)
                  </label>
                  <textarea
                    id="presma_sambutan"
                    name="presma_sambutan"
                    rows={7}
                    defaultValue={settings?.presma_sambutan ?? ""}
                    className="border-line bg-paper text-ink mt-1.5 w-full border p-3.5 text-sm leading-relaxed"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 2. Visi, Misi & Manifesto */}
          <section className="border-line bg-paper space-y-5 rounded-2xl border p-5 sm:p-6">
            <div className="border-line border-b pb-4">
              <p className="text-label text-navy-800 font-semibold">Bagian 02</p>
              <h2 className="font-display text-navy-950 mt-1 text-xl font-bold">
                Visi, Misi &amp; Manifesto Beranda
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5">
              <div>
                <label htmlFor="visi" className="text-label text-ink-muted block">
                  Visi Resmi Kabinet
                </label>
                <textarea
                  id="visi"
                  name="visi"
                  rows={2}
                  defaultValue={settings?.visi ?? ""}
                  className="border-line bg-paper text-ink mt-1.5 w-full border p-3.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="misiRaw" className="text-label text-ink-muted block">
                  Misi Resmi Kabinet (satu poin per baris)
                </label>
                <textarea
                  id="misiRaw"
                  name="misiRaw"
                  rows={5}
                  defaultValue={misiDefault}
                  className="border-line bg-paper text-ink mt-1.5 w-full border p-3.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="manifesto" className="text-label text-ink-muted block">
                  Manifesto Beranda (2–3 kalimat sikap kabinet)
                </label>
                <textarea
                  id="manifesto"
                  name="manifesto"
                  rows={3}
                  defaultValue={settings?.manifesto ?? ""}
                  className="border-line bg-paper text-ink mt-1.5 w-full border p-3.5 text-sm"
                />
              </div>
            </div>
          </section>

          {/* 3. Cerita Kabinet & Linimasa */}
          <section className="border-line bg-paper space-y-5 rounded-2xl border p-5 sm:p-6">
            <div className="border-line border-b pb-4">
              <p className="text-label text-navy-800 font-semibold">Bagian 03</p>
              <h2 className="font-display text-navy-950 mt-1 text-xl font-bold">
                Cerita Kabinet &amp; Linimasa Periode (/tentang)
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5">
              <div>
                <label htmlFor="cerita_kabinet" className="text-label text-ink-muted block">
                  Cerita Kabinet (mendukung ## subjudul, - daftar, **tebal**)
                </label>
                <textarea
                  id="cerita_kabinet"
                  name="cerita_kabinet"
                  rows={6}
                  defaultValue={settings?.cerita_kabinet ?? ""}
                  className="border-line bg-paper text-ink mt-1.5 w-full border p-3.5 text-sm leading-relaxed"
                />
              </div>

              <div>
                <label htmlFor="timelineRaw" className="text-label text-ink-muted block">
                  Linimasa Periode (format per baris: Periode | Judul | Keterangan)
                </label>
                <textarea
                  id="timelineRaw"
                  name="timelineRaw"
                  rows={5}
                  defaultValue={timelineDefault}
                  className="border-line bg-paper text-ink mt-1.5 w-full border p-3.5 font-mono text-xs leading-relaxed"
                />
              </div>
            </div>
          </section>

          {/* 4. Kontak & Sekretariat */}
          <section className="border-line bg-paper space-y-5 rounded-2xl border p-5 sm:p-6">
            <div className="border-line border-b pb-4">
              <p className="text-label text-navy-800 font-semibold">Bagian 04</p>
              <h2 className="font-display text-navy-950 mt-1 text-xl font-bold">
                Kontak &amp; Sekretariat (/kontak)
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="email_resmi" className="text-label text-ink-muted block">
                  Email Resmi
                </label>
                <input
                  id="email_resmi"
                  name="email_resmi"
                  type="email"
                  defaultValue={settings?.email_resmi ?? ""}
                  className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="jam_layanan" className="text-label text-ink-muted block">
                  Jam Layanan Sekretariat
                </label>
                <input
                  id="jam_layanan"
                  name="jam_layanan"
                  type="text"
                  defaultValue={settings?.jam_layanan ?? ""}
                  className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="alamat_sekretariat" className="text-label text-ink-muted block">
                  Alamat Sekretariat
                </label>
                <textarea
                  id="alamat_sekretariat"
                  name="alamat_sekretariat"
                  rows={2}
                  defaultValue={settings?.alamat_sekretariat ?? ""}
                  className="border-line bg-paper text-ink mt-1.5 w-full border p-3.5 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="maps_url" className="text-label text-ink-muted block">
                  Tautan Google Maps (https://...)
                </label>
                <input
                  id="maps_url"
                  name="maps_url"
                  type="url"
                  defaultValue={settings?.maps_url ?? ""}
                  className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                />
              </div>

              {/* Arsip foto bersama kepengurusan (opsional bila sewaktu-waktu dipakai ulang) */}
              <div className="border-line bg-paper-2 space-y-3 rounded-xl border p-4 sm:col-span-2">
                <label htmlFor="hero_foto" className="text-label text-ink-muted block">
                  Arsip Foto Bersama Kepengurusan (opsional, rasio 4:3, maks 5 MB)
                </label>
                {settings?.hero_foto_url && (
                  <div className="space-y-2">
                    <div className="border-line bg-navy-100 relative aspect-[4/3] w-full max-w-xs overflow-hidden rounded-xl border">
                      <Image
                        src={settings.hero_foto_url}
                        alt="Foto kepengurusan saat ini"
                        fill
                        sizes="320px"
                        className="object-cover"
                      />
                    </div>
                    <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        name="hapus_hero_foto"
                        className="border-line accent-navy-800 h-4 w-4"
                      />
                      <span>Hapus foto kepengurusan tersimpan</span>
                    </label>
                  </div>
                )}
                <input
                  id="hero_foto"
                  name="hero_foto"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="border-line bg-paper text-ink block min-h-[44px] w-full border p-2 text-xs"
                />
              </div>
            </div>
          </section>
        </div>
      </ActionForm>
    </div>
  );
}
