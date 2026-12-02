"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getMotionTier } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

interface ScrollRevealProps {
  children: ReactNode;
  variant?: "up" | "clip" | "line";
  delay?: number;
  className?: string;
}

export function ScrollReveal({
  children,
  variant = "up",
  delay = 0,
  className = "",
}: ScrollRevealProps) {
  const elRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tier = getMotionTier();
    if (tier === "minimal" || !elRef.current) return;

    const ctx = gsap.context(() => {
      const target = elRef.current;
      if (!target) return;

      if (tier === "light") {
        gsap.from(target, {
          opacity: 0,
          y: variant === "line" ? 0 : 12,
          duration: 0.5,
          delay,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: target,
            start: "top 90%",
            once: true,
          },
        });
        return;
      }

      if (variant === "line") {
        gsap.from(target, {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.75,
          delay,
          ease: "expo.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: target,
            start: "top 90%",
            once: true,
          },
        });
        return;
      }

      if (variant === "clip") {
        gsap.from(target, {
          clipPath: "inset(14% 0% 0% 0%)",
          opacity: 0,
          duration: 0.85,
          delay,
          ease: "expo.out",
          clearProps: "clipPath,opacity",
          scrollTrigger: {
            trigger: target,
            start: "top 88%",
            once: true,
          },
        });

        const media = target.querySelectorAll(".reveal-media");
        if (media.length > 0) {
          gsap.from(media, {
            scale: 1.12,
            duration: 1.05,
            delay,
            ease: "expo.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: target,
              start: "top 88%",
              once: true,
            },
          });
        }
        return;
      }

      gsap.from(target, {
        y: 26,
        opacity: 0,
        duration: 0.75,
        delay,
        ease: "expo.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: target,
          start: "top 88%",
          once: true,
        },
      });
    }, elRef);

    return () => ctx.revert();
  }, [delay, variant]);

  return (
    <div ref={elRef} className={className}>
      {children}
    </div>
  );
}
