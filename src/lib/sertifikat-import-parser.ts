import * as XLSX from "xlsx";
import { getDocumentProxy } from "unpdf";

export const MAX_IMPORT_FILE_BYTES = 10 * 1024 * 1024;

export interface ParsedRecipientFileResult {
  readonly names: string[];
  readonly sourceType: "excel" | "csv" | "pdf";
  readonly detectedLabel: string;
}

interface PdfRawItem {
  str: string;
  x: number;
  y: number;
  width: number;
}

interface PdfCell {
  text: string;
  xStart: number;
  xEnd: number;
}

interface PdfRow {
  pageNumber: number;
  y: number;
  cells: PdfCell[];
}

const NAME_HEADER_PATTERN =
  /^(nama(\s+(lengkap|mahasiswa|peserta|penerima|anggota))?|full\s*name|name)$/i;

const EXACT_NON_NAME_WORDS = new Set([
  "no",
  "no.",
  "nomor",
  "nama",
  "nama lengkap",
  "nama mahasiswa",
  "nama peserta",
  "nama penerima",
  "nama anggota",
  "full name",
  "name",
  "nim",
  "npm",
  "bp",
  "nobp",
  "no bp",
  "prodi",
  "program studi",
  "jurusan",
  "fakultas",
  "kelas",
  "angkatan",
  "jabatan",
  "kementerian",
  "divisi",
  "peran",
  "status",
  "ket",
  "keterangan",
  "paraf",
  "ttd",
  "tanda tangan",
  "kehadiran",
  "absensi",
  "presensi",
  "total",
  "jumlah",
  "halaman",
  "page",
  "peserta",
  "panitia",
  "layak",
  "tidak layak",
  "email",
  "no hp",
  "no. hp",
  "whatsapp",
  "telepon",
  "kontak",
]);

const NON_NAME_PHRASE_SUBSTRINGS = [
  "daftar peserta",
  "daftar hadir",
  "daftar nama",
  "daftar kabinet",
  "rekap absensi",
  "bemu rema",
  "universitas putra indonesia",
  "upi yptk",
  "kabinet samudra",
  "padang,",
  "mengetahui",
  "presiden mahasiswa",
  "ketua pelaksana",
  "wakil rektor",
  "sekretaris umum",
];

function cleanCandidateName(raw: string): string {
  return raw
    .replace(/^(?:\d+[.)]\s*|[-•*]\s*)/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isLikelyPersonName(value: string): boolean {
  if (value.length < 2 || value.length > 120) return false;
  if (!/[a-zA-ZÀ-ÿ]/.test(value)) return false;
  if (/^\d+$/.test(value)) return false;
  if (/@|https?:\/\/|www\./i.test(value)) return false;
  if (/^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(value)) return false;

  const digitsCount = (value.match(/\d/g) ?? []).length;
  const lettersCount = (value.match(/[a-zA-ZÀ-ÿ]/g) ?? []).length;
  if (digitsCount > lettersCount) return false;

  const normalized = value.toLowerCase().replace(/\s+/g, " ").trim();
  if (EXACT_NON_NAME_WORDS.has(normalized)) return false;

  for (const phrase of NON_NAME_PHRASE_SUBSTRINGS) {
    if (normalized.includes(phrase)) return false;
  }

  return true;
}

function dedupeNames(rawList: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of rawList) {
    const cleaned = cleanCandidateName(item);
    if (!isLikelyPersonName(cleaned)) continue;
    const key = cleaned.toLowerCase().replace(/\s+/g, " ").trim();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
  }

  return result;
}

function parseSpreadsheetNames(
  buffer: Buffer,
  sourceType: "excel" | "csv"
): ParsedRecipientFileResult {
  const workbook = XLSX.read(buffer, { type: "buffer" });

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;

    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: "",
      blankrows: false,
    });

    if (rows.length === 0) continue;

    let headerRowIdx = -1;
    let nameColIdx = -1;
    let headerLabel = "";

    const headerScanLimit = Math.min(15, rows.length);
    for (let r = 0; r < headerScanLimit; r++) {
      const row = rows[r] ?? [];
      for (let c = 0; c < row.length; c++) {
        const cellText = String(row[c] ?? "")
          .replace(/\s+/g, " ")
          .trim();
        if (NAME_HEADER_PATTERN.test(cellText)) {
          headerRowIdx = r;
          nameColIdx = c;
          headerLabel = cellText;
          break;
        }
      }
      if (nameColIdx !== -1) break;
    }

    if (nameColIdx !== -1) {
      const rawCandidates: string[] = [];
      for (let r = headerRowIdx + 1; r < rows.length; r++) {
        const row = rows[r] ?? [];
        const cellVal = String(row[nameColIdx] ?? "").trim();
        if (cellVal) rawCandidates.push(cellVal);
      }

      const names = dedupeNames(rawCandidates);
      if (names.length > 0) {
        return {
          names,
          sourceType,
          detectedLabel: `Sheet "${sheetName}" · kolom "${headerLabel}"`,
        };
      }
    }

    // Fallback: cari kolom dengan jumlah kandidat nama orang terbanyak
    const maxCols = rows.reduce((acc, row) => Math.max(acc, row.length), 0);
    let bestCol = -1;
    let bestNames: string[] = [];

    for (let c = 0; c < maxCols; c++) {
      const colCandidates: string[] = [];
      for (const row of rows) {
        const cellVal = String(row[c] ?? "").trim();
        if (cellVal) colCandidates.push(cellVal);
      }
      const valid = dedupeNames(colCandidates);
      if (valid.length > bestNames.length) {
        bestNames = valid;
        bestCol = c;
      }
    }

    if (bestCol !== -1 && bestNames.length > 0) {
      return {
        names: bestNames,
        sourceType,
        detectedLabel: `Sheet "${sheetName}" · kolom ke-${bestCol + 1}`,
      };
    }
  }

  return {
    names: [],
    sourceType,
    detectedLabel: sourceType === "csv" ? "CSV" : "Excel",
  };
}

function buildVisualRowsFromPageItems(pageNumber: number, rawItems: PdfRawItem[]): PdfRow[] {
  const rowBuckets: Array<{ y: number; items: PdfRawItem[] }> = [];

  const sortedByY = [...rawItems].sort((a, b) => b.y - a.y || a.x - b.x);
  for (const item of sortedByY) {
    const existingBucket = rowBuckets.find((bucket) => Math.abs(bucket.y - item.y) <= 3.5);
    if (existingBucket) {
      existingBucket.items.push(item);
    } else {
      rowBuckets.push({ y: item.y, items: [item] });
    }
  }

  rowBuckets.sort((a, b) => b.y - a.y);

  const rows: PdfRow[] = [];
  for (const bucket of rowBuckets) {
    const ordered = [...bucket.items].sort((a, b) => a.x - b.x);
    const cells: PdfCell[] = [];

    for (const item of ordered) {
      const text = item.str.trim();
      if (!text) continue;

      const xStart = item.x;
      const xEnd = item.x + Math.max(item.width, text.length * 4);
      const prev = cells[cells.length - 1];

      if (prev && xStart - prev.xEnd < 10) {
        prev.text = `${prev.text} ${text}`.replace(/\s+/g, " ").trim();
        prev.xEnd = Math.max(prev.xEnd, xEnd);
      } else {
        cells.push({ text, xStart, xEnd });
      }
    }

    if (cells.length > 0) {
      rows.push({ pageNumber, y: bucket.y, cells });
    }
  }

  return rows;
}

function isSkippablePdfCell(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return true;
  if (/^\d{1,4}[.)]?$/.test(trimmed)) return true;
  if (/^\d{6,}$/.test(trimmed)) return true;
  if (/^[A-Z0-9/-]{1,4}$/.test(trimmed)) return true;
  return !isLikelyPersonName(cleanCandidateName(trimmed));
}

async function parsePdfNames(buffer: Buffer): Promise<ParsedRecipientFileResult> {
  const pdf = await getDocumentProxy(new Uint8Array(buffer));

  try {
    const allRows: PdfRow[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const rawItems: PdfRawItem[] = [];

      for (const raw of content.items) {
        if (!("str" in raw) || typeof raw.str !== "string") continue;
        const text = raw.str.trim();
        if (!text) continue;
        const transform = Array.isArray(raw.transform) ? raw.transform : null;
        if (!transform) continue;

        rawItems.push({
          str: raw.str,
          x: Number(transform[4] ?? 0),
          y: Number(transform[5] ?? 0),
          width: typeof raw.width === "number" ? raw.width : 0,
        });
      }

      allRows.push(...buildVisualRowsFromPageItems(pageNumber, rawItems));
    }

    // Cari header kolom "Nama" di baris PDF
    let headerIndex = -1;
    let headerIdxInRow = -1;

    for (let i = 0; i < allRows.length; i++) {
      const row = allRows[i];
      if (!row) continue;

      const idx = row.cells.findIndex((cell) => NAME_HEADER_PATTERN.test(cell.text.trim()));
      if (idx !== -1) {
        headerIndex = i;
        headerIdxInRow = idx;
        break;
      }
    }

    if (headerIndex !== -1 && headerIdxInRow !== -1) {
      const headerRow = allRows[headerIndex]!;
      const headerCells = headerRow.cells;
      const headerCell = headerCells[headerIdxInRow]!;
      const prevHeaderCell = headerCells[headerIdxInRow - 1] ?? null;
      const nextHeaderCell = headerCells[headerIdxInRow + 1] ?? null;

      // Hitung batas horizontal kolom Nama dari baris data yang sejajar (mengatasi header yang rata tengah)
      const alignedRows = allRows
        .slice(headerIndex + 1)
        .filter(
          (row) =>
            row.cells.length === headerCells.length &&
            !row.cells.some((cell) => NAME_HEADER_PATTERN.test(cell.text.trim()))
        );

      let minX: number;
      let maxX: number;

      if (alignedRows.length >= 2) {
        const colStarts = alignedRows.map((row) => row.cells[headerIdxInRow]!.xStart);
        const colEnds = alignedRows.map((row) => row.cells[headerIdxInRow]!.xEnd);
        minX = Math.max(0, Math.min(...colStarts) - 14);
        if (nextHeaderCell) {
          const nextStarts = alignedRows.map((row) => row.cells[headerIdxInRow + 1]!.xStart);
          maxX = Math.min(...nextStarts) - 6;
        } else {
          maxX = Math.max(...colEnds) + 40;
        }
      } else {
        const headerCenter = (headerCell.xStart + headerCell.xEnd) / 2;
        const prevCenter = prevHeaderCell
          ? (prevHeaderCell.xStart + prevHeaderCell.xEnd) / 2
          : Math.max(0, headerCell.xStart - 120);
        const nextCenter = nextHeaderCell
          ? (nextHeaderCell.xStart + nextHeaderCell.xEnd) / 2
          : Number.POSITIVE_INFINITY;

        minX = prevHeaderCell ? (prevCenter + headerCenter) / 2 : prevCenter;
        maxX = nextHeaderCell ? (headerCenter + nextCenter) / 2 : nextCenter;
      }

      const columnEntries: Array<{
        pageNumber: number;
        y: number;
        text: string;
        standalone: boolean;
      }> = [];

      for (let i = headerIndex + 1; i < allRows.length; i++) {
        const row = allRows[i];
        if (!row) continue;

        // Lewati baris header berulang di halaman berikutnya
        if (row.cells.some((cell) => NAME_HEADER_PATTERN.test(cell.text.trim()))) {
          continue;
        }

        const matchedCells = row.cells.filter((cell) => cell.xStart >= minX && cell.xStart < maxX);
        if (matchedCells.length === 0) continue;

        const joined = matchedCells
          .map((cell) => cell.text)
          .join(" ")
          .trim();
        if (!joined) continue;

        const standalone = matchedCells.length === row.cells.length && headerCells.length > 1;
        columnEntries.push({
          pageNumber: row.pageNumber,
          y: row.y,
          text: joined,
          standalone,
        });
      }

      // Gabungkan potongan nama 2 baris dalam sel tabel yang di-wrap secara vertikal
      const columnCandidates: string[] = [];
      for (let i = 0; i < columnEntries.length; i++) {
        const entry = columnEntries[i]!;
        const nextEntry = columnEntries[i + 1];
        if (
          entry.standalone &&
          nextEntry &&
          nextEntry.standalone &&
          nextEntry.pageNumber === entry.pageNumber &&
          entry.y - nextEntry.y <= 18
        ) {
          columnCandidates.push(`${entry.text} ${nextEntry.text}`);
          i += 1;
        } else {
          columnCandidates.push(entry.text);
        }
      }

      const names = dedupeNames(columnCandidates);
      if (names.length > 0) {
        return {
          names,
          sourceType: "pdf",
          detectedLabel: `PDF (${pdf.numPages} halaman) · kolom "${headerCell.text}"`,
        };
      }
    }

    // Fallback: ambil sel kandidat nama dari tiap baris visual PDF
    const fallbackCandidates: string[] = [];
    for (const row of allRows) {
      const validCells = row.cells.filter((cell) => !isSkippablePdfCell(cell.text));
      if (validCells.length === 0) continue;

      // Jika hanya ada sel nomor + 1..2 potongan nama berdekatan, gabungkan atau ambil sel pertama yang valid
      const firstCell = validCells[0];
      if (!firstCell) continue;

      if (
        validCells.length === 2 &&
        validCells[1] &&
        validCells[1].xStart - firstCell.xEnd < 40 &&
        !/\d/.test(validCells[1].text)
      ) {
        fallbackCandidates.push(`${firstCell.text} ${validCells[1].text}`);
      } else {
        fallbackCandidates.push(firstCell.text);
      }
    }

    return {
      names: dedupeNames(fallbackCandidates),
      sourceType: "pdf",
      detectedLabel: `PDF (${pdf.numPages} halaman)`,
    };
  } finally {
    await pdf.cleanup();
  }
}

export async function parseRecipientImportFile(file: File): Promise<ParsedRecipientFileResult> {
  if (file.size === 0) {
    throw new Error("Berkas kosong. Pilih file Excel (.xlsx/.xls/.csv) atau PDF yang berisi data.");
  }

  if (file.size > MAX_IMPORT_FILE_BYTES) {
    throw new Error("Ukuran berkas melebihi batas maksimal 10 MB.");
  }

  const lowerName = file.name.toLowerCase();
  const mime = file.type.toLowerCase();
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (lowerName.endsWith(".pdf") || mime === "application/pdf") {
    return parsePdfNames(buffer);
  }

  if (lowerName.endsWith(".csv") || mime === "text/csv") {
    return parseSpreadsheetNames(buffer, "csv");
  }

  if (
    lowerName.endsWith(".xlsx") ||
    lowerName.endsWith(".xls") ||
    mime === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    mime === "application/vnd.ms-excel"
  ) {
    return parseSpreadsheetNames(buffer, "excel");
  }

  throw new Error("Format berkas tidak didukung. Gunakan file Excel (.xlsx, .xls, .csv) atau PDF.");
}
