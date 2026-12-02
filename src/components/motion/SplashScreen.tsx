"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { CabinetLogoSlot } from "@/components/logo/CabinetLogoSlot";
import { getMotionTier } from "@/lib/motion";
import { siteConfig } from "@/lib/site";

const SPLASH_SESSION_KEY = "bemu_splash_seen";
const BRAND_LETTERS = ["B", "E", "M", "U"] as const;

type SplashMode = "intro" | "transition";

interface TimingProfile {
  readonly gelombangDur: number;
  readonly skipAt: number;
  readonly skipDur: number;
  readonly pilarAt: number;
  readonly pilarDur: number;
  readonly cahayaAt: number;
  readonly cahayaDur: number;
  readonly flickerAt: number;
  readonly flickerDur: number;
  readonly ringAt: number;
  readonly ringInDur: number;
  readonly ringOutAt: number;
  readonly ringOutDur: number;
  readonly lengkunganAt: number;
  readonly lengkunganDur: number;
  readonly lettersAt: number;
  readonly lettersDur: number;
  readonly lettersStagger: number;
  readonly cabinetAt: number;
  readonly cabinetDur: number;
  readonly lineAt: number;
  readonly lineDur: number;
  readonly fadeOutAt: number;
  readonly fadeOutDur: number;
  readonly flipAt: number;
  readonly flipDur: number;
  readonly handoffAt: number;
  readonly handoffDur: number;
  readonly curtainAt: number;
  readonly curtainDur: number;
}

const INTRO_TIMING: TimingProfile = {
  gelombangDur: 0.48,
  skipAt: 0.4,
  skipDur: 0.25,
  pilarAt: 0.34,
  pilarDur: 0.42,
  cahayaAt: 0.62,
  cahayaDur: 0.45,
  flickerAt: 0.95,
  flickerDur: 0.14,
  ringAt: 0.66,
  ringInDur: 0.42,
  ringOutAt: 0.98,
  ringOutDur: 0.32,
  lengkunganAt: 0.96,
  lengkunganDur: 0.5,
  lettersAt: 1.26,
  lettersDur: 0.36,
  lettersStagger: 0.055,
  cabinetAt: 1.46,
  cabinetDur: 0.36,
  lineAt: 1.6,
  lineDur: 0.38,
  fadeOutAt: 2.12,
  fadeOutDur: 0.24,
  flipAt: 2.2,
  flipDur: 0.52,
  handoffAt: 2.7,
  handoffDur: 0.12,
  curtainAt: 2.68,
  curtainDur: 0.54,
};

const TRANSITION_TIMING: TimingProfile = {
  gelombangDur: 0.22,
  skipAt: 0.4,
  skipDur: 0.16,
  pilarAt: 0.14,
  pilarDur: 0.2,
  cahayaAt: 0.26,
  cahayaDur: 0.22,
  flickerAt: 0.42,
  flickerDur: 0.08,
  ringAt: 0.28,
  ringInDur: 0.22,
  ringOutAt: 0.44,
  ringOutDur: 0.18,
  lengkunganAt: 0.36,
  lengkunganDur: 0.22,
  lettersAt: 0.46,
  lettersDur: 0.18,
  lettersStagger: 0.025,
  cabinetAt: 0.54,
  cabinetDur: 0.18,
  lineAt: 0.58,
  lineDur: 0.18,
  fadeOutAt: 0.8,
  fadeOutDur: 0.14,
  flipAt: 0.84,
  flipDur: 0.28,
  handoffAt: 1.04,
  handoffDur: 0.08,
  curtainAt: 1.0,
  curtainDur: 0.34,
};

function markSplashSeen() {
  try {
    window.sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
  } catch {
    // Abaikan jika sessionStorage dibatasi oleh browser
  }
}

/**
 * Splash screen pembuka situs (mode penuh ~3,2 dtk) serta transisi perpindahan
 * setiap halaman publik (mode cepat ~1,3 dtk), tersembunyi di luar /admin.
 */
export function SplashScreen() {
  const pathname = usePathname();

  const overlayRef = useRef<HTMLDivElement>(null);
  const flipLogoRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const skipBtnRef = useRef<HTMLButtonElement>(null);

  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const ctxRef = useRef<gsap.Context | null>(null);
  const prevOverflowRef = useRef<string>("");
  const prevPathnameRef = useRef<string | null>(null);
  const hasCompletedInitialRef = useRef(false);
  const finishedRef = useRef(true);

  const restoreScrollAndHide = useCallback(() => {
    delete document.documentElement.dataset.splashPending;
    document.body.style.overflow = prevOverflowRef.current;
  }, []);

  const cleanupAndHide = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    markSplashSeen();
    hasCompletedInitialRef.current = true;
    restoreScrollAndHide();
  }, [restoreScrollAndHide]);

  const handleSkip = useCallback(() => {
    if (finishedRef.current) return;
    timelineRef.current?.kill();
    timelineRef.current = null;

    const overlay = overlayRef.current;
    if (!overlay || getMotionTier() === "minimal") {
      cleanupAndHide();
      return;
    }

    gsap.to(overlay, {
      opacity: 0,
      duration: 0.2,
      ease: "power2.out",
      onComplete: cleanupAndHide,
    });
  }, [cleanupAndHide]);

  useEffect(() => {
    const isRouteChange = prevPathnameRef.current !== null && prevPathnameRef.current !== pathname;
    prevPathnameRef.current = pathname;

    if (!isRouteChange && hasCompletedInitialRef.current) {
      return;
    }

    const motionTier = getMotionTier();
    if (motionTier === "minimal" || pathname.startsWith("/admin")) {
      hasCompletedInitialRef.current = true;
      delete document.documentElement.dataset.splashPending;
      return;
    }

    let mode: SplashMode | null = null;
    if (isRouteChange) {
      mode = "transition";
    } else {
      const params = new URLSearchParams(window.location.search);
      const forceReplay = params.get("splash") === "1";
      let alreadySeen = false;
      try {
        alreadySeen = window.sessionStorage.getItem(SPLASH_SESSION_KEY) === "1";
      } catch {
        alreadySeen = false;
      }
      if (forceReplay || !alreadySeen) {
        mode = "intro";
      }
    }

    if (!mode) {
      hasCompletedInitialRef.current = true;
      delete document.documentElement.dataset.splashPending;
      return;
    }

    // Pulihkan state GSAP sebelumnya sebelum memulai siklus baru
    timelineRef.current?.kill();
    timelineRef.current = null;
    ctxRef.current?.revert();
    ctxRef.current = null;

    document.documentElement.dataset.splashPending = "1";
    if (document.body.style.overflow !== "hidden") {
      prevOverflowRef.current = document.body.style.overflow;
    }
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
    const timing = mode === "intro" ? INTRO_TIMING : TRANSITION_TIMING;

    const readyPromise =
      mode === "intro" && typeof document.fonts !== "undefined"
        ? Promise.race([
            document.fonts.ready.then(() => undefined),
            new Promise<void>((resolve) => {
              window.setTimeout(resolve, 1200);
            }),
          ])
        : Promise.resolve();

    void readyPromise.then(() => {
      if (cancelled || finishedRef.current) return;

      const overlay = overlayRef.current;
      const flipLogo = flipLogoRef.current;
      if (!overlay || !flipLogo) {
        cleanupAndHide();
        return;
      }

      ctxRef.current = gsap.context(() => {
        const gelombang = flipLogo.querySelector<SVGElement>('[data-part="gelombang"]');
        const pilar = flipLogo.querySelector<SVGElement>('[data-part="pilar"]');
        const cahaya = flipLogo.querySelector<SVGElement>('[data-part="cahaya"]');
        const lengkungan = flipLogo.querySelector<SVGElement>('[data-part="lengkungan"]');
        const letters = wordmarkRef.current?.querySelectorAll<HTMLElement>("[data-splash-letter]");
        const cabinetText =
          wordmarkRef.current?.querySelector<HTMLElement>("[data-splash-cabinet]");

        // Reset kondisi awal agar selalu bersih pada kunjungan pertama maupun perpindahan halaman
        gsap.set(overlay, { yPercent: 0, opacity: 1 });
        gsap.set(flipLogo, { x: 0, y: 0, scale: 1, opacity: 1 });
        if (wordmarkRef.current) {
          gsap.set(wordmarkRef.current, { opacity: 1, y: 0 });
        }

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
          gsap.set(lineRef.current, { scaleX: 0, opacity: 1, transformOrigin: "center center" });
        }

        const tl = gsap.timeline({
          defaults: { ease: "power4.out" },
          onComplete: cleanupAndHide,
        });
        timelineRef.current = tl;

        // 1. Gelombang dasar menyapu dari kiri
        if (gelombang) {
          tl.to(gelombang, { clipPath: "inset(0 0% 0 0)", duration: timing.gelombangDur }, 0);
        }

        // 2. Tombol Lewati muncul
        if (skipBtnRef.current) {
          tl.to(skipBtnRef.current, { opacity: 1, y: 0, duration: timing.skipDur }, timing.skipAt);
        }

        // 3. Pilar tegak tumbuh ke atas
        if (pilar) {
          tl.to(pilar, { scaleY: 1, opacity: 1, duration: timing.pilarDur }, timing.pilarAt);
        }

        // 4. Cahaya keemasan bersinar + cincin menyebar
        if (cahaya) {
          tl.to(
            cahaya,
            {
              scale: 1,
              rotation: 0,
              opacity: 1,
              duration: timing.cahayaDur,
              ease: "back.out(1.6)",
            },
            timing.cahayaAt
          );
          tl.to(
            cahaya,
            {
              scale: 1.08,
              opacity: 0.88,
              duration: timing.flickerDur,
              yoyo: true,
              repeat: 1,
              ease: "sine.inOut",
            },
            timing.flickerAt
          );
        }
        if (ringRef.current) {
          tl.to(
            ringRef.current,
            { scale: 1.32, opacity: 0.65, duration: timing.ringInDur },
            timing.ringAt
          );
          tl.to(
            ringRef.current,
            { scale: 1.62, opacity: 0, duration: timing.ringOutDur },
            timing.ringOutAt
          );
        }

        // 5. Lengkungan keemasan merangkum dari kiri ke kanan
        if (lengkungan) {
          tl.to(
            lengkungan,
            { clipPath: "inset(0 0% 0 0)", duration: timing.lengkunganDur },
            timing.lengkunganAt
          );
        }

        // 6. Teks BEMU, Kabinet Samudra Baswara, dan garis aksen emas
        if (letters && letters.length > 0) {
          tl.to(
            letters,
            { opacity: 1, y: 0, duration: timing.lettersDur, stagger: timing.lettersStagger },
            timing.lettersAt
          );
        }
        if (cabinetText) {
          tl.to(cabinetText, { opacity: 1, y: 0, duration: timing.cabinetDur }, timing.cabinetAt);
        }
        if (lineRef.current) {
          tl.to(lineRef.current, { scaleX: 1, duration: timing.lineDur }, timing.lineAt);
        }

        // 7. Teks dan garis meredup sebelum transisi FLIP
        if (wordmarkRef.current) {
          tl.to(
            wordmarkRef.current,
            { opacity: 0, y: -10, duration: timing.fadeOutDur, ease: "power2.in" },
            timing.fadeOutAt
          );
        }
        if (lineRef.current) {
          tl.to(
            lineRef.current,
            { opacity: 0, scaleX: 0.4, duration: timing.fadeOutDur, ease: "power2.in" },
            timing.fadeOutAt
          );
        }
        if (skipBtnRef.current) {
          tl.to(skipBtnRef.current, { opacity: 0, duration: timing.fadeOutDur }, timing.fadeOutAt);
        }

        // 8. FLIP logo menuju posisi logo navbar [data-navbar-logo="true"]
        const navbarTarget = document.querySelector<HTMLElement>('[data-navbar-logo="true"]');
        let flipVars: gsap.TweenVars = {
          scale: 0.32,
          y: -160,
          opacity: 0,
          duration: timing.flipDur,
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
              duration: timing.flipDur,
              ease: "power3.inOut",
            };
          }
        }

        tl.to(flipLogo, flipVars, timing.flipAt);

        if (navbarTarget && navbarTarget.getBoundingClientRect().width > 0) {
          tl.to(
            flipLogo,
            { opacity: 0, duration: timing.handoffDur, ease: "power1.out" },
            timing.handoffAt
          );
        }

        // 9. Tirai putih bertepi gelombang tersibak ke atas membuka halaman tujuan
        tl.to(
          overlay,
          {
            yPercent: -108,
            duration: timing.curtainDur,
            ease: "power3.inOut",
          },
          timing.curtainAt
        );
      }, overlayRef);
    });

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKeyDown);
      timelineRef.current?.kill();
      timelineRef.current = null;
      ctxRef.current?.revert();
      ctxRef.current = null;
      restoreScrollAndHide();
    };
  }, [cleanupAndHide, handleSkip, pathname, restoreScrollAndHide]);

  return (
    <div
      ref={overlayRef}
      data-splash-overlay="true"
      role="dialog"
      aria-modal="true"
      aria-label={`Animasi pembuka ${siteConfig.shortName} ${siteConfig.cabinetName}`}
      className="bg-paper text-ink fixed inset-0 z-50 flex flex-col items-center justify-center px-6 select-none"
    >
      {/* Tombol Lewati — muncul cepat dan mudah dijangkau dengan keyboard atau sentuhan */}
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

      {/* Tepi gelombang bawah tirai putih untuk sapuan transisi ke halaman */}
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
