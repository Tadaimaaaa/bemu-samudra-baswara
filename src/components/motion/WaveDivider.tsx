"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getMotionTier } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

type SurfaceColor = "navy" | "paper" | "paper-2";

interface WaveDividerProps {
  from: SurfaceColor;
  to: SurfaceColor;
  flip?: boolean;
  className?: string;
}

const SURFACE_BG: Record<SurfaceColor, string> = {
  navy: "bg-navy-950",
  paper: "bg-paper",
  "paper-2": "bg-paper-2",
};

const SURFACE_FILL: Record<SurfaceColor, string> = {
  navy: "text-navy-950",
  paper: "text-paper",
  "paper-2": "text-paper-2",
};

export function WaveDivider({ from, to, flip = false, className = "" }: WaveDividerProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (getMotionTier() !== "full") return;
    if (!wrapRef.current || !svgRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        svgRef.current,
        { xPercent: flip ? 3 : -3 },
        {
          xPercent: flip ? -3 : 3,
          ease: "none",
          scrollTrigger: {
            trigger: wrapRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        }
      );
    }, wrapRef);

    return () => ctx.revert();
  }, [flip]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`${SURFACE_BG[from]} w-full overflow-hidden leading-none ${className}`.trim()}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
        className={`${SURFACE_FILL[to]} -ml-[6%] block h-10 w-[112%] md:h-14 ${
          flip ? "-scale-x-100" : ""
        }`}
      >
        <path
          fill="currentColor"
          d="M0,34 C220,66 440,6 700,28 C960,50 1190,10 1440,26 L1440,64 L0,64 Z"
        />
      </svg>
    </div>
  );
}
