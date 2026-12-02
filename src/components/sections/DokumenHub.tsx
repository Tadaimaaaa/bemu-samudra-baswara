"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Download,
  Eye,
  FileText,
  Search,
  Shapes,
} from "lucide-react";
import type {
  Dokumen,
  KementerianLogo,
  SertifikatKegiatan,
  SertifikatVerifiedData,
} from "@/lib/content-schemas";
import { siteConfig } from "@/lib/site";
import { formatFileSizeKB, formatTanggalIndonesia } from "@/lib/format";
import { Container } from "@/components/ui/Container";
import { Placeholder } from "@/components/ui/Placeholder";
import { PageHeaderBand } from "@/components/sections/PageHeaderBand";
import { SertifikatTemplatePreview } from "@/components/sections/SertifikatTemplatePreview";

type HubCategory = "logo" | "dokumen" | "sertifikat";

type CertCheckState =
  | {
      status: "layak";
      message: string;
      sertifikat: SertifikatVerifiedData;
    }
  | {
      status: "tidak_layak";
      message: string;
      nama: string;
      peran: string;
      catatan_kelayakan: string | null;
    }
  | {
      status: "tidak_ditemukan" | "butuh_nim" | "error";
      message: string;
    }
  | null;

interface DokumenHubProps {
  docs: readonly Dokumen[];
  kementerianLogos: readonly KementerianLogo[];
  sertifikatKegiatan: readonly SertifikatKegiatan[];
}

function getFileExtensionLabel(url: string): string {
  const clean = url.split("?")[0] ?? "";
  const ext = clean.split(".").pop()?.toUpperCase();
  if (!ext || ext.length > 5) return "BERKAS";
  return ext;
}

function isImageUrl(url: string): boolean {
  const clean = (url.split("?")[0] ?? "").toLowerCase();
  return (
    clean.endsWith(".png") ||
    clean.endsWith(".jpg") ||
    clean.endsWith(".jpeg") ||
    clean.endsWith(".webp") ||
    clean.endsWith(".svg") ||
    clean.endsWith(".avif")
  );
}

export function DokumenHub({ docs, kementerianLogos, sertifikatKegiatan }: DokumenHubProps) {
  const [selected, setSelected] = useState<HubCategory | null>(null);
  const [selectedKegiatanId, setSelectedKegiatanId] = useState<string>(
    sertifikatKegiatan[0]?.id ?? ""
  );
  const [namaInput, setNamaInput] = useState("");
  const [nimInput, setNimInput] = useState("");
  const [checkingCert, setCheckingCert] = useState(false);
  const [certResult, setCertResult] = useState<CertCheckState>(null);

  const logoDocs = docs.filter((d) => d.kategori.trim().toLowerCase() === "logo");
  const sertifikatDocs = docs.filter((d) => d.kategori.trim().toLowerCase() === "sertifikat");
  const dokumenDocs = docs.filter((d) => {
    const k = d.kategori.trim().toLowerCase();
    return k !== "logo" && k !== "sertifikat";
  });

  const builtInCabinetLogos = [
    {
      id: "kabinet-png",
      title: "Logo Resmi Kabinet Samudra Baswara (PNG)",
      subtitle: "Resolusi 1024×1024 px · Latar transparan siap pakai",
      url: "/images/logo-kabinet-asli.png",
      downloadName: "logo-kabinet-samudra-baswara.png",
      formatLabel: "PNG",
    },
    {
      id: "kabinet-svg",
      title: "Logo Resmi Kabinet Samudra Baswara (SVG Vektor)",
      subtitle: "Skalabel tajam untuk cetak, spanduk, & desain grafis",
      url: "/icon.svg",
      downloadName: "logo-kabinet-samudra-baswara.svg",
      formatLabel: "SVG",
    },
  ] as const;

  const totalLogoCount = builtInCabinetLogos.length + kementerianLogos.length + logoDocs.length;

  const categories = [
    {
      id: "logo" as const,
      title: "Logo",
      desc: "Logo resmi Kabinet Samudra Baswara, logo Kementerian, dan aset grafis resolusi tinggi.",
      count: `${totalLogoCount} aset`,
      icon: Shapes,
    },
    {
      id: "dokumen" as const,
      title: "Dokumen",
      desc: "Arsip AD/ART, surat keputusan, laporan kegiatan, dan berkas transparansi resmi.",
      count: `${dokumenDocs.length} berkas`,
      icon: FileText,
    },
    {
      id: "sertifikat" as const,
      title: "Sertifikat",
      desc: "Pilih kegiatan (mis. HIRM), cek kelayakan nama peserta, dan cetak e-sertifikat resmi.",
      count:
        sertifikatKegiatan.length > 0
          ? `${sertifikatKegiatan.length} kegiatan`
          : `${sertifikatDocs.length} sertifikat`,
      icon: Award,
    },
  ] as const;

  const activeKegiatanId = sertifikatKegiatan.some((item) => item.id === selectedKegiatanId)
    ? selectedKegiatanId
    : (sertifikatKegiatan[0]?.id ?? "");

  const handleCheckSertifikat = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeKegiatanId) return;

    setCheckingCert(true);
    setCertResult(null);

    try {
      const response = await fetch("/api/sertifikat/cek", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kegiatan_id: activeKegiatanId,
          nama: namaInput,
          nim: nimInput.trim() || null,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        status?: "layak" | "tidak_layak" | "tidak_ditemukan" | "butuh_nim";
        message?: string;
        nama?: string;
        peran?: string;
        catatan_kelayakan?: string | null;
        sertifikat?: SertifikatVerifiedData;
      };

      if (!response.ok || !payload.ok || !payload.status) {
        setCertResult({
          status: "error",
          message: payload.message ?? "Gagal memverifikasi kelayakan sertifikat.",
        });
        return;
      }

      if (payload.status === "layak" && payload.sertifikat) {
        setCertResult({
          status: "layak",
          message: payload.message ?? "Layak menerima sertifikat.",
          sertifikat: payload.sertifikat,
        });
        return;
      }

      if (payload.status === "tidak_layak") {
        setCertResult({
          status: "tidak_layak",
          message:
            payload.message ??
            "Nama Anda terdaftar, namun belum memenuhi syarat kelayakan sertifikat.",
          nama: payload.nama ?? namaInput,
          peran: payload.peran ?? "Peserta",
          catatan_kelayakan: payload.catatan_kelayakan ?? null,
        });
        return;
      }

      if (payload.status === "tidak_ditemukan" || payload.status === "butuh_nim") {
        setCertResult({
          status: payload.status,
          message: payload.message ?? "Silakan periksa kembali data Anda.",
        });
        return;
      }

      setCertResult({
        status: "error",
        message: payload.message ?? "Data sertifikat tidak lengkap.",
      });
    } catch {
      setCertResult({
        status: "error",
        message: "Tidak dapat terhubung ke server verifikasi. Coba beberapa saat lagi.",
      });
    } finally {
      setCheckingCert(false);
    }
  };

  const selectCategory = (cat: HubCategory) => {
    setSelected(cat);
    window.scrollTo({ top: 0 });
  };

  /* Tampilan awal: PageHeaderBand + pilihan kategori (Logo, Dokumen, atau Sertifikat) */
  if (selected === null) {
    return (
      <>
        <PageHeaderBand
          eyebrow="Transparansi & Unduhan"
          title="Pusat Unduhan & Dokumen"
          description={`Pilih dan unduh aset logo resmi, dokumen transparansi, atau sertifikat kegiatan ${siteConfig.organizationName}.`}
        />

        <section data-surface="light" className="bg-paper text-ink section-space">
          <Container>
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-label text-navy-800 font-semibold">
                  Langkah 1 · Pilih Jenis Berkas
                </p>
                <h2 className="text-h2 font-display text-navy-950 font-bold">
                  Mau lihat atau unduh apa hari ini?
                </h2>
                <p className="text-body text-ink-muted max-w-2xl text-sm sm:text-base">
                  Pilih salah satu kategori di bawah ini untuk melihat pratinjau maupun mengunduh
                  berkas resmi BEMU REMA UPI &ldquo;YPTK&rdquo; Padang.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {categories.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => selectCategory(cat.id)}
                      className="group border-line bg-paper-2/60 hover:border-navy-950 hover:bg-paper flex cursor-pointer flex-col justify-between rounded-2xl border p-6 text-left transition-all hover:shadow-sm"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="border-line bg-paper text-navy-950 group-hover:bg-navy-950 group-hover:text-paper flex h-12 w-12 items-center justify-center rounded-xl border transition-colors">
                            <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                          </span>
                          <span className="border-line bg-paper text-navy-800 rounded-full border px-3 py-1 text-xs font-semibold">
                            {cat.count}
                          </span>
                        </div>

                        <h3 className="font-display text-navy-950 mt-5 text-2xl font-bold">
                          {cat.title}
                        </h3>
                        <p className="text-ink-muted mt-2 text-sm leading-relaxed">{cat.desc}</p>
                      </div>

                      <p className="text-navy-950 mt-6 inline-flex items-center text-xs font-semibold tracking-wider uppercase">
                        Lihat &amp; Unduh {cat.title} →
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </Container>
        </section>
      </>
    );
  }

  return (
    <section
      data-surface="light"
      className="bg-paper text-ink min-h-[70vh] pt-28 pb-16 lg:pt-32 lg:pb-20"
    >
      <Container>
        <div className="space-y-8">
          {/* Bar navigasi kembali & pindah cepat antar kategori */}
          <div className="border-line flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="border-line bg-paper text-navy-950 hover:border-navy-800 hover:bg-paper-2 inline-flex min-h-[42px] w-fit cursor-pointer items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Kembali ke Pilihan</span>
            </button>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Kategori berkas">
              {categories.map((cat) => {
                const active = selected === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelected(cat.id)}
                    className={`min-h-[40px] cursor-pointer rounded-xl border px-4 text-xs font-semibold transition-colors ${
                      active
                        ? "border-navy-950 bg-navy-950 text-paper"
                        : "border-line bg-paper text-ink-muted hover:border-navy-800 hover:text-navy-950"
                    }`}
                  >
                    {cat.title} ({cat.count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* KATEGORI 1: LOGO */}
          {selected === "logo" && (
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="font-display text-navy-950 text-2xl font-bold">
                  Logo Resmi Kabinet Samudra Baswara
                </h2>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {builtInCabinetLogos.map((logo) => (
                    <article
                      key={logo.id}
                      className="border-line bg-paper flex flex-col justify-between gap-5 rounded-2xl border p-5 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-4">
                        <div className="border-line bg-paper-2 relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border p-2">
                          <Image
                            src={logo.url}
                            alt={logo.title}
                            width={80}
                            height={80}
                            unoptimized
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="bg-navy-100 text-navy-950 rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                            {logo.formatLabel}
                          </span>
                          <h3 className="font-display text-navy-950 mt-1.5 text-base font-bold">
                            {logo.title}
                          </h3>
                          <p className="text-ink-muted mt-0.5 text-xs">{logo.subtitle}</p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <a
                          href={logo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="border-line text-navy-950 hover:border-navy-800 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          <span>Lihat</span>
                        </a>
                        <a
                          href={logo.url}
                          download={logo.downloadName}
                          className="bg-navy-950 text-paper hover:bg-gold-500 hover:text-navy-950 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors"
                        >
                          <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          <span>Unduh</span>
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              {(kementerianLogos.length > 0 || logoDocs.length > 0) && (
                <div className="space-y-4">
                  <h2 className="font-display text-navy-950 text-2xl font-bold">
                    Logo Kementerian &amp; Aset Tambahan
                  </h2>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {kementerianLogos.map((kem) => (
                      <article
                        key={kem.id}
                        className="border-line bg-paper flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-4">
                          <div className="border-line bg-paper-2 relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border p-2">
                            <Image
                              src={kem.logo_url}
                              alt={`Logo ${kem.nama}`}
                              width={64}
                              height={64}
                              unoptimized
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-display text-navy-950 text-base font-bold">
                              {kem.nama}
                            </h3>
                            {kem.singkatan && (
                              <p className="text-ink-muted mt-0.5 text-xs">{kem.singkatan}</p>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <a
                            href={kem.logo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="border-line text-navy-950 hover:border-navy-800 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors"
                          >
                            <Eye className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                            <span>Lihat</span>
                          </a>
                          <a
                            href={kem.logo_url}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-navy-950 text-paper hover:bg-gold-500 hover:text-navy-950 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors"
                          >
                            <Download
                              className="h-3.5 w-3.5"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            <span>Unduh</span>
                          </a>
                        </div>
                      </article>
                    ))}

                    {logoDocs.map((doc) => (
                      <article
                        key={doc.id}
                        className="border-line bg-paper flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-4">
                          <div className="border-line bg-paper-2 relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border p-2">
                            {isImageUrl(doc.berkas_url) ? (
                              <Image
                                src={doc.berkas_url}
                                alt={doc.judul}
                                width={64}
                                height={64}
                                unoptimized
                                className="h-full w-full object-contain"
                              />
                            ) : (
                              <Shapes className="text-navy-800 h-6 w-6" aria-hidden="true" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-ink-muted text-xs">
                              {getFileExtensionLabel(doc.berkas_url)} ·{" "}
                              {formatFileSizeKB(doc.ukuran_kb)}
                            </p>
                            <h3 className="font-display text-navy-950 mt-0.5 text-base font-bold">
                              {doc.judul}
                            </h3>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <a
                            href={doc.berkas_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="border-line text-navy-950 hover:border-navy-800 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors"
                          >
                            <Eye className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                            <span>Lihat</span>
                          </a>
                          <a
                            href={doc.berkas_url}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-navy-950 text-paper hover:bg-gold-500 hover:text-navy-950 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors"
                          >
                            <Download
                              className="h-3.5 w-3.5"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            <span>Unduh</span>
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* KATEGORI 2: DOKUMEN */}
          {selected === "dokumen" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-navy-950 text-2xl font-bold">Dokumen Publik</h2>
                <p className="text-ink-muted mt-1 text-sm">
                  Arsip AD/ART, surat keputusan, laporan kegiatan, dan berkas transparansi resmi.
                </p>
              </div>

              {dokumenDocs.length === 0 ? (
                <Placeholder
                  text="[ISI: unggah dokumen publik (AD/ART, SK, laporan) melalui Dashboard Admin (/admin/dokumen)]"
                  variant="block"
                  surface="light"
                />
              ) : (
                <div className="space-y-3">
                  {dokumenDocs.map((doc) => (
                    <article
                      key={doc.id}
                      className="border-line bg-paper flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-4">
                        <div className="border-line bg-paper-2 text-navy-800 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border">
                          <FileText className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                        </div>
                        <div>
                          <div className="text-ink-muted flex flex-wrap items-center gap-2 text-xs uppercase">
                            <span className="text-navy-800 font-semibold">{doc.kategori}</span>
                            <span>·</span>
                            <time dateTime={doc.tanggal}>
                              {formatTanggalIndonesia(doc.tanggal)}
                            </time>
                            <span>·</span>
                            <span>
                              {getFileExtensionLabel(doc.berkas_url)}{" "}
                              {formatFileSizeKB(doc.ukuran_kb)}
                            </span>
                          </div>
                          <h3 className="font-display text-navy-950 mt-1 text-lg font-bold">
                            {doc.judul}
                          </h3>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <a
                          href={doc.berkas_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="border-line text-navy-950 hover:border-navy-800 inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-4 text-xs font-semibold transition-colors"
                        >
                          <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                          <span>Lihat</span>
                        </a>
                        <a
                          href={doc.berkas_url}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-navy-950 text-paper hover:bg-gold-500 hover:text-navy-950 inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition-colors"
                        >
                          <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                          <span>Unduh</span>
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* KATEGORI 3: SERTIFIKAT */}
          {selected === "sertifikat" && (
            <div className="space-y-8">
              <div>
                <h2 className="font-display text-navy-950 text-2xl font-bold">
                  Verifikasi Kelayakan &amp; Cetak E-Sertifikat
                </h2>
                <p className="text-ink-muted mt-1 text-sm">
                  Pilih kegiatan yang diikuti (contoh: HIRM), lalu masukkan nama lengkap Anda untuk
                  mengecek kelayakan dan mencetak sertifikat resmi.
                </p>
              </div>

              {sertifikatKegiatan.length === 0 ? (
                <Placeholder
                  text="[ISI: belum ada kegiatan e-sertifikat yang dibuka. Pengurus dapat menambahkan kegiatan dan daftar peserta yang layak di /admin/sertifikat.]"
                  variant="block"
                  surface="light"
                />
              ) : (
                <form
                  onSubmit={handleCheckSertifikat}
                  className="border-line bg-paper-2/70 space-y-6 rounded-2xl border p-5 sm:p-7"
                >
                  {/* Langkah 1: Pilih Kegiatan */}
                  <div className="space-y-3">
                    <label
                      htmlFor="sertifikat-kegiatan-select"
                      className="text-label text-navy-800 block font-semibold"
                    >
                      1. Pilih Kegiatan
                    </label>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {sertifikatKegiatan.map((keg) => {
                        const active = keg.id === activeKegiatanId;
                        return (
                          <button
                            key={keg.id}
                            type="button"
                            onClick={() => {
                              setSelectedKegiatanId(keg.id);
                              setCertResult(null);
                            }}
                            aria-pressed={active}
                            className={`cursor-pointer rounded-xl border p-4 text-left transition-all ${
                              active
                                ? "border-navy-950 bg-navy-950 text-paper shadow-xs"
                                : "border-line bg-paper text-ink hover:border-navy-800"
                            }`}
                          >
                            <p
                              className={`text-[11px] font-semibold tracking-wider uppercase ${
                                active ? "text-gold-400" : "text-ink-muted"
                              }`}
                            >
                              {formatTanggalIndonesia(keg.tanggal)}
                            </p>
                            <p
                              className={`font-display mt-1 text-base font-bold ${
                                active ? "text-paper" : "text-navy-950"
                              }`}
                            >
                              {keg.nama}
                            </p>
                            {keg.tema && (
                              <p
                                className={`mt-1 line-clamp-1 text-xs ${
                                  active ? "text-paper/80" : "text-ink-muted"
                                }`}
                              >
                                {keg.tema}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <select
                      id="sertifikat-kegiatan-select"
                      value={activeKegiatanId}
                      onChange={(e) => {
                        setSelectedKegiatanId(e.target.value);
                        setCertResult(null);
                      }}
                      className="sr-only"
                      aria-label="Pilih kegiatan sertifikat"
                    >
                      {sertifikatKegiatan.map((keg) => (
                        <option key={keg.id} value={keg.id}>
                          {keg.nama} ({formatTanggalIndonesia(keg.tanggal)})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Langkah 2: Masukkan Nama (& NIM Opsional) */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                    <div className="sm:col-span-7">
                      <label
                        htmlFor="sertifikat-nama"
                        className="text-label text-navy-800 block font-semibold"
                      >
                        2. Masukkan Nama Lengkap
                      </label>
                      <input
                        id="sertifikat-nama"
                        type="text"
                        required
                        value={namaInput}
                        onChange={(e) => {
                          setNamaInput(e.target.value);
                          setCertResult(null);
                        }}
                        placeholder="Contoh: Ahmad Fauzan"
                        className="border-line bg-paper text-ink focus:border-navy-800 mt-1.5 min-h-[46px] w-full rounded-xl border px-4 py-2.5 text-sm focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-5">
                      <label
                        htmlFor="sertifikat-nim"
                        className="text-label text-navy-800 block font-semibold"
                      >
                        NIM{" "}
                        <span className="text-ink-muted font-normal">
                          (opsional / jika nama sama)
                        </span>
                      </label>
                      <input
                        id="sertifikat-nim"
                        type="text"
                        value={nimInput}
                        onChange={(e) => {
                          setNimInput(e.target.value);
                          setCertResult(null);
                        }}
                        placeholder="Contoh: 23101152610001"
                        className={`bg-paper text-ink focus:border-navy-800 mt-1.5 min-h-[46px] w-full rounded-xl border px-4 py-2.5 text-sm focus:outline-none ${
                          certResult?.status === "butuh_nim"
                            ? "border-navy-950 ring-gold-500/40 ring-2"
                            : "border-line"
                        }`}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-ink-muted text-xs">
                      Sistem akan memeriksa kelayakan Anda pada daftar peserta resmi sebelum
                      mencetak e-sertifikat.
                    </p>
                    <button
                      type="submit"
                      disabled={checkingCert || !activeKegiatanId}
                      className="bg-navy-950 text-paper hover:bg-gold-500 hover:text-navy-950 inline-flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-6 text-xs font-semibold tracking-wider uppercase transition-colors disabled:opacity-60"
                    >
                      <Search className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      <span>
                        {checkingCert
                          ? "Memeriksa Kelayakan..."
                          : "Cek Kelayakan & Cetak Sertifikat"}
                      </span>
                    </button>
                  </div>
                </form>
              )}

              {/* Hasil Verifikasi */}
              {certResult && certResult.status === "layak" && (
                <SertifikatTemplatePreview sertifikat={certResult.sertifikat} />
              )}

              {certResult && certResult.status === "tidak_layak" && (
                <div
                  role="status"
                  className="border-navy-950/30 bg-gold-100 text-navy-950 flex items-start gap-3.5 rounded-2xl border p-5"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.75} />
                  <div className="space-y-1 text-sm">
                    <p className="font-display text-base font-bold">
                      Belum Memenuhi Syarat Kelayakan Sertifikat
                    </p>
                    <p>
                      Peserta atas nama <strong>{certResult.nama}</strong> ({certResult.peran})
                      terdaftar pada kegiatan ini, namun statusnya belum dinyatakan layak untuk
                      mencetak sertifikat.
                    </p>
                    {certResult.catatan_kelayakan && (
                      <p className="border-navy-950/20 mt-2 border-t pt-2 text-xs font-medium">
                        Catatan Panitia: {certResult.catatan_kelayakan}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {certResult &&
                (certResult.status === "tidak_ditemukan" ||
                  certResult.status === "butuh_nim" ||
                  certResult.status === "error") && (
                  <div
                    role="status"
                    className={`flex items-start gap-3.5 rounded-2xl border p-5 text-sm ${
                      certResult.status === "butuh_nim"
                        ? "border-navy-950/30 bg-gold-100 text-navy-950"
                        : "border-line bg-paper-2 text-navy-950"
                    }`}
                  >
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.75} />
                    <p>{certResult.message}</p>
                  </div>
                )}

              {/* Arsip berkas PDF/gambar sertifikat tambahan jika pengurus mengunggahnya via /admin/dokumen */}
              {sertifikatDocs.length > 0 && (
                <div className="border-line space-y-4 border-t pt-8">
                  <div>
                    <h3 className="font-display text-navy-950 text-lg font-bold">
                      Arsip Berkas Sertifikat Tambahan ({sertifikatDocs.length})
                    </h3>
                    <p className="text-ink-muted text-xs">
                      Berkas sertifikat kolektif atau lampiran PDF yang diunggah terpisah oleh
                      pengurus.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {sertifikatDocs.map((cert) => (
                      <article
                        key={cert.id}
                        className="border-line bg-paper flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-start gap-4">
                          <div className="border-line bg-paper-2 text-navy-800 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border">
                            <Award className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                          </div>
                          <div>
                            <div className="text-ink-muted flex flex-wrap items-center gap-2 text-xs uppercase">
                              <span className="text-navy-800 font-semibold">Sertifikat</span>
                              <span>·</span>
                              <time dateTime={cert.tanggal}>
                                {formatTanggalIndonesia(cert.tanggal)}
                              </time>
                              <span>·</span>
                              <span>
                                {getFileExtensionLabel(cert.berkas_url)}{" "}
                                {formatFileSizeKB(cert.ukuran_kb)}
                              </span>
                            </div>
                            <h4 className="font-display text-navy-950 mt-1 text-lg font-bold">
                              {cert.judul}
                            </h4>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <a
                            href={cert.berkas_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="border-line text-navy-950 hover:border-navy-800 inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-4 text-xs font-semibold transition-colors"
                          >
                            <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            <span>Lihat</span>
                          </a>
                          <a
                            href={cert.berkas_url}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-navy-950 text-paper hover:bg-gold-500 hover:text-navy-950 inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition-colors"
                          >
                            <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            <span>Unduh</span>
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
