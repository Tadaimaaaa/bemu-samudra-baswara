import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";

interface PageHeaderBandProps {
  eyebrow: string;
  title: string;
  description?: string;
  meta?: ReactNode;
}

export function PageHeaderBand({ eyebrow, title, description, meta }: PageHeaderBandProps) {
  return (
    <section className="bg-navy-950 text-paper relative overflow-hidden pt-28 pb-12 md:pt-32 md:pb-16">
      <Container>
        <p className="text-gold-400 font-mono text-xs tracking-[0.12em] uppercase">{eyebrow}</p>
        <h1 className="text-display-l text-paper mt-3 font-bold">{title}</h1>
        {description && <p className="text-body measure text-navy-100 mt-4">{description}</p>}
        {meta && <div className="mt-6">{meta}</div>}
      </Container>
    </section>
  );
}
