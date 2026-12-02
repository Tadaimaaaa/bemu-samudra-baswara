import type { Metadata } from "next";
import { LogoComparisonBoard } from "@/components/logo/LogoComparisonBoard";

export const metadata: Metadata = {
  title: "Uji Logo SVG (Internal)",
  robots: { index: false, follow: false },
};

export default function LogoTestPage() {
  return <LogoComparisonBoard />;
}
