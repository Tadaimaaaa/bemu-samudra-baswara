"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { getMotionTier, hasFinePointer } from "@/lib/motion";

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (getMotionTier() !== "full" || !hasFinePointer()) return;
    if (!ringRef.current || !starRef.current) return;

    const ring = ringRef.current;
    const star = starRef.current;

    const ringX = gsap.quickTo(ring, "x", { duration: 0.28, ease: "power3.out" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.28, ease: "power3.out" });
    const starX = gsap.quickTo(star, "x", { duration: 0.12, ease: "power3.out" });
    const starY = gsap.quickTo(star, "y", { duration: 0.12, ease: "power3.out" });

    let isVisible = false;

    const setCursorOpacity = (val: number) => {
      gsap.to([ring, star], { opacity: val, duration: 0.18, overwrite: "auto" });
    };

    const onMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const isFormField = Boolean(
        target?.closest("input, textarea, select, label, [contenteditable='true']")
      );
      const isInteractive = Boolean(target?.closest("a, button, [role='button']"));

      if (isFormField) {
        if (isVisible) {
          isVisible = false;
          setCursorOpacity(0);
        }
        return;
      }

      if (!isVisible) {
        isVisible = true;
        setCursorOpacity(1);
      }

      ringX(e.clientX);
      ringY(e.clientY);
      starX(e.clientX);
      starY(e.clientY);

      gsap.to(ring, {
        scale: isInteractive ? 1.45 : 1,
        duration: 0.2,
        overwrite: "auto",
      });
    };

    const onLeaveWindow = () => {
      isVisible = false;
      setCursorOpacity(0);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        isVisible = false;
        setCursorOpacity(0);
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeaveWindow);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeaveWindow);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60]">
      <div
        ref={ringRef}
        className="border-gold-500/75 fixed top-0 left-0 -mt-4 -ml-4 h-8 w-8 rounded-full border opacity-0"
      />
      <svg
        ref={starRef}
        viewBox="0 0 12 12"
        className="text-gold-500 fixed top-0 left-0 -mt-1.5 -ml-1.5 h-3 w-3 opacity-0"
        fill="currentColor"
      >
        <path d="M6 0L7.4 4.6L12 6L7.4 7.4L6 12L4.6 7.4L0 6L4.6 4.6Z" />
      </svg>
    </div>
  );
}
