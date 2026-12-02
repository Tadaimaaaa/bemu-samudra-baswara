"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { X, ArrowUpRight } from "lucide-react";
import { primaryNavItems } from "@/lib/navigation";
import { siteConfig } from "@/lib/site";
import { Button } from "@/components/ui/Button";

interface MobileMenuProps {
  isOpen: boolean;
  pathname: string;
  onClose: () => void;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selectors = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])',
  ].join(",");

  return Array.from(container.querySelectorAll<HTMLElement>(selectors)).filter(
    (el) => !el.hasAttribute("disabled") && el.offsetParent !== null
  );
}

export function MobileMenu({ isOpen, pathname, onClose, returnFocusRef }: MobileMenuProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const timer = window.setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 20);

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
          return;
        }

        if (event.key === "Tab" && dialogRef.current) {
          const focusables = getFocusableElements(dialogRef.current);
          if (focusables.length === 0) return;

          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (!first || !last) return;

          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
        window.clearTimeout(timer);
        window.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = previousOverflow;
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef.current?.focus();
    }

    return undefined;
  }, [isOpen, onClose, returnFocusRef]);

  return (
    <div
      id="menu-mobile"
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Navigasi utama"
      aria-hidden={!isOpen}
      data-surface="light"
      className={`bg-paper text-ink fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto transition-[transform,opacity,visibility] duration-300 ease-[var(--ease-in-out-quart)] lg:hidden ${
        isOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-4 opacity-0"
      }`}
    >
      {/* Garis aksen ombak tipis di puncak */}
      <svg
        aria-hidden="true"
        viewBox="0 0 390 20"
        preserveAspectRatio="none"
        className="text-navy-800/15 pointer-events-none absolute top-0 right-0 left-0 h-5 w-full"
      >
        <path fill="currentColor" d="M0,0 L390,0 L390,8 C310,20 210,2 120,14 C65,20 25,14 0,10 Z" />
      </svg>

      <div className="relative flex min-h-full flex-col justify-between px-4 pt-4 pb-8 sm:px-6">
        <div className="border-line flex items-center justify-between border-b pb-4">
          <div>
            <p className="font-display text-navy-950 text-sm font-bold tracking-tight sm:text-base">
              {siteConfig.shortName} {siteConfig.campus}
            </p>
            <p className="text-navy-700 text-[11px] font-medium tracking-[0.04em]">
              {siteConfig.cabinetName}
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup menu navigasi"
            tabIndex={isOpen ? 0 : -1}
            className="border-line text-navy-950 hover:border-navy-800 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border transition-colors"
          >
            <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Menu seluler" className="my-6">
          <ul className="divide-line divide-y">
            {primaryNavItems.map((item, idx) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    tabIndex={isOpen ? 0 : -1}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex min-h-[48px] items-center justify-between py-2.5 transition-colors ${
                      isActive ? "text-navy-950 font-bold" : "text-ink-muted hover:text-navy-950"
                    }`}
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="text-navy-700 font-mono text-xs">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="font-display text-xl font-semibold tracking-tight">
                        {item.label}
                      </span>
                    </span>
                    {isActive && (
                      <span className="bg-gold-500 text-navy-950 px-2 py-0.5 font-mono text-[10px] font-bold tracking-widest uppercase">
                        Aktif
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-line space-y-4 border-t pt-5">
          <div onClick={onClose}>
            <Button href="/aspirasi" variant="primary" className="w-full justify-center">
              Sampaikan Aspirasi
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-ink-muted font-mono">
              {siteConfig.organizationName} · {siteConfig.period}
            </span>
            {siteConfig.socials[0] && (
              <a
                href={siteConfig.socials[0].url}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isOpen ? 0 : -1}
                className="text-navy-800 hover:text-navy-950 inline-flex min-h-[44px] items-center gap-1 font-mono font-semibold"
              >
                {siteConfig.socials[0].handle}
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
