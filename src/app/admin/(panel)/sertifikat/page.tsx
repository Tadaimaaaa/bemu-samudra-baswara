import Link from "next/link";
import { CheckCircle2, ShieldAlert, Trash2, Users } from "lucide-react";
import {
  sertifikatKegiatanSchema,
  sertifikatPenerimaSchema,
  type SertifikatKegiatan,
  type SertifikatPenerima,
} from "@/lib/content-schemas";
import { formatTanggalIndonesia } from "@/lib/format";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ActionForm } from "@/components/admin/ActionForm";
import { AdminEditableRow } from "@/components/admin/AdminEditableRow";
import { SertifikatBulkImportCard } from "@/components/admin/SertifikatBulkImportCard";
import { SertifikatTemplateUploader } from "@/components/admin/SertifikatTemplateUploader";
import {
  bulkImportSertifikatPenerimaAction,
  createSertifikatKegiatanAction,
  createSertifikatPenerimaAction,
  deleteSertifikatKegiatanAction,
  deleteSertifikatPenerimaAction,
  markAllLayakSertifikatPenerimaAction,
  toggleLayakSertifikatPenerimaAction,
  updateSertifikatKegiatanAction,
  updateSertifikatPenerimaAction,
} from "@/app/admin/(panel)/sertifikat/actions";

interface AdminSertifikatPageProps {
  searchParams: Promise<{ kegiatan?: string }>;
}

export default async function AdminSertifikatPage({ searchParams }: AdminSertifikatPageProps) {
  const { kegiatan: kegiatanQuery } = await searchParams;
  const supabase = await createSupabaseServerClient();

  const kegiatanList: SertifikatKegiatan[] = [];
  const recipientCountByEvent = new Map<string, { total: number; layak: number }>();
  let dbError: string | null = null;

  if (supabase) {
    const [kegiatanRes, countRes] = await Promise.all([
      supabase
        .from("sertifikat_kegiatan")
        .select("*")
        .order("tanggal", { ascending: false })
        .order("created_at", { ascending: false }),
      supabase.from("sertifikat_penerima").select("kegiatan_id, layak"),
    ]);

    if (kegiatanRes.error) {
      dbError = kegiatanRes.error.message;
    } else {
      for (const row of kegiatanRes.data ?? []) {
        const parsed = sertifikatKegiatanSchema.safeParse(row);
        if (parsed.success) {
          kegiatanList.push(parsed.data);
        }
      }
    }

    if (!countRes.error) {
      for (const row of countRes.data ?? []) {
        const eventId = String(row.kegiatan_id ?? "");
        if (!eventId) continue;
        const current = recipientCountByEvent.get(eventId) ?? { total: 0, layak: 0 };
        current.total += 1;
        if (row.layak) current.layak += 1;
        recipientCountByEvent.set(eventId, current);
      }
    }
  }

  const selectedKegiatan =
    kegiatanList.find((item) => item.id === kegiatanQuery) ?? kegiatanList[0] ?? null;

  const recipients: SertifikatPenerima[] = [];
  if (supabase && selectedKegiatan) {
    const { data: recRows } = await supabase
      .from("sertifikat_penerima")
      .select("*")
      .eq("kegiatan_id", selectedKegiatan.id)
      .order("layak", { ascending: false })
      .order("nama", { ascending: true });

    for (const row of recRows ?? []) {
      const parsed = sertifikatPenerimaSchema.safeParse(row);
      if (parsed.success) {
        recipients.push(parsed.data);
      }
    }
  }

  const layakCount = recipients.filter((r) => r.layak).length;
  const tidakLayakCount = recipients.length - layakCount;

  return (
    <div className="space-y-10">
      <div className="border-line border-b pb-5">
        <p className="text-label text-ink-muted">Transparansi &amp; Unduhan</p>
        <h1 className="text-h2 font-display text-navy-950 mt-1 font-bold">
          Kelola E-Sertifikat Kegiatan
        </h1>
        <p className="text-ink-muted mt-2 text-sm">
          Buat daftar kegiatan (contoh: HIRM) dan tentukan mahasiswa mana saja yang dinyatakan layak
          mencetak sertifikat di halaman publik <code>/dokumen</code>.
        </p>
      </div>

      {dbError && (
        <div className="border-navy-950/30 bg-gold-100 text-navy-950 rounded-2xl border p-4 text-sm">
          Tabel sertifikat kegiatan belum siap ({dbError}). Jalankan migrasi{" "}
          <code>supabase/migrations/006_sertifikat_kegiatan.sql</code> di Supabase Dashboard → SQL
          Editor.
        </div>
      )}

      {/* Bagian 1: Tambah Kegiatan Baru */}
      <section className="border-line bg-paper rounded-2xl border p-5 sm:p-6">
        <h2 className="font-display text-navy-950 mb-4 text-xl font-bold">
          Tambah Kegiatan Sertifikat
        </h2>
        <ActionForm action={createSertifikatKegiatanAction} submitLabel="Simpan Kegiatan">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sert-keg-nama" className="text-label text-ink-muted block">
                Nama Kegiatan (cth: HIRM 2026)
              </label>
              <input
                id="sert-keg-nama"
                name="nama"
                type="text"
                required
                placeholder="Mis. HIRM 2026"
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="sert-keg-tanggal" className="text-label text-ink-muted block">
                Tanggal Kegiatan
              </label>
              <input
                id="sert-keg-tanggal"
                name="tanggal"
                type="date"
                required
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="sert-keg-tema" className="text-label text-ink-muted block">
                Tema Kegiatan (opsional)
              </label>
              <input
                id="sert-keg-tema"
                name="tema"
                type="text"
                placeholder="Mis. Menumbuhkan Jiwa Kepemimpinan..."
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="sert-keg-penyelenggara" className="text-label text-ink-muted block">
                Penyelenggara
              </label>
              <input
                id="sert-keg-penyelenggara"
                name="penyelenggara"
                type="text"
                defaultValue='BEMU REMA UPI "YPTK" Padang'
                required
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="sert-keg-kode" className="text-label text-ink-muted block">
                Kode / Awalan Nomor Sertifikat (opsional)
              </label>
              <input
                id="sert-keg-kode"
                name="kode_nomor"
                type="text"
                placeholder="Mis. 012/BEMU-HIRM/IX/2026"
                className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="text-ink inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium">
                <input
                  type="checkbox"
                  name="aktif"
                  defaultChecked
                  className="accent-navy-950 h-4 w-4"
                />
                <span>Buka pencetakan untuk mahasiswa di halaman publik</span>
              </label>
            </div>

            <SertifikatTemplateUploader idPrefix="create-keg" />
          </div>
        </ActionForm>
      </section>

      {/* Bagian 2: Daftar Kegiatan */}
      <section className="space-y-4">
        <h2 className="font-display text-navy-950 text-xl font-bold">
          Daftar Kegiatan ({kegiatanList.length})
        </h2>

        {kegiatanList.length === 0 ? (
          <p className="text-ink-muted text-sm">
            Belum ada kegiatan e-sertifikat yang ditambahkan. Buat kegiatan baru di atas untuk mulai
            mengelola daftar peserta.
          </p>
        ) : (
          <div className="space-y-3">
            {kegiatanList.map((keg) => {
              const counts = recipientCountByEvent.get(keg.id) ?? { total: 0, layak: 0 };
              const isSelected = selectedKegiatan?.id === keg.id;
              return (
                <AdminEditableRow
                  key={keg.id}
                  summary={
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-semibold ${
                            keg.aktif
                              ? "bg-navy-950 text-gold-400"
                              : "border-line bg-paper-2 text-ink-muted border"
                          }`}
                        >
                          {keg.aktif ? "Aktif" : "Ditutup"}
                        </span>
                        <span className="text-ink-muted">
                          {formatTanggalIndonesia(keg.tanggal)}
                        </span>
                        <span className="text-ink-muted">·</span>
                        <span className="text-navy-800 font-semibold">
                          {counts.layak}/{counts.total} peserta layak
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-medium ${
                            keg.template_url
                              ? "border-navy-800/30 bg-paper-2 text-navy-950"
                              : "border-line bg-paper text-ink-muted"
                          }`}
                        >
                          {keg.template_url ? "Desain Kustom" : "Desain Bawaan"}
                        </span>
                      </div>

                      <p className="font-display text-navy-950 text-lg font-bold">{keg.nama}</p>
                      {keg.tema && <p className="text-ink-muted text-xs">{keg.tema}</p>}
                    </div>
                  }
                  deleteAction={
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/sertifikat?kegiatan=${keg.id}#kelola-peserta`}
                        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                          isSelected
                            ? "border-navy-950 bg-navy-950 text-paper"
                            : "border-line bg-paper text-navy-950 hover:border-navy-800"
                        }`}
                      >
                        <Users className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>{isSelected ? "Sedang Dikelola" : "Kelola Peserta"}</span>
                      </Link>

                      <form action={deleteSertifikatKegiatanAction}>
                        <input type="hidden" name="id" value={keg.id} />
                        <input type="hidden" name="template_url" value={keg.template_url ?? ""} />
                        <button
                          type="submit"
                          className="border-line text-navy-800 hover:border-navy-950 hover:bg-navy-950 hover:text-paper inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      </form>
                    </div>
                  }
                  editForm={
                    <ActionForm
                      action={updateSertifikatKegiatanAction}
                      submitLabel="Simpan Perubahan"
                    >
                      <input type="hidden" name="id" value={keg.id} />
                      <input
                        type="hidden"
                        name="existing_template_url"
                        value={keg.template_url ?? ""}
                      />
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`edit-keg-nama-${keg.id}`}
                            className="text-label text-ink-muted block"
                          >
                            Nama Kegiatan
                          </label>
                          <input
                            id={`edit-keg-nama-${keg.id}`}
                            name="nama"
                            type="text"
                            required
                            defaultValue={keg.nama}
                            className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`edit-keg-tanggal-${keg.id}`}
                            className="text-label text-ink-muted block"
                          >
                            Tanggal Kegiatan
                          </label>
                          <input
                            id={`edit-keg-tanggal-${keg.id}`}
                            name="tanggal"
                            type="date"
                            required
                            defaultValue={keg.tanggal}
                            className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`edit-keg-tema-${keg.id}`}
                            className="text-label text-ink-muted block"
                          >
                            Tema Kegiatan (opsional)
                          </label>
                          <input
                            id={`edit-keg-tema-${keg.id}`}
                            name="tema"
                            type="text"
                            defaultValue={keg.tema ?? ""}
                            className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`edit-keg-penyelenggara-${keg.id}`}
                            className="text-label text-ink-muted block"
                          >
                            Penyelenggara
                          </label>
                          <input
                            id={`edit-keg-penyelenggara-${keg.id}`}
                            name="penyelenggara"
                            type="text"
                            required
                            defaultValue={keg.penyelenggara}
                            className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`edit-keg-kode-${keg.id}`}
                            className="text-label text-ink-muted block"
                          >
                            Kode / Awalan Nomor Sertifikat
                          </label>
                          <input
                            id={`edit-keg-kode-${keg.id}`}
                            name="kode_nomor"
                            type="text"
                            defaultValue={keg.kode_nomor ?? ""}
                            className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                          />
                        </div>

                        <div className="flex items-end pb-2">
                          <label className="text-ink inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium">
                            <input
                              type="checkbox"
                              name="aktif"
                              defaultChecked={keg.aktif}
                              className="accent-navy-950 h-4 w-4"
                            />
                            <span>Buka pencetakan untuk publik</span>
                          </label>
                        </div>

                        <SertifikatTemplateUploader
                          idPrefix={`edit-keg-${keg.id}`}
                          initialTemplateUrl={
                            keg.template_url ??
                            (/hirm/i.test(keg.nama) ? "/images/sertifikat-hirm-2026.jpg" : null)
                          }
                          initialNamaPosisiY={
                            !keg.template_url && /hirm/i.test(keg.nama) && keg.nama_posisi_y === 47
                              ? 57.5
                              : keg.nama_posisi_y
                          }
                          initialNamaWarna={
                            !keg.template_url &&
                            /hirm/i.test(keg.nama) &&
                            keg.nama_warna === "#081b30"
                              ? "#3b2b1d"
                              : keg.nama_warna
                          }
                          initialNamaUkuran={
                            !keg.template_url &&
                            /hirm/i.test(keg.nama) &&
                            (keg.nama_ukuran === 46 || keg.nama_ukuran === 88)
                              ? 96
                              : keg.nama_ukuran
                          }
                          initialTampilkanNomor={keg.tampilkan_nomor}
                          initialNomorPosisiY={keg.nomor_posisi_y}
                          initialTampilkanPeran={keg.tampilkan_peran}
                          initialPeranPosisiY={keg.peran_posisi_y}
                        />
                      </div>
                    </ActionForm>
                  }
                />
              );
            })}
          </div>
        )}
      </section>

      {/* Bagian 3: Kelola Kelayakan Penerima Kegiatan Terpilih */}
      {selectedKegiatan && (
        <section id="kelola-peserta" className="border-line space-y-6 border-t pt-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-label text-navy-800 font-semibold">Verifikasi Kelayakan Peserta</p>
              <h2 className="font-display text-navy-950 mt-1 text-2xl font-bold">
                {selectedKegiatan.nama}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className="border-line bg-paper text-navy-950 rounded-full border px-3.5 py-1.5">
                Total: {recipients.length}
              </span>
              <span className="bg-navy-950 text-gold-400 rounded-full px-3.5 py-1.5">
                Layak: {layakCount}
              </span>
              <span className="border-navy-950/30 bg-gold-100 text-navy-950 rounded-full border px-3.5 py-1.5">
                Tidak Layak: {tidakLayakCount}
              </span>
            </div>
          </div>

          {/* Grid Tambah Satuan & Impor Massal */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Tambah 1 Peserta */}
            <div className="border-line bg-paper rounded-2xl border p-5 sm:p-6">
              <h3 className="font-display text-navy-950 mb-4 text-lg font-bold">
                Tambah Satu Penerima
              </h3>
              <ActionForm action={createSertifikatPenerimaAction} submitLabel="Simpan Peserta">
                <input type="hidden" name="kegiatan_id" value={selectedKegiatan.id} />
                <div className="space-y-4">
                  <div>
                    <label htmlFor="peserta-nama" className="text-label text-ink-muted block">
                      Nama Lengkap Mahasiswa
                    </label>
                    <input
                      id="peserta-nama"
                      name="nama"
                      type="text"
                      required
                      placeholder="Contoh: Ahmad Fauzan"
                      className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="peserta-nim" className="text-label text-ink-muted block">
                        NIM (opsional)
                      </label>
                      <input
                        id="peserta-nim"
                        name="nim"
                        type="text"
                        placeholder="23101152610001"
                        className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="peserta-peran" className="text-label text-ink-muted block">
                        Peran / Predikat
                      </label>
                      <input
                        id="peserta-peran"
                        name="peran"
                        type="text"
                        defaultValue="Peserta"
                        required
                        placeholder="Peserta / Panitia / Juara 1"
                        className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="peserta-nomor" className="text-label text-ink-muted block">
                      Nomor Sertifikat Khusus (opsional)
                    </label>
                    <input
                      id="peserta-nomor"
                      name="nomor_sertifikat"
                      type="text"
                      placeholder="Kosongkan untuk nomor otomatis dari kode kegiatan"
                      className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="peserta-catatan" className="text-label text-ink-muted block">
                      Catatan Kelayakan (ditampilkan jika tidak layak)
                    </label>
                    <input
                      id="peserta-catatan"
                      name="catatan_kelayakan"
                      type="text"
                      placeholder="Mis. Kehadiran di bawah 75% / Belum mengisi absen akhir"
                      className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                    />
                  </div>

                  <label className="text-ink inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium">
                    <input
                      type="checkbox"
                      name="layak"
                      defaultChecked
                      className="accent-navy-950 h-4 w-4"
                    />
                    <span>Dinyatakan LAYAK mencetak sertifikat</span>
                  </label>
                </div>
              </ActionForm>
            </div>

            {/* Impor Massal */}
            <SertifikatBulkImportCard
              kegiatanId={selectedKegiatan.id}
              action={bulkImportSertifikatPenerimaAction}
            />
          </div>

          {/* Daftar Peserta */}
          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-display text-navy-950 text-lg font-bold">
                Daftar Peserta Terdaftar ({recipients.length})
              </h3>

              {recipients.length > 0 && tidakLayakCount > 0 && (
                <form action={markAllLayakSertifikatPenerimaAction}>
                  <input type="hidden" name="kegiatan_id" value={selectedKegiatan.id} />
                  <button
                    type="submit"
                    className="bg-navy-950 text-gold-400 hover:bg-gold-500 hover:text-navy-950 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                    <span>Tandai Layak Semua ({tidakLayakCount})</span>
                  </button>
                </form>
              )}

              {recipients.length > 0 && tidakLayakCount === 0 && (
                <span className="border-navy-800/30 bg-navy-100/70 text-navy-950 inline-flex items-center gap-1.5 self-start rounded-full border px-3.5 py-1.5 text-xs font-semibold sm:self-auto">
                  <CheckCircle2
                    className="text-navy-800 h-3.5 w-3.5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span>Semua Layak Cetak</span>
                </span>
              )}
            </div>

            {recipients.length === 0 ? (
              <p className="text-ink-muted border-line rounded-2xl border p-6 text-sm">
                Belum ada daftar peserta untuk kegiatan <strong>{selectedKegiatan.nama}</strong>.
                Tambahkan peserta melalui formulir di atas.
              </p>
            ) : (
              recipients.map((rec) => (
                <AdminEditableRow
                  key={rec.id}
                  summary={
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
                            rec.layak
                              ? "bg-navy-950 text-gold-400"
                              : "border-navy-950/30 bg-gold-100 text-navy-950 border"
                          }`}
                        >
                          {rec.layak ? (
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                          )}
                          <span>{rec.layak ? "Layak Cetak" : "Tidak Layak"}</span>
                        </span>
                        <span className="text-navy-800 font-semibold">{rec.peran}</span>
                        {rec.nim && <span className="text-ink-muted">· NIM {rec.nim}</span>}
                        {rec.nomor_sertifikat && (
                          <span className="text-ink-muted">· No. {rec.nomor_sertifikat}</span>
                        )}
                      </div>

                      <p className="font-display text-navy-950 text-base font-bold">{rec.nama}</p>
                      {rec.catatan_kelayakan && (
                        <p className="text-ink-muted text-xs">Catatan: {rec.catatan_kelayakan}</p>
                      )}
                    </div>
                  }
                  deleteAction={
                    <div className="flex flex-wrap items-center gap-2">
                      <form action={toggleLayakSertifikatPenerimaAction}>
                        <input type="hidden" name="id" value={rec.id} />
                        <input
                          type="hidden"
                          name="next_layak"
                          value={rec.layak ? "false" : "true"}
                        />
                        <button
                          type="submit"
                          className="border-line bg-paper text-navy-950 hover:border-navy-800 inline-flex min-h-[40px] cursor-pointer items-center rounded-xl border px-3 py-2 text-xs font-semibold transition-colors"
                        >
                          {rec.layak ? "Tandai Tidak Layak" : "Tandai Layak"}
                        </button>
                      </form>

                      <form action={deleteSertifikatPenerimaAction}>
                        <input type="hidden" name="id" value={rec.id} />
                        <button
                          type="submit"
                          className="border-line text-navy-800 hover:border-navy-950 hover:bg-navy-950 hover:text-paper inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      </form>
                    </div>
                  }
                  editForm={
                    <ActionForm
                      action={updateSertifikatPenerimaAction}
                      submitLabel="Simpan Perubahan"
                    >
                      <input type="hidden" name="id" value={rec.id} />
                      <input type="hidden" name="kegiatan_id" value={rec.kegiatan_id} />
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`edit-rec-nama-${rec.id}`}
                            className="text-label text-ink-muted block"
                          >
                            Nama Lengkap
                          </label>
                          <input
                            id={`edit-rec-nama-${rec.id}`}
                            name="nama"
                            type="text"
                            required
                            defaultValue={rec.nama}
                            className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`edit-rec-nim-${rec.id}`}
                            className="text-label text-ink-muted block"
                          >
                            NIM (opsional)
                          </label>
                          <input
                            id={`edit-rec-nim-${rec.id}`}
                            name="nim"
                            type="text"
                            defaultValue={rec.nim ?? ""}
                            className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`edit-rec-peran-${rec.id}`}
                            className="text-label text-ink-muted block"
                          >
                            Peran / Predikat
                          </label>
                          <input
                            id={`edit-rec-peran-${rec.id}`}
                            name="peran"
                            type="text"
                            required
                            defaultValue={rec.peran}
                            className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`edit-rec-nomor-${rec.id}`}
                            className="text-label text-ink-muted block"
                          >
                            Nomor Sertifikat Khusus
                          </label>
                          <input
                            id={`edit-rec-nomor-${rec.id}`}
                            name="nomor_sertifikat"
                            type="text"
                            defaultValue={rec.nomor_sertifikat ?? ""}
                            className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label
                            htmlFor={`edit-rec-catatan-${rec.id}`}
                            className="text-label text-ink-muted block"
                          >
                            Catatan Kelayakan
                          </label>
                          <input
                            id={`edit-rec-catatan-${rec.id}`}
                            name="catatan_kelayakan"
                            type="text"
                            defaultValue={rec.catatan_kelayakan ?? ""}
                            className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full border px-3.5 py-2 text-sm"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="text-ink inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium">
                            <input
                              type="checkbox"
                              name="layak"
                              defaultChecked={rec.layak}
                              className="accent-navy-950 h-4 w-4"
                            />
                            <span>Dinyatakan LAYAK mencetak sertifikat</span>
                          </label>
                        </div>
                      </div>
                    </ActionForm>
                  }
                />
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
}
