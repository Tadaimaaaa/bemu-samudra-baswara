"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { primaryNavItems } from "@/lib/navigation";
import { siteConfig } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { MobileMenu } from "@/components/layout/MobileMenu";

function NavStar() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className="text-gold-500 h-2.5 w-2.5 shrink-0"
      fill="currentColor"
    >
      <path d="M6 0L7.4 4.6L12 6L7.4 7.4L6 12L4.6 7.4L0 6L4.6 4.6Z" />
    </svg>
  );
}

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
        className={`fixed inset-x-0 top-0 z-40 h-16 transition-colors duration-200 lg:h-[72px] ${
          isScrolled ? "bg-navy-950 border-line-dark border-b" : "bg-transparent"
        }`}
      >
        <Container className="flex h-full items-center justify-between gap-3">
          <Link
            href="/"
            className="group inline-flex min-h-[44px] shrink-0 items-center gap-2.5 py-1"
          >
            {/* Slot simbol sementara sampai Fase 2 (Logo SVG berlapis) */}
            <span
              aria-hidden="true"
              className="border-gold-500/70 bg-navy-900/70 text-gold-400 flex h-9 w-9 shrink-0 items-center justify-center rounded-xs border font-mono text-[9px] font-bold tracking-wider uppercase"
            >
              LOGO
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-paper group-hover:text-gold-400 text-base font-bold tracking-tight transition-colors">
                {siteConfig.shortName}
              </span>
              <span className="text-navy-300 font-mono text-[10px] tracking-[0.12em] uppercase">
                Samudra Baswara
              </span>
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-0.5 lg:flex">
            {primaryNavItems.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative inline-flex min-h-[44px] items-center gap-1.5 px-2.5 text-sm whitespace-nowrap transition-colors xl:px-3 ${
                    isActive ? "text-gold-400 font-semibold" : "text-paper/85 hover:text-paper"
                  }`}
                >
                  {isActive && <NavStar />}
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="bg-gold-500 absolute right-2.5 bottom-1.5 left-2.5 h-0.5 xl:right-3 xl:left-3"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Button href="/aspirasi" variant="primary" className="hidden lg:inline-flex">
              Sampaikan Aspirasi
            </Button>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="menu-mobile"
              aria-label="Buka menu navigasi"
              className="border-line-dark text-paper hover:border-gold-500 hover:text-gold-400 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border transition-colors lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </Container>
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
