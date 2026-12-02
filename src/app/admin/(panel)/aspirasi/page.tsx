import Link from "next/link";
import { Download, Trash2 } from "lucide-react";
import { aspirasiRowSchema, ASPIRASI_STATUS, type AspirasiRow } from "@/lib/aspirasi-schema";
import { formatTanggalIndonesia } from "@/lib/format";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ActionForm } from "@/components/admin/ActionForm";
import { deleteAspirasiAction, updateAspirasiAction } from "@/app/admin/(panel)/aspirasi/actions";

const STATUS_LABEL: Record<AspirasiRow["status"], string> = {
  baru: "Baru",
  diproses: "Diproses",
  selesai: "Selesai",
};

interface AdminAspirasiPageProps {
  searchParams: Promise<{ status?: string }>;
}

export default async function AdminAspirasiPage({ searchParams }: AdminAspirasiPageProps) {
  const { status: statusQuery } = await searchParams;
  const activeFilter = ASPIRASI_STATUS.includes(statusQuery as AspirasiRow["status"])
    ? (statusQuery as AspirasiRow["status"])
    : "semua";

  const supabase = await createSupabaseServerClient();
  const rows: AspirasiRow[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("aspirasi")
      .select("*")
      .order("created_at", { ascending: false });

    for (const item of data ?? []) {
      const parsed = aspirasiRowSchema.safeParse(item);
      if (parsed.success) {
        rows.push(parsed.data);
      }
    }
  }

  const countByStatus = {
    semua: rows.length,
    baru: rows.filter((r) => r.status === "baru").length,
    diproses: rows.filter((r) => r.status === "diproses").length,
    selesai: rows.filter((r) => r.status === "selesai").length,
  };

  const filteredRows =
    activeFilter === "semua" ? rows : rows.filter((r) => r.status === activeFilter);

  return (
    <div className="space-y-8">
      <div className="border-line flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-label text-ink-muted">Kementerian Dalam Negeri</p>
          <h1 className="text-h2 text-navy-950 mt-1 font-bold">Aspirasi Mahasiswa</h1>
          <p className="text-ink-muted mt-2 text-sm">
            Tinjau laporan mahasiswa, ubah status penanganan, dan catat tindak lanjut internal.
          </p>
        </div>

        <a
          href="/admin/aspirasi/export"
          className="border-navy-800 text-navy-800 hover:bg-navy-800 hover:text-paper inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-sm border px-4 py-2 font-mono text-xs font-semibold tracking-wider uppercase transition-colors"
        >
          <Download className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          <span>Unduh CSV</span>
        </a>
      </div>

      {/* Filter Status */}
      <div className="flex flex-wrap gap-2">
        {(["semua", ...ASPIRASI_STATUS] as const).map((filterKey) => {
          const isActive = activeFilter === filterKey;
          const label = filterKey === "semua" ? "Semua" : STATUS_LABEL[filterKey];
          const href =
            filterKey === "semua" ? "/admin/aspirasi" : `/admin/aspirasi?status=${filterKey}`;

          return (
            <Link
              key={filterKey}
              href={href}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-sm border px-4 py-2 font-mono text-xs tracking-wider uppercase transition-colors ${
                isActive
                  ? "border-navy-950 bg-navy-950 text-paper font-semibold"
                  : "border-line bg-paper text-navy-800 hover:border-navy-800"
              }`}
            >
              <span>{label}</span>
              <span className="opacity-80">({countByStatus[filterKey]})</span>
            </Link>
          );
        })}
      </div>

      {filteredRows.length === 0 ? (
        <div className="border-line bg-paper-2 border p-6">
          <p className="text-ink-muted text-sm">
            Belum ada kiriman aspirasi pada filter status ini.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredRows.map((item) => {
            const isoDay = item.created_at.slice(0, 10);
            return (
              <article key={item.id} className="border-line bg-paper-2 space-y-5 border p-5 sm:p-6">
                <div className="border-line flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase">
                      <span className="bg-navy-950 text-gold-400 px-2 py-0.5">{item.kategori}</span>
                      <span className="border-line bg-paper text-navy-950 border px-2 py-0.5 font-semibold">
                        {STATUS_LABEL[item.status]}
                      </span>
                      <span className="text-ink-muted">{formatTanggalIndonesia(isoDay)}</span>
                    </div>

                    <p className="text-ink-muted pt-1 text-xs">
                      Pengirim:{" "}
                      {item.anonim ? (
                        <strong className="text-navy-950 font-semibold">Anonim</strong>
                      ) : (
                        <span className="text-navy-950 font-medium">
                          {item.nama_pengirim || "Tanpa nama"}
                          {item.kontak_pengirim ? ` · ${item.kontak_pengirim}` : ""}
                        </span>
                      )}
                    </p>
                  </div>

                  <form action={deleteAspirasiAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <button
                      type="submit"
                      className="border-line text-navy-800 hover:bg-navy-950 hover:text-paper inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border px-3 py-2 font-mono text-xs transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                      <span>Hapus</span>
                    </button>
                  </form>
                </div>

                <p className="text-body measure whitespace-pre-line text-sm">{item.isi}</p>

                <div className="border-line border-t pt-4">
                  <ActionForm action={updateAspirasiAction} submitLabel="Simpan Tindak Lanjut">
                    <input type="hidden" name="id" value={item.id} />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                      <div className="sm:col-span-4">
                        <label
                          htmlFor={`status-${item.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Status Penanganan
                        </label>
                        <select
                          id={`status-${item.id}`}
                          name="status"
                          defaultValue={item.status}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
                        >
                          {ASPIRASI_STATUS.map((st) => (
                            <option key={st} value={st}>
                              {STATUS_LABEL[st]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-8">
                        <label
                          htmlFor={`catatan-${item.id}`}
                          className="text-label text-ink-muted block"
                        >
                          Catatan Tindak Lanjut Internal
                        </label>
                        <input
                          id={`catatan-${item.id}`}
                          name="catatan_admin"
                          type="text"
                          maxLength={1000}
                          defaultValue={item.catatan_admin ?? ""}
                          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                  </ActionForm>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
