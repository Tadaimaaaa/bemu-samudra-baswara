"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { CabinetLogoSlot } from "@/components/logo/CabinetLogoSlot";
import { getMotionTier } from "@/lib/motion";
import { siteConfig } from "@/lib/site";

const SPLASH_SESSION_KEY = "bemu_splash_seen";
const BRAND_LETTERS = ["B", "E", "M", "U"] as const;

function markSplashDone() {
  try {
    window.sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
  } catch {
    // Abaikan jika sessionStorage dibatasi oleh browser
  }
  delete document.documentElement.dataset.splashPending;
}

/**
 * Splash screen pembuka halaman utama (Fase 9).
 * Menampilkan penyusunan 4 bagian logo Kabinet Samudra Baswara di atas latar putih bersih,
 * dilanjutkan transisi FLIP menuju logo navbar dan tirai gelombang naik ke Hero.
 */
export function SplashScreen() {
  const [dismissed, setDismissed] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const flipLogoRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const skipBtnRef = useRef<HTMLButtonElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const prevOverflowRef = useRef<string>("");
  const finishedRef = useRef(false);

  const cleanupAndDismiss = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    markSplashDone();
    document.body.style.overflow = prevOverflowRef.current;
    setDismissed(true);
  }, []);

  const handleSkip = useCallback(() => {
    if (finishedRef.current) return;
    timelineRef.current?.kill();

    const overlay = overlayRef.current;
    if (!overlay || getMotionTier() === "minimal") {
      cleanupAndDismiss();
      return;
    }

    gsap.to(overlay, {
      opacity: 0,
      duration: 0.22,
      ease: "power2.out",
      onComplete: cleanupAndDismiss,
    });
  }, [cleanupAndDismiss]);

  useEffect(() => {
    if (dismissed) return;

    const motionTier = getMotionTier();
    let shouldShow = false;

    if (motionTier !== "minimal" && window.location.pathname === "/") {
      const params = new URLSearchParams(window.location.search);
      const forceReplay = params.get("splash") === "1";
      let alreadySeen = false;
      try {
        alreadySeen = window.sessionStorage.getItem(SPLASH_SESSION_KEY) === "1";
      } catch {
        alreadySeen = false;
      }
      shouldShow = forceReplay || !alreadySeen;
    }

    if (!shouldShow) {
      delete document.documentElement.dataset.splashPending;
      const frame = window.requestAnimationFrame(() => {
        setDismissed(true);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    document.documentElement.dataset.splashPending = "1";
    prevOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    finishedRef.current = false;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    let cancelled = false;
    let ctx: gsap.Context | null = null;

    const fontsReady =
      typeof document.fonts !== "undefined"
        ? Promise.race([
            document.fonts.ready.then(() => undefined),
            new Promise<void>((resolve) => {
              window.setTimeout(resolve, 1200);
            }),
          ])
        : Promise.resolve();

    void fontsReady.then(() => {
      if (cancelled || finishedRef.current) return;

      const overlay = overlayRef.current;
      const flipLogo = flipLogoRef.current;
      if (!overlay || !flipLogo) {
        cleanupAndDismiss();
        return;
      }

      ctx = gsap.context(() => {
        const gelombang = flipLogo.querySelector<SVGElement>('[data-part="gelombang"]');
        const pilar = flipLogo.querySelector<SVGElement>('[data-part="pilar"]');
        const cahaya = flipLogo.querySelector<SVGElement>('[data-part="cahaya"]');
        const lengkungan = flipLogo.querySelector<SVGElement>('[data-part="lengkungan"]');
        const letters = wordmarkRef.current?.querySelectorAll<HTMLElement>("[data-splash-letter]");
        const cabinetText =
          wordmarkRef.current?.querySelector<HTMLElement>("[data-splash-cabinet]");

        if (gelombang) {
          gsap.set(gelombang, { clipPath: "inset(0 100% 0 0)", opacity: 1 });
        }
        if (pilar) {
          gsap.set(pilar, { scaleY: 0, transformOrigin: "bottom center", opacity: 0 });
        }
        if (cahaya) {
          gsap.set(cahaya, {
            scale: 0.35,
            rotation: -20,
            transformOrigin: "center center",
            opacity: 0,
          });
        }
        if (lengkungan) {
          gsap.set(lengkungan, { clipPath: "inset(0 100% 0 0)", opacity: 1 });
        }
        if (ringRef.current) {
          gsap.set(ringRef.current, { scale: 0.72, opacity: 0 });
        }
        if (skipBtnRef.current) {
          gsap.set(skipBtnRef.current, { opacity: 0, y: -6 });
        }
        if (letters && letters.length > 0) {
          gsap.set(letters, { opacity: 0, y: 14 });
        }
        if (cabinetText) {
          gsap.set(cabinetText, { opacity: 0, y: 10 });
        }
        if (lineRef.current) {
          gsap.set(lineRef.current, { scaleX: 0, transformOrigin: "center center" });
        }

        const tl = gsap.timeline({
          defaults: { ease: "power4.out" },
          onComplete: cleanupAndDismiss,
        });
        timelineRef.current = tl;

        // 1. Gelombang dasar menyapu dari kiri
        if (gelombang) {
          tl.to(gelombang, { clipPath: "inset(0 0% 0 0)", duration: 0.48 }, 0);
        }

        // 2. Tombol Lewati muncul mulai 400ms
        if (skipBtnRef.current) {
          tl.to(skipBtnRef.current, { opacity: 1, y: 0, duration: 0.25 }, 0.4);
        }

        // 3. Pilar tegak tumbuh ke atas
        if (pilar) {
          tl.to(pilar, { scaleY: 1, opacity: 1, duration: 0.42 }, 0.34);
        }

        // 4. Cahaya keemasan bersinar + cincin menyebar
        if (cahaya) {
          tl.to(
            cahaya,
            { scale: 1, rotation: 0, opacity: 1, duration: 0.45, ease: "back.out(1.6)" },
            0.62
          );
          tl.to(
            cahaya,
            {
              scale: 1.08,
              opacity: 0.88,
              duration: 0.14,
              yoyo: true,
              repeat: 1,
              ease: "sine.inOut",
            },
            0.95
          );
        }
        if (ringRef.current) {
          tl.to(ringRef.current, { scale: 1.32, opacity: 0.65, duration: 0.42 }, 0.66);
          tl.to(ringRef.current, { scale: 1.62, opacity: 0, duration: 0.32 }, 0.98);
        }

        // 5. Lengkungan keemasan merangkum dari kiri ke kanan
        if (lengkungan) {
          tl.to(lengkungan, { clipPath: "inset(0 0% 0 0)", duration: 0.5 }, 0.96);
        }

        // 6. Teks BEMU, Kabinet Samudra Baswara, dan garis aksen emas
        if (letters && letters.length > 0) {
          tl.to(letters, { opacity: 1, y: 0, duration: 0.36, stagger: 0.055 }, 1.26);
        }
        if (cabinetText) {
          tl.to(cabinetText, { opacity: 1, y: 0, duration: 0.36 }, 1.46);
        }
        if (lineRef.current) {
          tl.to(lineRef.current, { scaleX: 1, duration: 0.38 }, 1.6);
        }

        // 7. Teks dan garis meredup sebelum transisi FLIP
        if (wordmarkRef.current) {
          tl.to(
            wordmarkRef.current,
            { opacity: 0, y: -10, duration: 0.24, ease: "power2.in" },
            2.12
          );
        }
        if (lineRef.current) {
          tl.to(
            lineRef.current,
            { opacity: 0, scaleX: 0.4, duration: 0.22, ease: "power2.in" },
            2.12
          );
        }
        if (skipBtnRef.current) {
          tl.to(skipBtnRef.current, { opacity: 0, duration: 0.2 }, 2.15);
        }

        // 8. FLIP logo menuju posisi logo navbar [data-navbar-logo="true"]
        const navbarTarget = document.querySelector<HTMLElement>('[data-navbar-logo="true"]');
        let flipVars: gsap.TweenVars = {
          scale: 0.32,
          y: -160,
          opacity: 0,
          duration: 0.5,
          ease: "power3.inOut",
        };

        if (navbarTarget) {
          const targetRect = navbarTarget.getBoundingClientRect();
          const sourceRect = flipLogo.getBoundingClientRect();
          if (targetRect.width > 0 && sourceRect.width > 0) {
            const dx =
              targetRect.left + targetRect.width / 2 - (sourceRect.left + sourceRect.width / 2);
            const dy =
              targetRect.top + targetRect.height / 2 - (sourceRect.top + sourceRect.height / 2);
            const targetScale = targetRect.width / sourceRect.width;

            flipVars = {
              x: dx,
              y: dy,
              scale: targetScale,
              duration: 0.52,
              ease: "power3.inOut",
            };
          }
        }

        tl.to(flipLogo, flipVars, 2.2);

        // Serahkan ke logo navbar yang berada tepat di bawahnya sebelum tirai naik
        if (navbarTarget && navbarTarget.getBoundingClientRect().width > 0) {
          tl.to(flipLogo, { opacity: 0, duration: 0.12, ease: "power1.out" }, 2.7);
        }

        // 9. Tirai putih bertepi gelombang tersibak ke atas membuka Hero
        tl.to(
          overlay,
          {
            yPercent: -108,
            duration: 0.54,
            ease: "power3.inOut",
          },
          2.68
        );
      }, overlayRef);
    });

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKeyDown);
      timelineRef.current?.kill();
      timelineRef.current = null;
      ctx?.revert();
      document.body.style.overflow = prevOverflowRef.current;
    };
  }, [cleanupAndDismiss, dismissed, handleSkip]);

  if (dismissed) return null;

  return (
    <div
      ref={overlayRef}
      data-splash-overlay="true"
      role="dialog"
      aria-modal="true"
      aria-label={`Animasi pembuka ${siteConfig.shortName} ${siteConfig.cabinetName}`}
      className="bg-paper text-ink fixed inset-0 z-50 flex flex-col items-center justify-center px-6 select-none"
    >
      {/* Tombol Lewati — muncul di 400ms, mudah dijangkau dengan keyboard atau sentuhan */}
      <button
        ref={skipBtnRef}
        type="button"
        onClick={handleSkip}
        className="border-line bg-paper text-navy-900 hover:border-navy-800 hover:bg-paper-2 focus-visible:outline-gold-500 fixed top-5 right-5 z-10 inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border px-4 py-2 text-xs font-semibold tracking-wider uppercase shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:top-7 sm:right-8"
      >
        Lewati
      </button>

      {/* Panggung Logo + Tipografi Kabinet */}
      <div className="flex flex-col items-center text-center">
        <div ref={flipLogoRef} className="relative flex items-center justify-center">
          <div
            ref={ringRef}
            aria-hidden="true"
            className="border-gold-500/45 pointer-events-none absolute -inset-5 rounded-full border opacity-0"
          />
          <CabinetLogoSlot variant="full-color" className="h-28 w-28 sm:h-36 sm:w-36" />
        </div>

        <div ref={wordmarkRef} className="mt-7 flex flex-col items-center">
          <div
            aria-label={siteConfig.shortName}
            className="font-display text-navy-950 flex items-center gap-1 text-3xl font-bold tracking-[0.14em] sm:text-4xl"
          >
            {BRAND_LETTERS.map((letter) => (
              <span key={letter} data-splash-letter="true" className="inline-block">
                {letter}
              </span>
            ))}
          </div>
          <p
            data-splash-cabinet="true"
            className="text-ink-muted mt-2 text-xs font-semibold tracking-[0.22em] uppercase sm:text-sm"
          >
            {siteConfig.cabinetName}
          </p>
        </div>

        <div ref={lineRef} aria-hidden="true" className="bg-gold-500 mt-4 h-0.5 w-24" />
      </div>

      {/* Tepi gelombang bawah tirai putih untuk sapuan transisi ke Hero */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 -bottom-12 h-12 w-full overflow-visible"
      >
        <path d="M0,0 H1440 V28 Q1080,80 720,44 T0,34 Z" fill="var(--paper)" />
        <path
          d="M0,34 Q360,8 720,44 T1440,28"
          fill="none"
          stroke="var(--gold-500)"
          strokeOpacity="0.65"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}
