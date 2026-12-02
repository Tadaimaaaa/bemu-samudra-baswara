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
    <section
      data-surface="light"
      className="bg-paper text-ink border-line relative overflow-hidden border-b pt-28 pb-12 md:pt-32 md:pb-16"
    >
      {/* Satu busur emas lembut di sudut kanan atas */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 420"
        className="text-gold-500/25 pointer-events-none absolute -top-24 -right-16 h-64 w-64 md:-top-28 md:-right-12 md:h-96 md:w-96"
        fill="none"
      >
        <path d="M84 340 A160 160 0 1 1 360 150" stroke="currentColor" strokeWidth="18" />
      </svg>

      <Container className="relative">
        <ScrollReveal variant="up">
          <p className="text-navy-700 font-mono text-xs tracking-[0.12em] uppercase">{eyebrow}</p>
          <h1 className="text-display-l text-navy-950 mt-3 font-bold">{title}</h1>
          {description && <p className="text-body measure text-ink-muted mt-4">{description}</p>}
          {meta && <div className="mt-6">{meta}</div>}
        </ScrollReveal>
      </Container>
    </section>
  );
}
