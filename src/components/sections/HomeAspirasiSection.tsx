import { siteConfig } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { MagneticButton } from "@/components/motion/MagneticButton";

export function HomeAspirasiSection() {
  return (
    <section
      className="bg-navy-950 text-paper section-space relative overflow-hidden"
      aria-labelledby="judul-aspirasi-beranda"
    >
      {/* Satu busur emas terpotong di latar section penutup */}
      <svg
        aria-hidden="true"
        viewBox="0 0 520 520"
        className="text-gold-500/18 pointer-events-none absolute -right-24 -bottom-28 h-[340px] w-[340px] md:-right-12 md:-bottom-32 md:h-[460px] md:w-[460px]"
        fill="none"
      >
        <path d="M90 420 A195 195 0 1 1 440 180" stroke="currentColor" strokeWidth="24" />
      </svg>

      <Container className="relative">
        <ScrollReveal variant="up">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="text-gold-400 font-mono text-xs tracking-[0.12em] uppercase">
                05 / Suara Mahasiswa
              </p>
              <h2 id="judul-aspirasi-beranda" className="text-display-l text-paper mt-3 font-bold">
                Ada persoalan di kampus yang perlu dibawa ke meja kebijakan?
              </h2>
              <p className="text-body measure text-navy-100 mt-5">
                Setiap aspirasi yang Anda kirim diteruskan langsung ke{" "}
                <strong className="text-paper font-semibold">{siteConfig.aspirationHandler}</strong>
                . Anda bisa mengirim dengan identitas terbuka atau memilih mode anonim sepenuhnya.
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
      </Container>
    </section>
  );
}
