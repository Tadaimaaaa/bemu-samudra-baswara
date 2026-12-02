"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getMotionTier } from "@/lib/motion";
import { siteConfig } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { MagneticButton } from "@/components/motion/MagneticButton";

gsap.registerPlugin(ScrollTrigger);

export function HomeAspirasiSection() {
  const stageRef = useRef<HTMLDivElement>(null);
  const arcRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (getMotionTier() !== "full" || !stageRef.current || !arcRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        arcRef.current,
        { yPercent: -10, rotate: -6 },
        {
          yPercent: 12,
          rotate: 6,
          ease: "none",
          scrollTrigger: {
            trigger: stageRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.7,
          },
        }
      );
    }, stageRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      data-surface="light"
      className="bg-paper py-12 md:py-20"
      aria-labelledby="judul-aspirasi-beranda"
    >
      <Container>
        <div
          ref={stageRef}
          data-surface="dark"
          className="bg-navy-950 text-paper relative overflow-hidden rounded-md p-8 sm:p-12 md:p-16"
        >
          {/* Satu busur emas terpotong bergerak parallax */}
          <svg
            ref={arcRef}
            aria-hidden="true"
            viewBox="0 0 460 460"
            className="text-gold-500/20 pointer-events-none absolute -right-20 -bottom-24 h-72 w-72 md:-right-10 md:-bottom-28 md:h-[420px] md:w-[420px]"
            fill="none"
          >
            <path d="M84 380 A175 175 0 1 1 395 155" stroke="currentColor" strokeWidth="22" />
          </svg>

          <ScrollReveal variant="up">
            <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <p className="text-gold-400 font-mono text-xs tracking-[0.12em] uppercase">
                  Suara Mahasiswa
                </p>
                <h2
                  id="judul-aspirasi-beranda"
                  className="text-display-l text-paper mt-3 font-bold"
                >
                  Ada persoalan di kampus yang perlu dibawa ke meja kebijakan?
                </h2>
                <p className="text-body measure text-navy-100 mt-5">
                  Aspirasi yang Anda kirim diteruskan langsung ke{" "}
                  <strong className="text-paper font-semibold">
                    {siteConfig.aspirationHandler}
                  </strong>
                  . Tersedia mode anonim penuh tanpa menyimpan identitas.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                <MagneticButton>
                  <Button href="/aspirasi" variant="primary">
                    Sampaikan Aspirasi
                  </Button>
                </MagneticButton>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </Container>
    </section>
  );
}
