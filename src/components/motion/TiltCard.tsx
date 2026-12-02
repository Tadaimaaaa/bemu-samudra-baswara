"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { getMotionTier, hasFinePointer } from "@/lib/motion";

interface TiltCardProps {
  children: ReactNode;
  maxDeg?: number;
  className?: string;
}

export function TiltCard({ children, maxDeg = 4, className = "" }: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (getMotionTier() !== "full" || !hasFinePointer()) return;
    const el = cardRef.current;
    if (!el) return;

    gsap.set(el, { transformPerspective: 900 });
    const rxTo = gsap.quickTo(el, "rotateX", { duration: 0.3, ease: "power2.out" });
    const ryTo = gsap.quickTo(el, "rotateY", { duration: 0.3, ease: "power2.out" });

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      rxTo(-py * maxDeg * 2);
      ryTo(px * maxDeg * 2);
    };

    const onLeave = () => {
      rxTo(0);
      ryTo(0);
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);

    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      gsap.set(el, { clearProps: "transform" });
    };
  }, [maxDeg]);

  return (
    <div ref={cardRef} className={className}>
      {children}
    </div>
  );
}
