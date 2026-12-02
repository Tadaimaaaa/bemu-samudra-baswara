import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

interface PageHeaderBandProps {
  eyebrow: string;
  title: string;
  description?: string;
  meta?: ReactNode;
}

export function PageHeaderBand({ eyebrow, title, description, meta }: PageHeaderBandProps) {
  return (
    <section className="text-paper relative overflow-hidden bg-[linear-gradient(155deg,var(--navy-950)_0%,var(--navy-800)_100%)] pt-28 pb-14 md:pt-32 md:pb-20">
      {/* Satu busur emas terpotong di latar */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 420"
        className="text-gold-500/18 pointer-events-none absolute -top-20 -right-16 h-64 w-64 md:-top-24 md:-right-12 md:h-96 md:w-96"
        fill="none"
      >
        <path d="M84 340 A160 160 0 1 1 360 150" stroke="currentColor" strokeWidth="20" />
      </svg>

      <Container className="relative">
        <ScrollReveal variant="up">
          <p className="text-gold-400 font-mono text-xs tracking-[0.12em] uppercase">{eyebrow}</p>
          <h1 className="text-display-l text-paper mt-3 font-bold">{title}</h1>
          {description && <p className="text-body measure text-navy-100 mt-4">{description}</p>}
          {meta && <div className="mt-6">{meta}</div>}
        </ScrollReveal>
      </Container>
    </section>
  );
}
