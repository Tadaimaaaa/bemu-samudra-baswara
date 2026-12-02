"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import type { AdminProfile } from "@/lib/admin-auth";
import { siteConfig } from "@/lib/site";

interface AdminShellProps {
  admin: AdminProfile;
  logoutAction: () => Promise<void>;
  children: ReactNode;
}

const ADMIN_NAV = [
  { label: "Ringkasan", href: "/admin" },
  { label: "Identitas & Visi Misi", href: "/admin/identitas" },
  { label: "Pengurus", href: "/admin/pengurus" },
  { label: "Program Kerja", href: "/admin/program" },
  { label: "Kabar & Berita", href: "/admin/kabar" },
  { label: "Galeri Kegiatan", href: "/admin/galeri" },
  { label: "Dokumen Publik", href: "/admin/dokumen" },
  { label: "Aspirasi Masuk", href: "/admin/aspirasi" },
] as const;

export function AdminShell({ admin, logoutAction, children }: AdminShellProps) {
  const pathname = usePathname();

  return (
    <div className="bg-paper text-ink flex min-h-screen flex-col lg:flex-row">
      {/* Sidebar / Bar navigasi admin */}
      <aside className="bg-navy-950 text-paper border-line-dark flex w-full shrink-0 flex-col justify-between border-b lg:w-64 lg:border-r lg:border-b-0">
        <div>
          <div className="border-line-dark border-b px-5 py-5">
            <p className="text-gold-400 font-mono text-[11px] tracking-[0.12em] uppercase">
              Panel Admin
            </p>
            <p className="font-display text-paper mt-1 text-lg font-bold">
              {siteConfig.shortName} · Samudra Baswara
            </p>
            <p className="text-navy-300 mt-1 truncate text-xs">{admin.nama}</p>
          </div>

          <nav aria-label="Menu admin" className="p-3">
            <ul className="flex flex-wrap gap-1 lg:flex-col">
              {ADMIN_NAV.map((item) => {
                const isActive =
                  item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex min-h-[44px] items-center rounded-sm px-3 text-sm transition-colors ${
                        isActive
                          ? "bg-gold-500 text-navy-950 font-semibold"
                          : "text-paper/85 hover:bg-navy-900 hover:text-paper"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="border-line-dark space-y-2 border-t p-4">
          <Link
            href="/"
            className="border-line-dark text-paper hover:border-gold-500 hover:text-gold-400 flex min-h-[44px] items-center justify-between rounded-sm border px-3 text-xs font-medium transition-colors"
          >
            <span>Lihat Situs Publik</span>
            <ExternalLink className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>

          <form action={logoutAction}>
            <button
              type="submit"
              className="border-line-dark text-navy-300 hover:border-gold-500 hover:text-paper flex min-h-[44px] w-full items-center justify-between rounded-sm border px-3 text-xs font-medium transition-colors"
            >
              <span>Keluar</span>
              <LogOut className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </form>
        </div>
      </aside>

      <main
        id="konten-utama"
        tabIndex={-1}
        data-surface="light"
        className="flex-1 px-4 py-6 focus:outline-none sm:px-6 lg:px-10 lg:py-8"
      >
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
