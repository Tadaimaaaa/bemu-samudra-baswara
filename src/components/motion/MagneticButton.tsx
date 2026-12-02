"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { getMotionTier, hasFinePointer } from "@/lib/motion";

interface MagneticButtonProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

export function MagneticButton({ children, strength = 6, className = "" }: MagneticButtonProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (getMotionTier() !== "full" || !hasFinePointer()) return;
    const el = wrapRef.current;
    if (!el) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "expo.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "expo.out" });

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      xTo(Math.max(-1, Math.min(1, relX)) * strength);
      yTo(Math.max(-1, Math.min(1, relY)) * strength);
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    el.addEventListener("blur", onLeave);

    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      el.removeEventListener("blur", onLeave);
      gsap.set(el, { clearProps: "transform" });
    };
  }, [strength]);

  return (
    <div ref={wrapRef} className={`inline-block ${className}`.trim()}>
      {children}
    </div>
  );
}
