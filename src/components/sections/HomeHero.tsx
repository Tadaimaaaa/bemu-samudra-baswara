"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getMotionTier, hasFinePointer } from "@/lib/motion";
import { siteConfig } from "@/lib/site";
import { Button } from "@/components/ui/Button";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { CabinetLogoSlot } from "@/components/logo/CabinetLogoSlot";

gsap.registerPlugin(ScrollTrigger);

const HERO_TYPED_WORDS = ["Mahasiswa", "Universitas"] as const;

export function HomeHero() {
  const [typedWord, setTypedWord] = useState<string>(HERO_TYPED_WORDS[0]);

  const heroRef = useRef<HTMLElement>(null);
  const arcRef = useRef<SVGSVGElement>(null);
  const waveRef = useRef<SVGSVGElement>(null);
  const logoStageRef = useRef<HTMLDivElement>(null);
  const logoFloatRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const tier = getMotionTier();
    if (tier === "minimal" || !heroRef.current) return;

    const root = heroRef.current;
    let isCancelled = false;
    const ambientControls: gsap.core.Animation[] = [];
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

        // 2. Animasi penyusunan 4 bagian logo kabinet berulang pelan tanpa henti (~7,1 dtk/siklus)
        const logoStage = logoStageRef.current;
        const logoFloat = logoFloatRef.current;
        if (logoStage && logoFloat) {
          const halo = logoStage.querySelector<HTMLElement>(".hero-logo-halo");
          const gelombang = logoFloat.querySelector<SVGElement>('[data-part="gelombang"]');
          const pilar = logoFloat.querySelector<SVGElement>('[data-part="pilar"]');
          const cahaya = logoFloat.querySelector<SVGElement>('[data-part="cahaya"]');
          const lengkungan = logoFloat.querySelector<SVGElement>('[data-part="lengkungan"]');

          const logoParts = [gelombang, pilar, cahaya, lengkungan].filter(
            (part): part is SVGElement => part !== null
          );

          const logoLoop = gsap.timeline({ repeat: -1, repeatDelay: 0.45 });

          // Reset kondisi awal setiap siklus agar pengulangan mulus
          if (gelombang) {
            logoLoop.set(gelombang, { clipPath: "inset(0 100% 0 0)", opacity: 1 }, 0);
          }
          if (pilar) {
            logoLoop.set(pilar, { scaleY: 0, opacity: 0, transformOrigin: "bottom center" }, 0);
          }
          if (cahaya) {
            logoLoop.set(
              cahaya,
              { scale: 0.35, rotation: -18, opacity: 0, transformOrigin: "center center" },
              0
            );
          }
          if (lengkungan) {
            logoLoop.set(lengkungan, { clipPath: "inset(0 100% 0 0)", opacity: 1 }, 0);
          }
          if (halo) {
            logoLoop.set(halo, { scale: 0.82, opacity: 0 }, 0);
          }

          // Tahap 1: Gelombang menyapu masuk pelan dari kiri
          if (gelombang) {
            logoLoop.to(
              gelombang,
              { clipPath: "inset(0 0% 0 0)", duration: 1.15, ease: "power3.out" },
              0
            );
          }

          // Tahap 2: Pilar tumbuh tegak ke atas pelan
          if (pilar) {
            logoLoop.to(pilar, { scaleY: 1, opacity: 1, duration: 1.1, ease: "power3.out" }, 0.85);
          }

          // Tahap 3: Cahaya bintang mekar pelan + halo emas mengembang lembut
          if (cahaya) {
            logoLoop.to(
              cahaya,
              {
                scale: 1,
                rotation: 0,
                opacity: 1,
                duration: 1.2,
                ease: "back.out(1.3)",
              },
              1.65
            );
            logoLoop.to(
              cahaya,
              {
                scale: 1.07,
                duration: 0.35,
                yoyo: true,
                repeat: 1,
                ease: "sine.inOut",
              },
              2.9
            );
          }
          if (halo) {
            logoLoop.to(
              halo,
              { scale: 1.08, opacity: 0.55, duration: 1.1, ease: "power2.out" },
              1.75
            );
            logoLoop.to(halo, { scale: 1.18, opacity: 0, duration: 0.85, ease: "power2.in" }, 2.85);
          }

          // Tahap 4: Lengkungan keemasan merangkum pelan dari kiri ke kanan
          if (lengkungan) {
            logoLoop.to(
              lengkungan,
              { clipPath: "inset(0 0% 0 0)", duration: 1.2, ease: "power3.out" },
              2.45
            );
          }

          // Jeda tenang menampilkan logo utuh (3.65s - 5.65s), lalu larut lembut untuk mengulang
          if (logoParts.length > 0) {
            logoLoop.to(
              logoParts,
              { opacity: 0, duration: 0.9, stagger: 0.08, ease: "power2.inOut" },
              5.65
            );
          }

          ambientControls.push(logoLoop);

          // Apungan sangat halus di atas panggung putih
          ambientControls.push(
            gsap.to(logoFloat, {
              y: -6,
              duration: 4.2,
              yoyo: true,
              repeat: -1,
              ease: "sine.inOut",
            })
          );

          gsap.to(logoStage, {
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

        // 3. Scroll-driven kinetic split pada kata Badan & Mahasiswa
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

        // 4. Parallax scroll & pointer pada busur emas, kurva ombak, dan panggung logo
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

        if (hasFinePointer()) {
          const arcX = arcRef.current
            ? gsap.quickTo(arcRef.current, "x", { duration: 0.6, ease: "power2.out" })
            : null;
          const arcY = arcRef.current
            ? gsap.quickTo(arcRef.current, "y", { duration: 0.6, ease: "power2.out" })
            : null;
          const stageX = logoStageRef.current
            ? gsap.quickTo(logoStageRef.current, "x", { duration: 0.7, ease: "power2.out" })
            : null;
          const stageY = logoStageRef.current
            ? gsap.quickTo(logoStageRef.current, "y", { duration: 0.7, ease: "power2.out" })
            : null;

          const onMove = (e: MouseEvent) => {
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            arcX?.(nx * 28);
            arcY?.(ny * 22);
            stageX?.(nx * 16);
            stageY?.(ny * 12);
          };

          window.addEventListener("mousemove", onMove, { passive: true });
          removePointer = () => window.removeEventListener("mousemove", onMove);
        }

        const syncPlayback = (inView: boolean) => {
          const shouldPlay = inView && !document.hidden;
          for (const anim of ambientControls) {
            if (shouldPlay) anim.play();
            else anim.pause();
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

  useEffect(() => {
    const tier = getMotionTier();
    if (tier === "minimal") {
      if (caretRef.current) {
        caretRef.current.style.display = "none";
      }
      return;
    }

    let wordIndex = 0;
    let charCount = HERO_TYPED_WORDS[0].length;
    let isDeleting = true;
    let timerId: number | null = null;
    let isInView = true;

    const clearTimer = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    };

    const scheduleNext = (delayMs: number) => {
      clearTimer();
      if (!isInView || document.hidden) return;

      timerId = window.setTimeout(() => {
        timerId = null;
        const currentWord = HERO_TYPED_WORDS[wordIndex] ?? HERO_TYPED_WORDS[0];
        let nextDelay = 110;

        if (isDeleting) {
          if (charCount > 0) {
            charCount -= 1;
            setTypedWord(currentWord.slice(0, charCount));
            nextDelay = charCount === 0 ? 280 : 65;
          } else {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % HERO_TYPED_WORDS.length;
            const nextWord = HERO_TYPED_WORDS[wordIndex] ?? HERO_TYPED_WORDS[0];
            charCount = 1;
            setTypedWord(nextWord.slice(0, 1));
            nextDelay = 110;
          }
        } else if (charCount < currentWord.length) {
          charCount += 1;
          setTypedWord(currentWord.slice(0, charCount));
          nextDelay = charCount === currentWord.length ? 2000 : 110;
        } else {
          isDeleting = true;
          nextDelay = 65;
        }

        scheduleNext(nextDelay);
      }, delayMs);
    };

    scheduleNext(1900);

    let observer: IntersectionObserver | null = null;
    if (heroRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          isInView = entries[0]?.isIntersecting ?? true;
          if (!isInView || document.hidden) {
            clearTimer();
          } else if (timerId === null) {
            scheduleNext(450);
          }
        },
        { threshold: 0.05 }
      );
      observer.observe(heroRef.current);
    }

    const onVisibility = () => {
      if (!isInView || document.hidden) {
        clearTimer();
      } else if (timerId === null) {
        scheduleNext(450);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearTimer();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <section
      ref={heroRef}
      data-surface="light"
      className="bg-paper text-ink border-line relative flex min-h-[100svh] flex-col justify-center overflow-hidden border-b pt-[88px] pb-10 lg:pt-[96px] lg:pb-12"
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

      <div className="relative w-full px-4 py-4 sm:px-6 md:py-6 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* Kolom kiri: Kabinet Samudra Baswara + Badan Eksekutif Mahasiswa + Tagline & CTA */}
          <div className="lg:col-span-6">
            <div className="hero-eyebrow hero-fade flex items-center gap-2.5">
              <span aria-hidden="true" className="bg-gold-500 h-2.5 w-2.5 shrink-0 rounded-xs" />
              <p className="text-navy-950 font-sans text-base font-semibold tracking-tight sm:text-lg">
                {siteConfig.cabinetName}
              </p>
            </div>

            <h1 className="font-display text-navy-950 mt-5 text-[clamp(2.85rem,6.2vw,5.75rem)] leading-[0.98] font-bold tracking-[-0.025em]">
              <span className="hero-scroll-left block overflow-hidden pb-1">
                <span className="hero-word-line hero-fade block">Badan</span>
              </span>
              <span className="block overflow-hidden py-1 md:pl-[5%]">
                <span className="hero-word-line hero-fade block">Eksekutif</span>
              </span>
              <span className="hero-scroll-right block overflow-hidden pt-1 pb-3 md:pl-[10%]">
                <span className="sr-only">Mahasiswa</span>
                <span
                  aria-hidden="true"
                  className="hero-word-line hero-fade relative inline-flex items-baseline px-1 pb-2.5 font-extrabold sm:pb-3"
                >
                  <span>{typedWord.length > 0 ? typedWord : "\u200B"}</span>
                  <span
                    ref={caretRef}
                    className="caret-blink bg-gold-500 ml-1 inline-block h-[0.82em] w-[3px] translate-y-[0.06em] rounded-full sm:w-[4px]"
                  />
                  <span className="hero-gold-sweep bg-gold-500 absolute right-0 bottom-0 left-0 h-[5px] rounded-full sm:h-[7px]" />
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

          {/* Kolom kanan: Animasi Logo Kabinet tanpa teks */}
          <div
            ref={logoStageRef}
            className="hero-fade relative flex items-center justify-center py-6 lg:col-span-6 lg:py-0"
          >
            <div ref={logoFloatRef} className="relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="hero-logo-halo border-gold-500/25 pointer-events-none absolute -inset-6 rounded-full border sm:-inset-8"
              />
              <CabinetLogoSlot
                variant="full-color"
                className="relative h-72 w-72 sm:h-96 sm:w-96 lg:h-[440px] lg:w-[440px] xl:h-[480px] xl:w-[480px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
