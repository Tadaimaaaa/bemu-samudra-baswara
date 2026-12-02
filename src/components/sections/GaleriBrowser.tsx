"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import type { GaleriAlbum } from "@/lib/content-schemas";
import { formatTanggalIndonesia } from "@/lib/format";
import type { LightboxPhoto } from "@/components/sections/GaleriLightbox";

const DynamicGaleriLightbox = dynamic(
  () => import("@/components/sections/GaleriLightbox").then((mod) => mod.GaleriLightbox),
  { ssr: false }
);

interface GaleriBrowserProps {
  albums: readonly GaleriAlbum[];
}

export function GaleriBrowser({ albums }: GaleriBrowserProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const flatPhotos = useMemo<LightboxPhoto[]>(() => {
    const items: LightboxPhoto[] = [];
    for (const album of albums) {
      for (const foto of album.galeri_foto) {
        items.push({
          id: foto.id,
          gambar_url: foto.gambar_url,
          caption: foto.caption,
          albumTitle: album.judul,
        });
      }
    }
    return items;
  }, [albums]);

  const photoIndexById = useMemo(() => {
    const map = new Map<string, number>();
    flatPhotos.forEach((p, idx) => map.set(p.id, idx));
    return map;
  }, [flatPhotos]);

  const handleClose = () => {
    setActiveIndex(null);
    triggerRef.current?.focus();
  };

  return (
    <div className="space-y-14">
      {albums.map((album) => (
        <section key={album.id} aria-labelledby={`album-${album.id}`} className="space-y-5">
          <div className="border-line flex flex-col gap-2 border-b pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              {album.tanggal && (
                <p className="text-label text-ink-muted">{formatTanggalIndonesia(album.tanggal)}</p>
              )}
              <h2 id={`album-${album.id}`} className="text-h2 text-navy-950 mt-1 font-bold">
                {album.judul}
              </h2>
              {album.deskripsi && (
                <p className="text-body measure text-ink-muted mt-2">{album.deskripsi}</p>
              )}
            </div>
            <p className="text-ink-muted font-mono text-xs">{album.galeri_foto.length} foto</p>
          </div>

          {album.galeri_foto.length === 0 ? (
            <p className="text-ink-muted text-sm">Belum ada foto pada album ini.</p>
          ) : (
            <div className="columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
              {album.galeri_foto.map((foto) => {
                const index = photoIndexById.get(foto.id) ?? 0;
                return (
                  <figure
                    key={foto.id}
                    className="border-line bg-paper-2 break-inside-avoid border p-2"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        triggerRef.current = e.currentTarget;
                        setActiveIndex(index);
                      }}
                      className="group relative block w-full overflow-hidden text-left"
                    >
                      <div className="relative aspect-[4/3] w-full bg-navy-900">
                        <Image
                          src={foto.gambar_url}
                          alt={foto.caption}
                          fill
                          loading="lazy"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                    </button>
                    <figcaption className="text-ink mt-2 px-1 pb-1 text-xs leading-relaxed">
                      {foto.caption}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          )}
        </section>
      ))}

      {activeIndex !== null && (
        <DynamicGaleriLightbox
          photos={flatPhotos}
          currentIndex={activeIndex}
          onClose={handleClose}
          onChangeIndex={setActiveIndex}
        />
      )}
    </div>
  );
}
