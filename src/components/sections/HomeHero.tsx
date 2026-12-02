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

export function HomeHero() {
  const heroRef = useRef<HTMLElement>(null);
  const arcRef = useRef<SVGSVGElement>(null);
  const starRef = useRef<SVGSVGElement>(null);
  const emblemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tier = getMotionTier();
    if (tier === "minimal" || !heroRef.current) return;

    const root = heroRef.current;
    let isCancelled = false;
    let sparkleTween: gsap.core.Tween | null = null;
    let scrollPillarTween: gsap.core.Tween | null = null;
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

        // Koreografi masuk penuh (03-MOTION-SPEC.md)
        tl.from(".hero-eyebrow", {
          opacity: 0,
          y: 16,
          duration: 0.65,
          clearProps: "transform,opacity",
        })
          .from(
            ".hero-rule",
            {
              scaleX: 0,
              transformOrigin: "left center",
              duration: 0.75,
              clearProps: "transform",
            },
            "-=0.45"
          )
          .from(
            ".hero-title-line",
            {
              yPercent: 105,
              opacity: 0,
              duration: 0.9,
              stagger: 0.09,
              clearProps: "transform,opacity",
            },
            "-=0.55"
          )
          .from(
            ".hero-sub",
            {
              opacity: 0,
              y: 20,
              duration: 0.75,
              stagger: 0.08,
              clearProps: "transform,opacity",
            },
            "-=0.55"
          );

        if (emblemRef.current) {
          tl.from(
            emblemRef.current,
            {
              opacity: 0,
              y: 28,
              scale: 0.94,
              duration: 0.95,
              clearProps: "transform,opacity",
            },
            "-=0.75"
          );
        }

        // Motif 1: Busur emas besar — parallax scroll halus
        if (arcRef.current) {
          gsap.to(arcRef.current, {
            yPercent: 14,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 0.8,
            },
          });

          // Parallax pointer halus (±12 px, desktop pointer: fine saja)
          if (hasFinePointer()) {
            const arcX = gsap.quickTo(arcRef.current, "x", {
              duration: 0.65,
              ease: "power2.out",
            });
            const arcY = gsap.quickTo(arcRef.current, "y", {
              duration: 0.65,
              ease: "power2.out",
            });

            const onMove = (e: MouseEvent) => {
              const nx = e.clientX / window.innerWidth - 0.5;
              const ny = e.clientY / window.innerHeight - 0.5;
              arcX(nx * 24);
              arcY(ny * 20);
            };

            window.addEventListener("mousemove", onMove, { passive: true });
            removePointer = () => window.removeEventListener("mousemove", onMove);
          }
        }

        // Motif 2: Satu bintang empat sudut emas berkilau pelan (pause saat tab/viewport tidak aktif)
        if (starRef.current) {
          sparkleTween = gsap.to(starRef.current, {
            scale: 1.14,
            opacity: 0.95,
            duration: 2.2,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        }

        // Indikator scroll dua garis pilar
        scrollPillarTween = gsap.to(".hero-scroll-pillar", {
          scaleY: 0.55,
          transformOrigin: "top center",
          duration: 1.4,
          repeat: -1,
          yoyo: true,
          stagger: 0.15,
          ease: "sine.inOut",
        });

        const syncPlayback = (inView: boolean) => {
          const shouldPlay = inView && !document.hidden;
          if (sparkleTween) {
            if (shouldPlay) sparkleTween.play();
            else sparkleTween.pause();
          }
          if (scrollPillarTween) {
            if (shouldPlay) scrollPillarTween.play();
            else scrollPillarTween.pause();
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
      className="text-paper relative flex min-h-[88svh] items-center overflow-hidden bg-[linear-gradient(155deg,var(--navy-950)_0%,var(--navy-900)_54%,var(--navy-800)_100%)] pt-28 pb-16 md:pt-32 md:pb-20"
    >
      {/* Motif 1 (maks 2 motif/layar): Busur emas besar terpotong */}
      <svg
        ref={arcRef}
        aria-hidden="true"
        viewBox="0 0 640 640"
        className="text-gold-500/20 pointer-events-none absolute -top-24 -right-28 h-[380px] w-[380px] md:-top-32 md:-right-20 md:h-[580px] md:w-[580px]"
        fill="none"
      >
        <path
          d="M124 520 A245 245 0 1 1 542 225"
          stroke="currentColor"
          strokeWidth="26"
          strokeLinecap="butt"
        />
      </svg>

      <Container className="relative w-full">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Kolom utama */}
          <div className="lg:col-span-8">
            <div className="hero-eyebrow hero-fade flex items-center gap-3">
              {/* Motif 2: Satu bintang empat sudut emas */}
              <svg
                ref={starRef}
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="text-gold-500 h-4 w-4 shrink-0 opacity-75"
                fill="currentColor"
              >
                <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2Z" />
              </svg>
              <p className="text-gold-400 font-mono text-xs tracking-[0.12em] uppercase">
                {siteConfig.organizationName} · Periode {siteConfig.period}
              </p>
            </div>

            <div className="hero-rule bg-gold-500/45 mt-4 h-px w-24" aria-hidden="true" />

            <h1 className="text-display-xl text-paper mt-6 font-bold">
              <span className="block overflow-hidden pb-1">
                <span className="hero-title-line hero-fade block">Kabinet</span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span className="hero-title-line hero-fade block">
                  Samudra <span className="text-gold-400">Baswara</span>
                </span>
              </span>
            </h1>

            <p className="hero-sub hero-fade text-body measure text-navy-100 mt-6 text-lg sm:text-xl">
              &ldquo;{siteConfig.tagline}&rdquo;
            </p>

            <div className="hero-sub hero-fade mt-9 flex flex-wrap items-center gap-3.5">
              <MagneticButton>
                <Button href="/program" variant="primary">
                  Lihat Program Kerja
                </Button>
              </MagneticButton>
              <Button href="/aspirasi" variant="secondary-dark">
                Sampaikan Aspirasi
              </Button>
            </div>
          </div>

          {/* Kolom simbol kabinet (varian reversed di latar navy) */}
          <div
            ref={emblemRef}
            className="hero-fade flex flex-col items-start lg:col-span-4 lg:items-center"
          >
            <div className="border-line-dark bg-navy-950/55 relative flex w-full max-w-[300px] flex-col items-center border p-7 sm:p-9">
              <CabinetLogoSlot variant="reversed" className="h-44 w-44 sm:h-52 sm:w-52" />
              <div className="border-line-dark mt-5 w-full border-t pt-4 text-center">
                <p className="text-gold-400 font-mono text-[11px] tracking-[0.14em] uppercase">
                  Simbol Kabinet
                </p>
                <p className="text-navy-300 mt-1 text-xs">
                  Gelombang · Pilar · Cahaya · Lengkungan
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Indikator scroll dua garis vertikal (pilar) */}
        <div aria-hidden="true" className="mt-12 flex items-center gap-3 pt-4 md:mt-16">
          <span className="flex items-start gap-1.5">
            <span className="hero-scroll-pillar bg-gold-500 block h-7 w-[1.5px]" />
            <span className="hero-scroll-pillar bg-paper/55 block h-7 w-[1.5px]" />
          </span>
          <span className="text-navy-300 font-mono text-[11px] tracking-[0.14em] uppercase">
            Gulir untuk menjelajah
          </span>
        </div>
      </Container>
    </section>
  );
}
