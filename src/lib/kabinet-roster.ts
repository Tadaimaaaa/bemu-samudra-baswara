import type { Pengurus } from "@/lib/content-schemas";

function uuidFromIndex(index: number): string {
  return `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`;
}

export function normalizePengurusName(nama: string): string {
  return nama.trim().replace(/\s+/g, " ").toLowerCase();
}

export const DEFAULT_KABINET_ROSTER: readonly Pengurus[] = [
  // Jajaran Kepresidenan (4 baris: 2-2-2-2 berdasarkan urutan)
  {
    id: uuidFromIndex(1),
    slug: "gilang-samudra",
    nama: "Gilang Samudra",
    jabatan: "Presiden Mahasiswa",
    kementerian: null,
    is_pimpinan: true,
    foto_url: null,
    urutan: 1,
  },
  {
    id: uuidFromIndex(2),
    slug: "raditya-al-qardhawi",
    nama: "Raditya Al Qardhawi",
    jabatan: "Wakil Presiden Mahasiswa",
    kementerian: null,
    is_pimpinan: true,
    foto_url: null,
    urutan: 1,
  },
  {
    id: uuidFromIndex(3),
    slug: "nugi-arya",
    nama: "Nugi Arya",
    jabatan: "Sekretaris Negara",
    kementerian: null,
    is_pimpinan: true,
    foto_url: null,
    urutan: 2,
  },
  {
    id: uuidFromIndex(4),
    slug: "jihan-alzahari-athira",
    nama: "Jihan Alzahari Athira",
    jabatan: "Wakil Sekretaris Negara",
    kementerian: null,
    is_pimpinan: true,
    foto_url: null,
    urutan: 2,
  },
  {
    id: uuidFromIndex(5),
    slug: "novhelena-dharma-nindra",
    nama: "Novhelena Dharma Nindra",
    jabatan: "Sekretaris Kabinet",
    kementerian: null,
    is_pimpinan: true,
    foto_url: null,
    urutan: 3,
  },
  {
    id: uuidFromIndex(6),
    slug: "ririn-amliyanti",
    nama: "Ririn Amliyanti",
    jabatan: "Wakil Sekretaris Kabinet",
    kementerian: null,
    is_pimpinan: true,
    foto_url: null,
    urutan: 3,
  },
  {
    id: uuidFromIndex(7),
    slug: "zikri-syauki",
    nama: "Zikri Syauki",
    jabatan: "Menteri Koordinator Pergerakan",
    kementerian: null,
    is_pimpinan: true,
    foto_url: null,
    urutan: 4,
  },
  {
    id: uuidFromIndex(8),
    slug: "farras-amar-zaim-fasha-khoeroni",
    nama: "Farras Amar Zaim Fasha Khoeroni",
    jabatan: "Menteri Koordinator Pemberdayaan",
    kementerian: null,
    is_pimpinan: true,
    foto_url: null,
    urutan: 4,
  },

  // Kementerian PSDM (4)
  {
    id: uuidFromIndex(9),
    slug: "yafetrisman-daeli",
    nama: "Yafetrisman Daeli",
    jabatan: "Menteri PSDM",
    kementerian: "Kementerian PSDM",
    is_pimpinan: false,
    foto_url: null,
    urutan: 101,
  },
  {
    id: uuidFromIndex(10),
    slug: "zyhan-hayuni",
    nama: "Zyhan Hayuni",
    jabatan: "Sekretaris Kementerian PSDM",
    kementerian: "Kementerian PSDM",
    is_pimpinan: false,
    foto_url: null,
    urutan: 102,
  },
  {
    id: uuidFromIndex(11),
    slug: "mikel-ramadhan",
    nama: "Mikel Ramadhan",
    jabatan: "Staff Kementerian PSDM",
    kementerian: "Kementerian PSDM",
    is_pimpinan: false,
    foto_url: null,
    urutan: 103,
  },
  {
    id: uuidFromIndex(12),
    slug: "siti-nur-aidha",
    nama: "Siti Nur Aidha",
    jabatan: "Staff Kementerian PSDM",
    kementerian: "Kementerian PSDM",
    is_pimpinan: false,
    foto_url: null,
    urutan: 104,
  },

  // Kementerian Luar Negeri (2)
  {
    id: uuidFromIndex(13),
    slug: "anggito-abimanyu",
    nama: "Anggito Abimanyu",
    jabatan: "Menteri Luar Negeri",
    kementerian: "Kementerian Luar Negeri",
    is_pimpinan: false,
    foto_url: null,
    urutan: 201,
  },
  {
    id: uuidFromIndex(14),
    slug: "puspita-ningrum",
    nama: "Puspita Ningrum",
    jabatan: "Sekretaris Kementerian Luar Negeri",
    kementerian: "Kementerian Luar Negeri",
    is_pimpinan: false,
    foto_url: null,
    urutan: 202,
  },

  // Kementerian Komunikasi dan Informasi (4)
  {
    id: uuidFromIndex(15),
    slug: "m-radhitia",
    nama: "M. Radhitia",
    jabatan: "Menteri Komunikasi dan Informasi",
    kementerian: "Kementerian Komunikasi dan Informasi",
    is_pimpinan: false,
    foto_url: null,
    urutan: 301,
  },
  {
    id: uuidFromIndex(16),
    slug: "fira-andwita-putri",
    nama: "Fira Andwita Putri",
    jabatan: "Sekretaris Kementerian Komunikasi dan Informasi",
    kementerian: "Kementerian Komunikasi dan Informasi",
    is_pimpinan: false,
    foto_url: null,
    urutan: 302,
  },
  {
    id: uuidFromIndex(17),
    slug: "okta-khairul-ramadhan",
    nama: "Okta Khairul Ramadhan",
    jabatan: "Staff Kementerian Komunikasi dan Informasi",
    kementerian: "Kementerian Komunikasi dan Informasi",
    is_pimpinan: false,
    foto_url: null,
    urutan: 303,
  },
  {
    id: uuidFromIndex(18),
    slug: "ridho-ramadhan",
    nama: "Ridho Ramadhan",
    jabatan: "Staff Kementerian Komunikasi dan Informasi",
    kementerian: "Kementerian Komunikasi dan Informasi",
    is_pimpinan: false,
    foto_url: null,
    urutan: 304,
  },

  // Kementerian Dalam Negeri (6)
  {
    id: uuidFromIndex(19),
    slug: "fauzan-suherman",
    nama: "Fauzan Suherman",
    jabatan: "Menteri Dalam Negeri",
    kementerian: "Kementerian Dalam Negeri",
    is_pimpinan: false,
    foto_url: null,
    urutan: 401,
  },
  {
    id: uuidFromIndex(20),
    slug: "refina-laila-safitri",
    nama: "Refina Laila Safitri",
    jabatan: "Sekretaris Kementerian Dalam Negeri",
    kementerian: "Kementerian Dalam Negeri",
    is_pimpinan: false,
    foto_url: null,
    urutan: 402,
  },
  {
    id: uuidFromIndex(21),
    slug: "aviro-milliano",
    nama: "Aviro Milliano",
    jabatan: "Staff Kementerian Dalam Negeri",
    kementerian: "Kementerian Dalam Negeri",
    is_pimpinan: false,
    foto_url: null,
    urutan: 403,
  },
  {
    id: uuidFromIndex(22),
    slug: "abil-ali-faris",
    nama: "Abil Ali Faris",
    jabatan: "Staff Kementerian Dalam Negeri",
    kementerian: "Kementerian Dalam Negeri",
    is_pimpinan: false,
    foto_url: null,
    urutan: 404,
  },
  {
    id: uuidFromIndex(23),
    slug: "al-wahyu-nurmansyah",
    nama: "Al Wahyu Nurmansyah",
    jabatan: "Staff Kementerian Dalam Negeri",
    kementerian: "Kementerian Dalam Negeri",
    is_pimpinan: false,
    foto_url: null,
    urutan: 405,
  },
  {
    id: uuidFromIndex(24),
    slug: "muthia-firstry-mayhapdi",
    nama: "Muthia Firstry Mayhapdi",
    jabatan: "Staff Kementerian Dalam Negeri",
    kementerian: "Kementerian Dalam Negeri",
    is_pimpinan: false,
    foto_url: null,
    urutan: 406,
  },

  // Kementerian Pergerakan Perempuan (2)
  {
    id: uuidFromIndex(25),
    slug: "selvi-yosi-sagita",
    nama: "Selvi Yosi Sagita",
    jabatan: "Menteri Pergerakan Perempuan",
    kementerian: "Kementerian Pergerakan Perempuan",
    is_pimpinan: false,
    foto_url: null,
    urutan: 501,
  },
  {
    id: uuidFromIndex(26),
    slug: "najwatul-khairunisa",
    nama: "Najwatul Khairunisa",
    jabatan: "Sekretaris Kementerian Pergerakan Perempuan",
    kementerian: "Kementerian Pergerakan Perempuan",
    is_pimpinan: false,
    foto_url: null,
    urutan: 502,
  },

  // Kementerian Pendidikan dan Kebudayaan (6)
  {
    id: uuidFromIndex(27),
    slug: "muhammad-arif-febrianto",
    nama: "Muhammad Arif Febrianto",
    jabatan: "Menteri Pendidikan dan Kebudayaan",
    kementerian: "Kementerian Pendidikan dan Kebudayaan",
    is_pimpinan: false,
    foto_url: null,
    urutan: 601,
  },
  {
    id: uuidFromIndex(28),
    slug: "agra-ardianata",
    nama: "Agra Ardianata",
    jabatan: "Sekretaris Kementerian Pendidikan dan Kebudayaan",
    kementerian: "Kementerian Pendidikan dan Kebudayaan",
    is_pimpinan: false,
    foto_url: null,
    urutan: 602,
  },
  {
    id: uuidFromIndex(29),
    slug: "anjelie-febrina-haldi",
    nama: "Anjelie Febrina Haldi",
    jabatan: "Staff Kementerian Pendidikan dan Kebudayaan",
    kementerian: "Kementerian Pendidikan dan Kebudayaan",
    is_pimpinan: false,
    foto_url: null,
    urutan: 603,
  },
  {
    id: uuidFromIndex(30),
    slug: "amri-ainul-hidayah",
    nama: "Amri Ainul Hidayah",
    jabatan: "Staff Kementerian Pendidikan dan Kebudayaan",
    kementerian: "Kementerian Pendidikan dan Kebudayaan",
    is_pimpinan: false,
    foto_url: null,
    urutan: 604,
  },
  {
    id: uuidFromIndex(31),
    slug: "giva-aprilia-putri",
    nama: "Giva Aprilia Putri",
    jabatan: "Staff Kementerian Pendidikan dan Kebudayaan",
    kementerian: "Kementerian Pendidikan dan Kebudayaan",
    is_pimpinan: false,
    foto_url: null,
    urutan: 605,
  },
  {
    id: uuidFromIndex(32),
    slug: "ahmad-yusuf",
    nama: "Ahmad Yusuf",
    jabatan: "Staff Kementerian Pendidikan dan Kebudayaan",
    kementerian: "Kementerian Pendidikan dan Kebudayaan",
    is_pimpinan: false,
    foto_url: null,
    urutan: 606,
  },

  // Kementerian Keuangan (3)
  {
    id: uuidFromIndex(33),
    slug: "latifah-dwi-kurnia",
    nama: "Latifah Dwi Kurnia",
    jabatan: "Menteri Keuangan",
    kementerian: "Kementerian Keuangan",
    is_pimpinan: false,
    foto_url: null,
    urutan: 701,
  },
  {
    id: uuidFromIndex(34),
    slug: "putri-nabila",
    nama: "Putri Nabila",
    jabatan: "Sekretaris Kementerian Keuangan",
    kementerian: "Kementerian Keuangan",
    is_pimpinan: false,
    foto_url: null,
    urutan: 702,
  },
  {
    id: uuidFromIndex(35),
    slug: "mutiara-permata-hati",
    nama: "Mutiara Permata Hati",
    jabatan: "Staff Kementerian Keuangan",
    kementerian: "Kementerian Keuangan",
    is_pimpinan: false,
    foto_url: null,
    urutan: 703,
  },

  // Kementerian Kajian dan Aksi Strategis (2)
  {
    id: uuidFromIndex(36),
    slug: "rahmat-fajar-fitrian",
    nama: "Rahmat Fajar Fitrian",
    jabatan: "Menteri Kajian dan Aksi Strategis",
    kementerian: "Kementerian Kajian dan Aksi Strategis",
    is_pimpinan: false,
    foto_url: null,
    urutan: 801,
  },
  {
    id: uuidFromIndex(37),
    slug: "shalsabila-putri-yovanda",
    nama: "Shalsabila Putri Yovanda",
    jabatan: "Sekretaris Kementerian Kajian dan Aksi Strategis",
    kementerian: "Kementerian Kajian dan Aksi Strategis",
    is_pimpinan: false,
    foto_url: null,
    urutan: 802,
  },

  // Kementerian Teknologi (3)
  {
    id: uuidFromIndex(38),
    slug: "ahlazzikri-azamuddin",
    nama: "Ahlazzikri Azamuddin",
    jabatan: "Menteri Teknologi",
    kementerian: "Kementerian Teknologi",
    is_pimpinan: false,
    foto_url: null,
    urutan: 901,
  },
  {
    id: uuidFromIndex(39),
    slug: "wahyu-rahman-syah-fery",
    nama: "Wahyu Rahman Syah Fery",
    jabatan: "Sekretaris Kementerian Teknologi",
    kementerian: "Kementerian Teknologi",
    is_pimpinan: false,
    foto_url: null,
    urutan: 902,
  },
  {
    id: uuidFromIndex(40),
    slug: "alvino-candra",
    nama: "Alvino Candra",
    jabatan: "Staff Kementerian Teknologi",
    kementerian: "Kementerian Teknologi",
    is_pimpinan: false,
    foto_url: null,
    urutan: 903,
  },
];

/**
 * Menggabungkan data pengurus dari database Supabase dengan daftar resmi 40 pengurus kabinet
 * agar seluruh anggota tampil langsung di website tanpa menghilangkan foto/suntingan di database.
 */
export function mergeWithDefaultKabinetRoster(dbRows: readonly Pengurus[]): Pengurus[] {
  const existingNames = new Set(dbRows.map((row) => normalizePengurusName(row.nama)));
  const merged: Pengurus[] = [...dbRows];

  for (const member of DEFAULT_KABINET_ROSTER) {
    if (!existingNames.has(normalizePengurusName(member.nama))) {
      merged.push(member);
    }
  }

  return merged.sort((a, b) => {
    if (a.urutan !== b.urutan) return a.urutan - b.urutan;
    return a.nama.localeCompare(b.nama, "id");
  });
}
