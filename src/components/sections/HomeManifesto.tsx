"use client";

import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getMotionTier } from "@/lib/motion";
import { Container } from "@/components/ui/Container";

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
        { opacity: 0.22 },
        {
          opacity: 1,
          stagger: 0.04,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 72%",
            end: "bottom 58%",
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
      <Container>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex items-start gap-4 lg:col-span-4">
            {/* Motif dua garis vertikal (pilar) */}
            <div aria-hidden="true" className="mt-1 flex gap-1.5">
              <span className="bg-navy-800 block h-10 w-[2px]" />
              <span className="bg-gold-600 block h-10 w-[2px]" />
            </div>
            <div>
              <p className="text-label text-ink-muted">01 / Sikap Kabinet</p>
              <h2 id="judul-manifesto" className="text-h3 text-navy-950 mt-2 font-bold">
                Manifesto Gerak
              </h2>
              <Link
                href="/tentang"
                className="text-navy-800 hover:text-navy-950 mt-4 inline-flex min-h-[44px] items-center font-mono text-xs font-semibold tracking-wider uppercase underline underline-offset-4"
              >
                Kenali Samudra Baswara →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8">
            <p className="font-display text-navy-950 text-[clamp(1.65rem,3.4vw,2.75rem)] leading-[1.2] font-semibold tracking-[-0.02em]">
              {words.map((word, idx) => (
                <span key={`${word}-${idx}`} className="manifesto-word inline-block">
                  {word}
                  {idx < words.length - 1 ? "\u00A0" : ""}
                </span>
              ))}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
