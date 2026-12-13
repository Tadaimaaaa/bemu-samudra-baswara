import Image from "next/image";
import Link from "next/link";
import type { KementerianLogo } from "@/lib/content-schemas";
import { siteConfig } from "@/lib/site";
import { Container } from "@/components/ui/Container";

interface HomeKementerianMarqueeProps {
  logos: readonly KementerianLogo[];
}

interface StripItem {
  readonly key: string;
  readonly nama: string;
  readonly singkatan: string | null;
  readonly logoUrl: string | null;
  readonly slotCode: string;
}

const FALLBACK_PLACEHOLDER_SLOTS: readonly StripItem[] = [
  {
    key: "slot-1",
    nama: "Slot Logo Kementerian 01",
    singkatan: "Unggah di /admin/kementerian",
    logoUrl: null,
    slotCode: "01",
  },
  {
    key: "slot-2",
    nama: "Slot Logo Kementerian 02",
    singkatan: "Unggah di /admin/kementerian",
    logoUrl: null,
    slotCode: "02",
  },
  {
    key: "slot-3",
    nama: "Slot Logo Kementerian 03",
    singkatan: "Unggah di /admin/kementerian",
    logoUrl: null,
    slotCode: "03",
  },
  {
    key: "slot-4",
    nama: "Slot Logo Kementerian 04",
    singkatan: "Unggah di /admin/kementerian",
    logoUrl: null,
    slotCode: "04",
  },
  {
    key: "slot-5",
    nama: "Slot Logo Kementerian 05",
    singkatan: "Unggah di /admin/kementerian",
    logoUrl: null,
    slotCode: "05",
  },
  {
    key: "slot-6",
    nama: "Slot Logo Kementerian 06",
    singkatan: "Unggah di /admin/kementerian",
    logoUrl: null,
    slotCode: "06",
  },
];

function buildLoopItems(logos: readonly KementerianLogo[]): StripItem[] {
  const source: StripItem[] =
    logos.length > 0
      ? logos.map((item, idx) => ({
          key: item.id,
          nama: item.nama,
          singkatan: item.singkatan,
          logoUrl: item.logo_url,
          slotCode: String(idx + 1).padStart(2, "0"),
        }))
      : [...FALLBACK_PLACEHOLDER_SLOTS];

  const repeated: StripItem[] = [];
  const minTrackLength = 10;
  let cycle = 0;

  while (repeated.length < minTrackLength) {
    for (const item of source) {
      repeated.push({
        ...item,
        key: `${item.key}-c${cycle}`,
      });
    }
    cycle++;
  }

  return repeated;
}

function MinistryBadgeCard({ item }: { item: StripItem }) {
  return (
    <div className="border-line bg-paper-2/70 flex shrink-0 items-center gap-3.5 rounded-2xl border px-4 py-3 sm:px-5 sm:py-3.5">
      <div className="border-line bg-paper flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border p-1.5 sm:h-14 sm:w-14">
        {item.logoUrl ? (
          <Image
            src={item.logoUrl}
            alt={`Logo ${item.nama}`}
            width={56}
            height={56}
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="font-display text-navy-800 text-sm font-bold">{item.slotCode}</span>
        )}
      </div>
      <div className="min-w-0">
        <p className="font-display text-navy-950 text-sm font-bold whitespace-nowrap sm:text-base">
          {item.nama}
        </p>
        {item.singkatan && (
          <p className="text-ink-muted mt-0.5 text-[11px] font-medium tracking-wider uppercase whitespace-nowrap">
            {item.singkatan}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Strip marquee bergerak halus dari kiri ke kanan menampilkan logo jajaran Kementerian,
 * ditempatkan tepat di bawah section Sambutan Presiden Mahasiswa.
 */
export function HomeKementerianMarquee({ logos }: HomeKementerianMarqueeProps) {
  const trackItems = buildLoopItems(logos);
  const durationSec = Math.max(65, trackItems.length * 8);

  return (
    <section
      data-surface="light"
      aria-labelledby="judul-marquee-kementerian"
      className="bg-paper text-ink border-line border-b py-10 sm:py-12"
    >
      <Container className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="bg-gold-500 h-2 w-2 shrink-0 rounded-full" />
          <p id="judul-marquee-kementerian" className="text-label text-navy-800 font-semibold">
            Sinergi Kementerian · {siteConfig.cabinetName}
          </p>
        </div>

        <Link
          href="/struktur"
          className="link-draw text-navy-950 inline-flex min-h-[36px] items-center text-xs font-semibold"
        >
          Jelajahi Struktur Lengkap →
        </Link>
      </Container>

      <div className="marquee-wrap relative overflow-hidden">
        {/* Gradasi halus sisi kiri dan kanan agar pergerakan keluar-masuk terasa mulus */}
        <div
          aria-hidden="true"
          className="from-paper pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r to-transparent sm:w-24"
        />
        <div
          aria-hidden="true"
          className="from-paper pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l to-transparent sm:w-24"
        />

        <div
          className="animate-marquee-ltr flex w-max"
          style={{ animationDuration: `${durationSec}s` }}
        >
          <div className="flex shrink-0 items-center gap-4 pr-4">
            {trackItems.map((item) => (
              <MinistryBadgeCard key={item.key} item={item} />
            ))}
          </div>

          <div aria-hidden="true" className="marquee-clone flex shrink-0 items-center gap-4 pr-4">
            {trackItems.map((item) => (
              <MinistryBadgeCard key={`${item.key}-clone`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
