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
        <h1 className="text-h2 text-navy-950 mt-1 font-bold">Identitas, Visi Misi &amp; Kontak</h1>
        <p className="text-ink-muted mt-2 text-sm">
          Mengisi data halaman Tentang, Manifesto Beranda, dan Kontak Sekretariat.
        </p>
      </div>

      <ActionForm action={updateIdentitasAction} submitLabel="Simpan Perubahan">
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label htmlFor="visi" className="text-label text-ink-muted block">
              Visi Resmi Kabinet
            </label>
            <textarea
              id="visi"
              name="visi"
              rows={2}
              defaultValue={settings?.visi ?? ""}
              className="border-line bg-paper text-ink mt-1.5 w-full rounded-sm border p-3 text-sm"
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
              className="border-line bg-paper text-ink mt-1.5 w-full rounded-sm border p-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="cerita_kabinet" className="text-label text-ink-muted block">
              Cerita Kabinet (mendukung ## subjudul, - daftar, **tebal**)
            </label>
            <textarea
              id="cerita_kabinet"
              name="cerita_kabinet"
              rows={5}
              defaultValue={settings?.cerita_kabinet ?? ""}
              className="border-line bg-paper text-ink mt-1.5 w-full rounded-sm border p-3 text-sm"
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
              className="border-line bg-paper text-ink mt-1.5 w-full rounded-sm border p-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="timelineRaw" className="text-label text-ink-muted block">
              Linimasa Periode (format per baris: Periode | Judul | Keterangan)
            </label>
            <textarea
              id="timelineRaw"
              name="timelineRaw"
              rows={4}
              defaultValue={timelineDefault}
              className="border-line bg-paper text-ink mt-1.5 w-full rounded-sm border p-3 font-mono text-xs"
            />
          </div>

          <div className="border-line grid grid-cols-1 gap-4 border-t pt-6 sm:grid-cols-2">
            <div>
              <label htmlFor="email_resmi" className="text-label text-ink-muted block">
                Email Resmi
              </label>
              <input
                id="email_resmi"
                name="email_resmi"
                type="email"
                defaultValue={settings?.email_resmi ?? ""}
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 w-full rounded-sm border p-3 text-sm"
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
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>
      </ActionForm>
    </div>
  );
}
