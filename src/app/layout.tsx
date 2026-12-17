import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Great_Vibes, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "@/styles/globals.css";
import { siteConfig } from "@/lib/site";
import { SkipLink } from "@/components/ui/SkipLink";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteChrome } from "@/components/layout/SiteChrome";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-bricolage",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const certScript = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-cert-script",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.cabinetName} — ${siteConfig.organizationName}`,
    template: `%s — ${siteConfig.organizationName}`,
  },
  description: `Situs resmi ${siteConfig.organizationName}, ${siteConfig.cabinetName} periode ${siteConfig.period}. ${siteConfig.tagline}.`,
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const prePaintScript = `(function(){try{if(window.location.pathname.indexOf("/admin")===0)return;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;var q=window.location.search.indexOf("splash=1")!==-1;var s=window.sessionStorage.getItem("bemu_splash_seen")==="1";if(q||!s){document.documentElement.dataset.splashPending="1";}}catch(e){}})();`;

  return (
    <html
      lang="id"
      className={`${bricolage.variable} ${jakarta.variable} ${certScript.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: prePaintScript }} />
        <noscript>
          <style>{`[data-splash-overlay]{display:none!important;}`}</style>
        </noscript>
      </head>
      <body className="flex min-h-screen flex-col">
        <SkipLink />
        <SiteChrome header={<SiteHeader />} footer={<SiteFooter />}>
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
