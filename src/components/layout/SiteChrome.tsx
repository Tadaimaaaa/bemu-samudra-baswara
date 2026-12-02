"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SplashScreen } from "@/components/motion/SplashScreen";

interface SiteChromeProps {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

export function SiteChrome({ header, footer, children }: SiteChromeProps) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <SplashScreen />
      {header}
      <main id="konten-utama" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      {footer}
    </>
  );
}
