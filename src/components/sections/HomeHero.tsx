"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getMotionTier, hasFinePointer } from "@/lib/motion";
import { siteConfig } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Placeholder } from "@/components/ui/Placeholder";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { CabinetLogoSlot } from "@/components/logo/CabinetLogoSlot";

gsap.registerPlugin(ScrollTrigger);

interface HomeHeroProps {
  heroFotoUrl?: string | null;
}

export function HomeHero({ heroFotoUrl = null }: HomeHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const arcRef = useRef<SVGSVGElement>(null);
  const waveRef = useRef<SVGSVGElement>(null);
  const eyebrowLogoRef = useRef<HTMLDivElement>(null);
  const photoFrameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tier = getMotionTier();
    if (tier === "minimal" || !heroRef.current) return;

    const root = heroRef.current;
    let isCancelled = false;
    let starTween: gsap.core.Tween | null = null;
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

        // 2. Animasi bingkai Foto Kepengurusan di sisi kanan
        if (photoFrameRef.current) {
          tl.from(
            photoFrameRef.current,
            {
              clipPath: "inset(12% 0% 0% 0%)",
              y: 24,
              opacity: 0,
              duration: 0.95,
              clearProps: "clipPath,transform,opacity",
            },
            0.25
          );

          gsap.to(photoFrameRef.current, {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 0.7,
            },
          });
        }

        // 3. Animasi berlapis logo kabinet di baris atas
        if (eyebrowLogoRef.current) {
          const cahaya = eyebrowLogoRef.current.querySelector('[data-part="cahaya"]');
          if (cahaya) {
            starTween = gsap.to(cahaya, {
              scale: 1.1,
              transformOrigin: "center center",
              duration: 2.2,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
              delay: 1.1,
            });
          }
        }

        // 4. Scroll-driven kinetic split pada kata Badan & Mahasiswa
        gsap.to(".hero-scroll-left", {
          xPercent: -3.5,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });

        gsap.to(".hero-scroll-right", {
          xPercent: 3.5,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });

        // 5. Parallax scroll & pointer pada busur emas dan kurva ombak latar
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

        const syncPlayback = (inView: boolean) => {
          const shouldPlay = inView && !document.hidden;
          if (starTween) {
            if (shouldPlay) starTween.play();
            else starTween.pause();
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
      className="bg-paper text-ink border-line relative flex min-h-[82svh] flex-col justify-center overflow-hidden border-b pt-20 pb-12 md:pt-24 md:pb-16"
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
        className="text-navy-100/75 pointer-events-none absolute right-0 bottom-6 left-0 -ml-[6%] h-24 w-[112%] md:h-36"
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

      <Container className="relative py-4 md:py-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Kolom kiri: Logo + Kabinet Samudra Baswara + Badan Eksekutif Mahasiswa + Tagline & CTA */}
          <div className="lg:col-span-6">
            <div ref={eyebrowLogoRef} className="hero-eyebrow hero-fade flex items-center gap-3">
              <CabinetLogoSlot variant="full-color" className="h-9 w-9 shrink-0" />
              <p className="text-navy-950 font-sans text-sm font-semibold tracking-tight sm:text-base">
                {siteConfig.cabinetName}
              </p>
            </div>

            <h1 className="font-display text-navy-950 mt-5 text-[clamp(2.6rem,5.8vw,5.25rem)] leading-[0.98] font-medium tracking-[-0.025em]">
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

            <div className="hero-bottom hero-fade mt-7">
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
          </div>

          {/* Kolom kanan: Foto Kepengurusan */}
          <div ref={photoFrameRef} className="hero-fade lg:col-span-6">
            <figure className="space-y-3">
              <div className="border-line bg-navy-900 relative aspect-[4/3] w-full overflow-hidden rounded-[24px] border lg:min-h-[420px]">
                {heroFotoUrl ? (
                  <Image
                    src={heroFotoUrl}
                    alt={`Foto bersama kepengurusan ${siteConfig.cabinetName}`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="object-cover"
                  />
                ) : (
                  <Placeholder
                    text="FOTO: Foto bersama kepengurusan Kabinet Samudra Baswara 2026/2027 (rasio 4:3, unggah via /admin/identitas)"
                    variant="photo"
                    surface="light"
                    aspectClass="h-full min-h-[280px] lg:min-h-[420px]"
                    className="border-0"
                  />
                )}
              </div>
              <figcaption className="text-ink-muted flex items-center justify-between gap-2 px-1 text-xs">
                <span>
                  Kepengurusan {siteConfig.cabinetName} · {siteConfig.period}
                </span>
                <span className="font-mono">{siteConfig.campus}</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </Container>
    </section>
  );
}
