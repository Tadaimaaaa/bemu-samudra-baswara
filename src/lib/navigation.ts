export interface NavItem {
  readonly label: string;
  readonly href: string;
}

export const primaryNavItems: readonly NavItem[] = [
  { label: "Beranda", href: "/" },
  { label: "Tentang", href: "/tentang" },
  { label: "Struktur", href: "/struktur" },
  { label: "Program", href: "/program" },
  { label: "Kabar", href: "/kabar" },
  { label: "Galeri", href: "/galeri" },
  { label: "Dokumen", href: "/dokumen" },
  { label: "Kontak", href: "/kontak" },
];

export const footerSecondaryNavItems: readonly NavItem[] = [
  { label: "Sampaikan Aspirasi", href: "/aspirasi" },
  { label: "Anatomi Logo", href: "/tentang#anatomi-logo" },
  { label: "Program Kerja", href: "/program" },
  { label: "Dokumen Publik", href: "/dokumen" },
];
