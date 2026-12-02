"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const DynamicCustomCursor = dynamic(
  () => import("@/components/motion/CustomCursor").then((mod) => mod.CustomCursor),
  { ssr: false }
);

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
      <DynamicCustomCursor />
      {header}
      <main id="konten-utama" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      {footer}
    </>
  );
}
