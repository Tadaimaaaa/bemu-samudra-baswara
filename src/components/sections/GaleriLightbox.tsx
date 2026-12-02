"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface LightboxPhoto {
  readonly id: string;
  readonly gambar_url: string;
  readonly caption: string;
  readonly albumTitle: string;
}

interface GaleriLightboxProps {
  photos: readonly LightboxPhoto[];
  currentIndex: number;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function GaleriLightbox({
  photos,
  currentIndex,
  onClose,
  onChangeIndex,
}: GaleriLightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const current = photos[currentIndex];

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft" && photos.length > 1) {
        e.preventDefault();
        onChangeIndex((currentIndex - 1 + photos.length) % photos.length);
      } else if (e.key === "ArrowRight" && photos.length > 1) {
        e.preventDefault();
        onChangeIndex((currentIndex + 1) % photos.length);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [currentIndex, onChangeIndex, onClose, photos.length]);

  if (!current) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau foto: ${current.caption}`}
      className="bg-navy-950/95 text-paper fixed inset-0 z-50 flex flex-col justify-between p-4 sm:p-6"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-gold-400 truncate font-mono text-xs uppercase">{current.albumTitle}</p>
          <p className="text-navy-300 font-mono text-xs">
            Foto {currentIndex + 1} dari {photos.length}
          </p>
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Tutup lightbox galeri"
          className="border-line-dark text-paper hover:border-gold-500 hover:text-gold-400 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border"
        >
          <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      <div className="relative mx-auto my-4 flex h-[65vh] w-full max-w-5xl items-center justify-center">
        <Image
          src={current.gambar_url}
          alt={current.caption}
          fill
          sizes="100vw"
          className="object-contain"
        />
      </div>

      <div className="border-line-dark flex flex-col gap-4 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-body text-paper text-sm">{current.caption}</p>

        {photos.length > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeIndex((currentIndex - 1 + photos.length) % photos.length)}
              aria-label="Foto sebelumnya"
              className="border-line-dark text-paper hover:border-gold-500 hover:text-gold-400 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border px-3 font-mono text-xs"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span className="ml-1">Sebelumnya</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeIndex((currentIndex + 1) % photos.length)}
              aria-label="Foto berikutnya"
              className="border-line-dark text-paper hover:border-gold-500 hover:text-gold-400 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border px-3 font-mono text-xs"
            >
              <span className="mr-1">Berikutnya</span>
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
