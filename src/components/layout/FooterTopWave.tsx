"use client";

import { usePathname } from "next/navigation";
import { WaveDivider } from "@/components/motion/WaveDivider";

export function FooterTopWave() {
  const pathname = usePathname();

  if (pathname === "/") {
    return <div aria-hidden="true" className="border-line-dark border-t" />;
  }

  return <WaveDivider from="paper" to="navy" />;
}
