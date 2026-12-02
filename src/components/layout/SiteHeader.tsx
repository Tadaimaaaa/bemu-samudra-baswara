"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { primaryNavItems } from "@/lib/navigation";
import { siteConfig } from "@/lib/site";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { CabinetLogoSlot } from "@/components/logo/CabinetLogoSlot";

const HEADER_NAV_ITEMS = primaryNavItems.filter((item) => item.href !== "/");

export function SiteHeader() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  return (
    <>
      <header
        data-surface="light"
        className={`fixed inset-x-0 top-0 z-40 h-16 transition-colors duration-200 lg:h-[72px] ${
          isScrolled ? "bg-paper border-line border-b" : "bg-paper/85"
        }`}
      >
        <div className="flex h-full w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-12">
          <Link
            href="/"
            className="group inline-flex min-h-[44px] shrink-0 items-center gap-2.5 py-1"
          >
            <span data-navbar-logo="true" className="inline-flex shrink-0">
              <CabinetLogoSlot
                variant="full-color"
                className="h-9 w-9 shrink-0 transition-transform duration-300 group-hover:scale-[1.06]"
              />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-display text-navy-950 text-sm font-bold tracking-tight whitespace-nowrap sm:text-base">
                {siteConfig.shortName} {siteConfig.campus}
              </span>
              <span className="text-ink-muted text-[11px] font-medium tracking-[0.04em] whitespace-nowrap">
                {siteConfig.cabinetName}
              </span>
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
            {HEADER_NAV_ITEMS.map((item) => {
              const isActive = pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`link-draw relative inline-flex min-h-[44px] items-center px-3 text-sm whitespace-nowrap transition-colors xl:px-3.5 ${
                    isActive ? "text-navy-950 font-semibold" : "text-ink-muted hover:text-navy-950"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="bg-gold-500 absolute right-3 bottom-1 left-3 h-0.5 xl:right-3.5 xl:left-3.5"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/aspirasi"
              className="bg-navy-950 text-paper hover:bg-gold-500 hover:text-navy-950 hidden min-h-[44px] items-center justify-center rounded-sm px-5 py-2.5 text-sm font-semibold transition-colors duration-200 lg:inline-flex"
            >
              Sampaikan Aspirasi
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="menu-mobile"
              aria-label="Buka menu navigasi"
              className="border-line text-navy-950 hover:border-navy-800 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border transition-colors lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        isOpen={menuOpen}
        pathname={pathname}
        onClose={closeMenu}
        returnFocusRef={menuButtonRef}
      />
    </>
  );
}
