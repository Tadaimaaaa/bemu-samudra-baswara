import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export default function NotFoundPage() {
  return (
    <section
      data-surface="light"
      className="bg-paper text-ink flex min-h-[75vh] items-center pt-28 pb-20"
    >
      <Container>
        <p className="text-navy-700 font-mono text-xs tracking-[0.12em] uppercase">Kesalahan 404</p>
        <h1 className="text-display-l text-navy-950 mt-3 font-bold">Halaman tidak ditemukan</h1>
        <p className="text-body measure text-ink-muted mt-4">
          Tautan yang Anda buka tidak tersedia atau telah dipindahkan.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/" variant="primary">
            Kembali ke Beranda
          </Button>
          <Button href="/program" variant="secondary">
            Lihat Program Kerja
          </Button>
        </div>
      </Container>
    </section>
  );
}
