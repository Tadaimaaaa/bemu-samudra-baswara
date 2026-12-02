"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Award,
  Briefcase,
  Building2,
  ExternalLink,
  FileText,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  SlidersHorizontal,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import type { AdminProfile } from "@/lib/admin-auth";
import { siteConfig } from "@/lib/site";
import { CabinetLogoSlot } from "@/components/logo/CabinetLogoSlot";

interface AdminShellProps {
  admin: AdminProfile;
  logoutAction: () => Promise<void>;
  children: ReactNode;
}

interface AdminNavItem {
  readonly label: string;
  readonly href: string;
  readonly icon: LucideIcon;
  readonly group: "Utama" | "Konten & Media" | "Layanan";
}

const ADMIN_NAV: readonly AdminNavItem[] = [
  { label: "Ringkasan", href: "/admin", icon: LayoutDashboard, group: "Utama" },
  {
    label: "Identitas & Sambutan",
    href: "/admin/identitas",
    icon: SlidersHorizontal,
    group: "Utama",
  },
  { label: "Pengurus", href: "/admin/pengurus", icon: Users, group: "Konten & Media" },
  {
    label: "Logo Kementerian",
    href: "/admin/kementerian",
    icon: Building2,
    group: "Konten & Media",
  },
  { label: "Program Kerja", href: "/admin/program", icon: Briefcase, group: "Konten & Media" },
  { label: "Kabar & Berita", href: "/admin/kabar", icon: Newspaper, group: "Konten & Media" },
  { label: "Galeri Kegiatan", href: "/admin/galeri", icon: Images, group: "Konten & Media" },
  { label: "Dokumen Publik", href: "/admin/dokumen", icon: FileText, group: "Konten & Media" },
  {
    label: "Sertifikat Kegiatan",
    href: "/admin/sertifikat",
    icon: Award,
    group: "Konten & Media",
  },
  { label: "Aspirasi Masuk", href: "/admin/aspirasi", icon: Inbox, group: "Layanan" },
];

const NAV_GROUPS: readonly AdminNavItem["group"][] = ["Utama", "Konten & Media", "Layanan"];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

export function AdminShell({ admin, logoutAction, children }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const activeNav =
    ADMIN_NAV.find((item) =>
      item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href)
    ) ?? ADMIN_NAV[0]!;

  const initials = getInitials(admin.nama);

  const renderNavGroups = (onNavigate?: () => void) => (
    <nav aria-label="Menu admin" className="space-y-5 px-3 py-4">
      {NAV_GROUPS.map((group) => {
        const items = ADMIN_NAV.filter((item) => item.group === group);
        return (
          <div key={group}>
            <p className="text-navy-300/80 mb-2 px-3 text-[11px] font-semibold tracking-[0.12em] uppercase">
              {group}
            </p>
            <ul className="space-y-1">
              {items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm transition-all ${
                        isActive
                          ? "bg-gold-500 text-navy-950 font-semibold shadow-xs"
                          : "text-paper/80 hover:bg-navy-900 hover:text-paper font-medium"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? "text-navy-950" : "text-navy-300"
                        }`}
                        strokeWidth={isActive ? 2 : 1.75}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  const renderSidebarFooter = (onNavigate?: () => void) => (
    <div className="border-line-dark space-y-3 border-t p-4">
      <div className="bg-navy-900/70 border-line-dark flex items-center gap-3 rounded-xl border p-2.5">
        <div className="bg-gold-500 text-navy-950 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="text-paper truncate text-xs font-semibold">{admin.nama}</p>
          <p className="text-navy-300 truncate text-[11px]">Pengurus Aktif</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2">
        <Link
          href="/"
          onClick={onNavigate}
          className="border-line-dark text-paper hover:border-gold-500 hover:text-gold-400 flex min-h-[42px] items-center justify-between rounded-xl border px-3.5 text-xs font-medium transition-colors"
        >
          <span>Lihat Situs Publik</span>
          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        </Link>

        <form action={logoutAction}>
          <button
            type="submit"
            className="border-line-dark text-navy-300 hover:border-gold-500 hover:text-paper flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 text-xs font-medium transition-colors"
          >
            <span>Keluar Dashboard</span>
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="bg-paper-2 text-ink flex min-h-screen flex-col lg:flex-row">
      {/* Sidebar Desktop */}
      <aside className="bg-navy-950 text-paper border-line-dark hidden w-72 shrink-0 flex-col justify-between border-r lg:sticky lg:top-0 lg:flex lg:h-screen lg:overflow-y-auto">
        <div>
          <div className="border-line-dark flex items-center gap-3 border-b px-5 py-5">
            <CabinetLogoSlot variant="reversed" className="h-10 w-10 shrink-0" />
            <div className="min-w-0">
              <p className="text-gold-400 text-[10px] font-semibold tracking-[0.14em] uppercase">
                Panel Admin
              </p>
              <p className="font-display text-paper truncate text-base font-bold leading-tight">
                {siteConfig.shortName} · Samudra Baswara
              </p>
            </div>
          </div>

          {renderNavGroups()}
        </div>

        {renderSidebarFooter()}
      </aside>

      {/* Drawer Seluler */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigasi Admin"
        >
          <button
            type="button"
            aria-label="Tutup menu admin"
            onClick={() => setMobileOpen(false)}
            className="bg-navy-950/60 fixed inset-0 backdrop-blur-[2px]"
          />
          <div className="bg-navy-950 text-paper relative z-10 flex h-full w-72 max-w-[85vw] flex-col justify-between overflow-y-auto shadow-xl">
            <div>
              <div className="border-line-dark flex items-center justify-between border-b px-4 py-4">
                <div className="flex items-center gap-2.5">
                  <CabinetLogoSlot variant="reversed" className="h-9 w-9 shrink-0" />
                  <div>
                    <p className="text-gold-400 text-[10px] font-semibold tracking-[0.12em] uppercase">
                      Panel Admin
                    </p>
                    <p className="font-display text-paper text-sm font-bold">Samudra Baswara</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Tutup menu"
                  className="border-line-dark text-paper inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
              {renderNavGroups(() => setMobileOpen(false))}
            </div>

            {renderSidebarFooter(() => setMobileOpen(false))}
          </div>
        </div>
      )}

      {/* Kolom Konten + Topbar Sticky */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-paper/95 border-line sticky top-0 z-20 border-b backdrop-blur-sm">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Buka menu navigasi admin"
                className="border-line text-navy-950 hover:border-navy-800 inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border lg:hidden"
              >
                <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </button>

              <div className="min-w-0">
                <div className="text-ink-muted flex items-center gap-1.5 text-xs">
                  <span className="hidden sm:inline">Panel Admin</span>
                  <span className="hidden sm:inline">/</span>
                  <span className="text-navy-950 truncate font-semibold">{activeNav.label}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="bg-paper-2 border-line text-ink-muted hidden rounded-full border px-3 py-1 text-xs font-medium sm:inline-flex">
                Periode {siteConfig.period}
              </span>
              <Link
                href="/"
                className="border-line bg-paper text-navy-950 hover:border-navy-800 hover:bg-paper-2 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors"
              >
                <span className="hidden sm:inline">Situs Publik</span>
                <span className="sm:hidden">Beranda</span>
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </header>

        <main
          id="konten-utama"
          tabIndex={-1}
          data-surface="light"
          data-admin-workspace="true"
          className="flex-1 px-4 py-6 focus:outline-none sm:px-6 lg:px-10 lg:py-8"
        >
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
