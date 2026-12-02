import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { siteConfig } from "@/lib/site";
import { LoginForm } from "@/app/admin/login/LoginForm";

export const metadata: Metadata = {
  title: "Masuk Admin",
  description: `Halaman masuk pengurus ${siteConfig.organizationName}.`,
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();

  if (session.status === "authenticated") {
    redirect("/admin");
  }

  return (
    <main
      id="konten-utama"
      tabIndex={-1}
      data-surface="light"
      className="bg-navy-950 flex min-h-screen items-center justify-center px-4 py-12 focus:outline-none"
    >
      <div className="bg-paper text-ink border-line w-full max-w-md border p-6 sm:p-8">
        <p className="text-label text-navy-700">Dashboard Pengurus</p>
        <h1 className="text-h2 text-navy-950 mt-2 font-bold">Masuk Admin</h1>
        <p className="text-ink-muted mt-2 text-sm">
          {siteConfig.organizationName} · {siteConfig.cabinetName}
        </p>

        <div className="border-line mt-6 border-t pt-6">
          {session.status === "unconfigured" ? (
            <div className="space-y-4 text-sm">
              <p className="font-semibold text-navy-950">Supabase belum terhubung.</p>
              <p className="text-ink-muted">
                Salin file <code>.env.example</code> menjadi <code>.env.local</code>, isi{" "}
                <code>NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
                <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>, lalu jalankan skrip SQL di{" "}
                <code>supabase/migrations/001_initial_schema.sql</code>.
              </p>
            </div>
          ) : (
            <LoginForm />
          )}
        </div>

        <div className="border-line mt-6 border-t pt-4">
          <Link
            href="/"
            className="text-navy-800 hover:text-navy-950 inline-flex min-h-[44px] items-center font-mono text-xs uppercase underline underline-offset-4"
          >
            Kembali ke beranda publik
          </Link>
        </div>
      </div>
    </main>
  );
}
