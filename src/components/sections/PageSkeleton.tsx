import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";

interface PageSkeletonProps {
  eyebrow: string;
  title: string;
  description: string;
  asideTitle: string;
  asideItems: readonly string[];
  placeholderText: string;
  children?: ReactNode;
}

export function PageSkeleton({
  eyebrow,
  title,
  description,
  asideTitle,
  asideItems,
  placeholderText,
  children,
}: PageSkeletonProps) {
  return (
    <>
      <section className="bg-navy-950 text-paper pt-28 pb-12 md:pt-32 md:pb-16">
        <Container>
          <p className="text-gold-400 font-mono text-xs tracking-[0.12em] uppercase">{eyebrow}</p>
          <h1 className="text-display-l text-paper mt-3 font-bold">{title}</h1>
          <p className="text-body measure text-navy-100 mt-4">{description}</p>
        </Container>
      </section>

      <section data-surface="light" className="bg-paper text-ink section-space">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <aside className="border-line border-t pt-5 lg:col-span-4">
              <p className="text-label text-ink-muted">{asideTitle}</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {asideItems.map((item) => (
                  <li key={item} className="border-line flex items-start gap-2.5 border-b pb-2.5">
                    <span aria-hidden="true" className="bg-navy-800 mt-2 h-1.5 w-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </aside>

            <div className="space-y-6 lg:col-span-8">
              <Placeholder text={placeholderText} variant="block" surface="light" />
              {children}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
