"use client";

import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getMotionTier } from "@/lib/motion";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

gsap.registerPlugin(ScrollTrigger);

interface HomeManifestoProps {
  manifestoText: string;
}

export function HomeManifesto({ manifestoText }: HomeManifestoProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const words = useMemo(() => manifestoText.trim().split(/\s+/).filter(Boolean), [manifestoText]);

  useEffect(() => {
    const tier = getMotionTier();
    if (tier !== "full" || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".manifesto-word",
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.04,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            end: "center 48%",
            scrub: 0.5,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [words.length]);

  return (
    <section
      ref={sectionRef}
      data-surface="light"
      className="bg-paper text-ink section-space"
      aria-labelledby="judul-manifesto"
    >
      <Container className="space-y-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex items-start gap-4 lg:col-span-3">
            <div aria-hidden="true" className="mt-1 flex gap-1.5">
              <span className="bg-navy-950 block h-10 w-[2px]" />
              <span className="bg-gold-600 block h-10 w-[2px]" />
            </div>
            <div>
              <p id="judul-manifesto" className="text-label text-navy-800 font-semibold">
                Manifesto Kabinet
              </p>
              <Link
                href="/tentang"
                className="text-ink-muted hover:text-navy-950 mt-2 inline-flex min-h-[44px] items-center font-mono text-xs underline underline-offset-4"
              >
                Tentang kami →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-9">
            <p className="font-display text-navy-950 text-[clamp(1.75rem,3.6vw,3rem)] leading-[1.18] font-medium tracking-[-0.02em]">
              {words.map((word, idx) => (
                <span key={`${word}-${idx}`} className="manifesto-word inline-block">
                  {word}
                  {idx < words.length - 1 ? "\u00A0" : ""}
                </span>
              ))}
            </p>
          </div>
        </div>

        {/* Belah dua terbuka tanpa kotak berat: Samudra & Baswara */}
        <div className="border-line grid grid-cols-1 gap-8 border-t pt-8 md:grid-cols-2 md:gap-12">
          <ScrollReveal variant="up">
            <div className="space-y-2">
              <p className="text-label text-navy-800 font-semibold">Samudra</p>
              <p className="text-body measure text-ink-muted">
                Menggambarkan keluasan, kedalaman, dan kekuatan yang besar. Tersusun dari jutaan
                gelombang yang bergerak bersama, sebagaimana kabinet tersusun dari banyak individu
                dengan ide dan potensi berbeda.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="up" delay={0.1}>
            <div className="space-y-2">
              <p className="text-label text-navy-800 font-semibold">Baswara</p>
              <p className="text-body measure text-ink-muted">
                Cahaya atau sinar yang memancarkan harapan. Menjadi penuntun arah sekaligus penanda
                bahwa kekuatan harus menghasilkan manfaat nyata bagi mahasiswa.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </Container>
    </section>
  );
}
