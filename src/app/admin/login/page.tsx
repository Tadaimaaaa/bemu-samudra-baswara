import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAdminSession } from "@/lib/admin-auth";
import { siteConfig } from "@/lib/site";
import { CabinetLogoSlot } from "@/components/logo/CabinetLogoSlot";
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
      className="bg-paper-2 relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12 focus:outline-none"
    >
      {/* Aksen busur halus di sudut layar */}
      <svg
        aria-hidden="true"
        viewBox="0 0 500 500"
        className="text-gold-500/20 pointer-events-none fixed -top-24 -right-24 h-80 w-80 sm:h-[420px] sm:w-[420px]"
        fill="none"
      >
        <path d="M90 420 A195 195 0 1 1 420 155" stroke="currentColor" strokeWidth="18" />
      </svg>

      <div className="bg-paper text-ink border-line relative w-full max-w-md rounded-2xl border p-7 shadow-sm sm:p-9">
        <div className="flex items-center gap-3.5">
          <CabinetLogoSlot variant="full-color" className="h-12 w-12 shrink-0" />
          <div>
            <p className="text-label text-navy-800">Dashboard Pengurus</p>
            <h1 className="font-display text-navy-950 text-2xl font-bold tracking-tight">
              Masuk Admin
            </h1>
          </div>
        </div>

        <p className="text-ink-muted mt-3 text-sm">
          {siteConfig.organizationName} · {siteConfig.cabinetName}
        </p>

        <div className="border-line mt-6 border-t pt-6">
          {session.status === "unconfigured" ? (
            <div className="bg-paper-2 border-line space-y-3 rounded-xl border p-4 text-sm">
              <p className="text-navy-950 font-semibold">Supabase belum terhubung.</p>
              <p className="text-ink-muted text-xs leading-relaxed">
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
            className="text-navy-800 hover:text-navy-950 inline-flex min-h-[44px] items-center gap-2 text-xs font-semibold tracking-wider uppercase transition-colors"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Kembali ke Beranda Publik</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
