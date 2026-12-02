import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { logoutAdminAction } from "@/app/admin/login/actions";

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const session = await getAdminSession();

  if (session.status === "unconfigured") {
    return (
      <main
        id="konten-utama"
        tabIndex={-1}
        data-surface="light"
        className="bg-paper text-ink mx-auto max-w-3xl px-4 py-16 focus:outline-none"
      >
        <p className="text-label text-navy-700">Pengaturan Awal</p>
        <h1 className="text-h2 text-navy-950 mt-2 font-bold">
          Hubungkan Supabase untuk Mengaktifkan Admin
        </h1>
        <ol className="border-line mt-6 list-decimal space-y-3 border-y py-6 pl-5 text-sm">
          <li>Buat proyek gratis di Supabase dan buka Project Settings → API.</li>
          <li>
            Salin <code>.env.example</code> menjadi <code>.env.local</code>, lalu isi{" "}
            <code>NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
            <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>.
          </li>
          <li>
            Jalankan seluruh isi <code>supabase/migrations/001_initial_schema.sql</code> di Supabase
            SQL Editor.
          </li>
          <li>
            Buat user pengurus di Authentication → Users, lalu masukkan <code>user_id</code>-nya ke
            tabel <code>public.admin_users</code>.
          </li>
        </ol>
        <div className="mt-6">
          <Link
            href="/"
            className="text-navy-800 hover:text-navy-950 inline-flex min-h-[44px] items-center font-mono text-xs uppercase underline underline-offset-4"
          >
            Kembali ke situs publik
          </Link>
        </div>
      </main>
    );
  }

  if (session.status === "unauthenticated") {
    redirect("/admin/login");
  }

  if (session.status === "forbidden") {
    return (
      <main
        id="konten-utama"
        tabIndex={-1}
        data-surface="light"
        className="bg-paper text-ink mx-auto max-w-xl px-4 py-16 focus:outline-none"
      >
        <p className="text-label text-navy-700">Akses Terbatas</p>
        <h1 className="text-h2 text-navy-950 mt-2 font-bold">Akun Belum Terdaftar</h1>
        <p className="text-ink-muted mt-3 text-sm">
          Akun <strong>{session.email}</strong> berhasil masuk, tetapi belum didaftarkan di tabel{" "}
          <code>public.admin_users</code>.
        </p>
        <form action={logoutAdminAction} className="mt-6">
          <button
            type="submit"
            className="bg-navy-950 text-paper min-h-[44px] rounded-sm px-5 py-2.5 text-sm font-semibold"
          >
            Keluar dan Ganti Akun
          </button>
        </form>
      </main>
    );
  }

  return (
    <AdminShell admin={session.admin} logoutAction={logoutAdminAction}>
      {children}
    </AdminShell>
  );
}
