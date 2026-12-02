"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getMotionTier, hasFinePointer } from "@/lib/motion";
import { siteConfig } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { CabinetLogoSlot } from "@/components/logo/CabinetLogoSlot";

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_ITEMS = [
  "Gelombang Samudra · Kekuatan & Persatuan",
  "Pilar Tegak · Keteguhan & Teknologi",
  "Cahaya Keemasan · Harapan & Dampak",
  "Lengkungan Keemasan · Kesatuan Cita-Cita",
] as const;

export function HomeHero() {
  const heroRef = useRef<HTMLElement>(null);
  const arcRef = useRef<SVGSVGElement>(null);
  const waveRef = useRef<SVGSVGElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tier = getMotionTier();
    if (tier === "minimal" || !heroRef.current) return;

    const root = heroRef.current;
    let isCancelled = false;
    let starTween: gsap.core.Tween | null = null;
    let pillarTween: gsap.core.Tween | null = null;
    let observer: IntersectionObserver | null = null;
    let removePointer: (() => void) | null = null;
    let removeVisibility: (() => void) | null = null;

    const ctx = gsap.context(() => {}, root);

    const startChoreography = () => {
      if (isCancelled) return;

      ctx.add(() => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

        if (tier === "light") {
          tl.from(".hero-fade", {
            opacity: 0,
            y: 12,
            duration: 0.55,
            stagger: 0.06,
            clearProps: "transform,opacity",
          });
          return;
        }

        // 1. Teks & highlight sapuan emas masuk kinetik
        tl.from(".hero-eyebrow", {
          opacity: 0,
          y: 14,
          duration: 0.6,
          clearProps: "transform,opacity",
        })
          .from(
            ".hero-word-line",
            {
              yPercent: 110,
              rotate: 1.5,
              opacity: 0,
              duration: 0.9,
              stagger: 0.1,
              clearProps: "transform,opacity",
            },
            "-=0.4"
          )
          .from(
            ".hero-gold-sweep",
            {
              scaleX: 0,
              transformOrigin: "left center",
              duration: 0.85,
              ease: "expo.out",
              clearProps: "transform",
            },
            "-=0.55"
          )
          .from(
            ".hero-bottom",
            {
              opacity: 0,
              y: 20,
              duration: 0.75,
              stagger: 0.08,
              clearProps: "transform,opacity",
            },
            "-=0.55"
          );

        // 2. Animasi berlapis emblem logo dari bawah ke atas (gelombang -> pilar -> cahaya -> lengkungan)
        if (logoWrapRef.current) {
          const gelombang = logoWrapRef.current.querySelector('[data-part="gelombang"]');
          const pilar = logoWrapRef.current.querySelector('[data-part="pilar"]');
          const cahaya = logoWrapRef.current.querySelector('[data-part="cahaya"]');
          const lengkungan = logoWrapRef.current.querySelector('[data-part="lengkungan"]');

          if (gelombang && pilar && cahaya && lengkungan) {
            tl.from(
              gelombang,
              { y: 18, opacity: 0, duration: 0.65, clearProps: "transform,opacity" },
              0.18
            )
              .from(
                pilar,
                {
                  scaleY: 0,
                  transformOrigin: "bottom center",
                  opacity: 0,
                  duration: 0.65,
                  clearProps: "transform,opacity",
                },
                0.34
              )
              .from(
                cahaya,
                {
                  scale: 0.2,
                  rotate: -45,
                  transformOrigin: "center center",
                  opacity: 0,
                  duration: 0.6,
                  ease: "back.out(1.6)",
                  clearProps: "transform,opacity",
                },
                0.52
              )
              .from(
                lengkungan,
                {
                  y: -12,
                  opacity: 0,
                  duration: 0.65,
                  clearProps: "transform,opacity",
                },
                0.62
              );

            // Kilau pelan pada bintang Cahaya Keemasan
            starTween = gsap.to(cahaya, {
              scale: 1.08,
              transformOrigin: "center center",
              duration: 2.2,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
              delay: 1.3,
            });
          }
        }

        // 3. Scroll-driven kinetic split pada kata Samudra & Baswara
        gsap.to(".hero-scroll-left", {
          xPercent: -4,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });

        gsap.to(".hero-scroll-right", {
          xPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });

        // 4. Parallax scroll & pointer pada busur emas dan kurva ombak latar
        if (arcRef.current) {
          gsap.to(arcRef.current, {
            yPercent: 18,
            rotate: 6,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 0.8,
            },
          });
        }

        if (waveRef.current) {
          gsap.to(waveRef.current, {
            xPercent: -6,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 0.8,
            },
          });
        }

        if (hasFinePointer() && arcRef.current) {
          const arcX = gsap.quickTo(arcRef.current, "x", { duration: 0.6, ease: "power2.out" });
          const arcY = gsap.quickTo(arcRef.current, "y", { duration: 0.6, ease: "power2.out" });

          const onMove = (e: MouseEvent) => {
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            arcX(nx * 28);
            arcY(ny * 22);
          };

          window.addEventListener("mousemove", onMove, { passive: true });
          removePointer = () => window.removeEventListener("mousemove", onMove);
        }

        // 5. Indikator scroll dua garis pilar
        pillarTween = gsap.to(".hero-scroll-pillar", {
          scaleY: 0.45,
          transformOrigin: "top center",
          duration: 1.3,
          repeat: -1,
          yoyo: true,
          stagger: 0.16,
          ease: "sine.inOut",
        });

        const syncPlayback = (inView: boolean) => {
          const shouldPlay = inView && !document.hidden;
          if (starTween) {
            if (shouldPlay) starTween.play();
            else starTween.pause();
          }
          if (pillarTween) {
            if (shouldPlay) pillarTween.play();
            else pillarTween.pause();
          }
        };

        let isInView = true;
        observer = new IntersectionObserver(
          (entries) => {
            isInView = entries[0]?.isIntersecting ?? true;
            syncPlayback(isInView);
          },
          { threshold: 0.05 }
        );
        observer.observe(root);

        const onVisibility = () => syncPlayback(isInView);
        document.addEventListener("visibilitychange", onVisibility);
        removeVisibility = () => document.removeEventListener("visibilitychange", onVisibility);
      });
    };

    const fontsReady =
      typeof document !== "undefined" && "fonts" in document
        ? document.fonts.ready
        : Promise.resolve();

    void Promise.race([
      fontsReady,
      new Promise<void>((resolve) => window.setTimeout(resolve, 450)),
    ]).then(startChoreography);

    return () => {
      isCancelled = true;
      removePointer?.();
      removeVisibility?.();
      observer?.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={heroRef}
      data-surface="light"
      className="bg-paper text-ink relative flex min-h-[92svh] flex-col justify-between overflow-hidden pt-24 md:pt-28"
    >
      {/* Lapisan grafis latar lembut di atas putih bersih (2 motif: busur + ombak tipis) */}
      <svg
        ref={arcRef}
        aria-hidden="true"
        viewBox="0 0 640 640"
        className="text-gold-500/30 pointer-events-none absolute -top-24 -right-24 h-[360px] w-[360px] md:-top-28 md:-right-16 md:h-[580px] md:w-[580px]"
        fill="none"
      >
        <path
          d="M128 528 A245 245 0 1 1 545 220"
          stroke="currentColor"
          strokeWidth="22"
          strokeLinecap="butt"
        />
      </svg>

      <svg
        ref={waveRef}
        aria-hidden="true"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="text-navy-100/75 pointer-events-none absolute right-0 bottom-12 left-0 h-28 w-[112%] -ml-[6%] md:h-40"
        fill="none"
      >
        <path
          d="M0,96 C260,156 540,24 820,84 C1090,140 1280,46 1440,76"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <path
          d="M0,126 C290,170 570,56 850,112 C1110,162 1290,74 1440,104"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>

      <Container className="relative flex flex-1 flex-col justify-center py-8 md:py-12">
        {/* Baris atas: identitas organisasi + emblem hidup tanpa kotak border */}
        <div className="flex flex-col-reverse items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="hero-eyebrow hero-fade flex items-center gap-3">
            <span className="bg-navy-950 inline-block h-2 w-2" aria-hidden="true" />
            <p className="text-navy-800 font-mono text-xs font-semibold tracking-[0.12em] uppercase">
              {siteConfig.organizationName} · {siteConfig.period}
            </p>
          </div>

          <div ref={logoWrapRef} className="hero-fade relative flex items-center gap-4">
            <CabinetLogoSlot
              variant="full-color"
              className="h-24 w-24 sm:h-32 sm:w-32 lg:h-36 lg:w-36"
            />
          </div>
        </div>

        {/* Tipografi utama monumental di atas putih */}
        <div className="mt-4 md:mt-2">
          <p className="hero-eyebrow hero-fade text-ink-muted font-mono text-xs tracking-[0.14em] uppercase">
            {siteConfig.cabinetName} · {siteConfig.campus}
          </p>
          <h1 className="font-display text-navy-950 mt-2 text-[clamp(2.75rem,7vw,6.25rem)] leading-[0.98] font-medium tracking-[-0.025em]">
            <span className="hero-scroll-left block overflow-hidden pb-1">
              <span className="hero-word-line hero-fade block">Badan</span>
            </span>
            <span className="block overflow-hidden py-1 md:pl-[5%]">
              <span className="hero-word-line hero-fade block">Eksekutif</span>
            </span>
            <span className="hero-scroll-right block overflow-hidden pt-1 pb-3 md:pl-[10%]">
              <span className="hero-word-line hero-fade relative inline-block px-1.5 font-normal italic">
                <span
                  aria-hidden="true"
                  className="hero-gold-sweep bg-gold-500/85 absolute right-0 bottom-1 left-0 -z-10 h-[34%]"
                />
                <span>Mahasiswa</span>
              </span>
            </span>
          </h1>
        </div>

        {/* Baris bawah: tagline + CTA + indikator gulir */}
        <div className="mt-10 grid grid-cols-1 items-end gap-8 md:mt-12 md:grid-cols-12">
          <div className="hero-bottom hero-fade md:col-span-7">
            <p className="text-body measure text-ink text-lg font-medium sm:text-xl">
              &ldquo;{siteConfig.tagline}&rdquo;
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <MagneticButton>
                <Button href="/program" variant="primary">
                  Lihat Program Kerja
                </Button>
              </MagneticButton>
              <Button href="/aspirasi" variant="secondary">
                Sampaikan Aspirasi
              </Button>
            </div>
          </div>

          <div className="hero-bottom hero-fade flex items-center gap-3 md:col-span-5 md:justify-end">
            <span aria-hidden="true" className="flex items-start gap-1.5">
              <span className="hero-scroll-pillar bg-navy-950 block h-7 w-[2px]" />
              <span className="hero-scroll-pillar bg-gold-600 block h-7 w-[2px]" />
            </span>
            <span className="text-ink-muted font-mono text-[11px] tracking-[0.14em] uppercase">
              Gulir ke bawah
            </span>
          </div>
        </div>
      </Container>

      {/* Pita teks kinetik */}
      <div
        data-surface="dark"
        aria-label="Nilai Kabinet Samudra Baswara"
        className="marquee-wrap bg-navy-950 text-paper border-line-dark relative w-full overflow-hidden border-y py-3"
      >
        <div className="marquee-track items-center gap-8 font-mono text-xs tracking-[0.14em] uppercase">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex shrink-0 items-center gap-8">
              <span>{item}</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 12 12"
                className="text-gold-500 h-2.5 w-2.5 shrink-0"
                fill="currentColor"
              >
                <path d="M6 0L7.4 4.6L12 6L7.4 7.4L6 12L4.6 7.4L0 6L4.6 4.6Z" />
              </svg>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
