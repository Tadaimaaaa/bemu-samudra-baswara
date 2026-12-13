-- Seed Lengkap 40 Pengurus Kabinet Samudra Baswara (2026/2027)
-- Sumber: Daftar Kabinet Samudra Baswara New.pdf
-- Aman dijalankan ulang (idempoten): data yang sudah ada diperbarui tanpa menghapus foto_url.

do $$
declare
  v_row record;
  v_existing_id uuid;
begin
  for v_row in
    select * from (
      values
        -- Jajaran Kepresidenan (4 baris: 2-2-2-2 berdasarkan urutan)
        ('gilang-samudra', 'Gilang Samudra', 'Presiden Mahasiswa', null::text, true, 1),
        ('raditya-al-qardhawi', 'Raditya Al Qardhawi', 'Wakil Presiden Mahasiswa', null::text, true, 1),
        ('nugi-arya', 'Nugi Arya', 'Sekretaris Negara', null::text, true, 2),
        ('jihan-alzahari-athira', 'Jihan Alzahari Athira', 'Wakil Sekretaris Negara', null::text, true, 2),
        ('novhelena-dharma-nindra', 'Novhelena Dharma Nindra', 'Sekretaris Kabinet', null::text, true, 3),
        ('ririn-amliyanti', 'Ririn Amliyanti', 'Wakil Sekretaris Kabinet', null::text, true, 3),
        ('zikri-syauki', 'Zikri Syauki', 'Menteri Koordinator Pergerakan', null::text, true, 4),
        ('farras-amar-zaim-fasha-khoeroni', 'Farras Amar Zaim Fasha Khoeroni', 'Menteri Koordinator Pemberdayaan', null::text, true, 4),

        -- Kementerian PSDM (4)
        ('yafetrisman-daeli', 'Yafetrisman Daeli', 'Menteri PSDM', 'Kementerian PSDM', false, 101),
        ('zyhan-hayuni', 'Zyhan Hayuni', 'Sekretaris Kementerian PSDM', 'Kementerian PSDM', false, 102),
        ('mikel-ramadhan', 'Mikel Ramadhan', 'Staff Kementerian PSDM', 'Kementerian PSDM', false, 103),
        ('siti-nur-aidha', 'Siti Nur Aidha', 'Staff Kementerian PSDM', 'Kementerian PSDM', false, 104),

        -- Kementerian Luar Negeri (2)
        ('anggito-abimanyu', 'Anggito Abimanyu', 'Menteri Luar Negeri', 'Kementerian Luar Negeri', false, 201),
        ('puspita-ningrum', 'Puspita Ningrum', 'Sekretaris Kementerian Luar Negeri', 'Kementerian Luar Negeri', false, 202),

        -- Kementerian Komunikasi dan Informasi (4)
        ('m-radhitia', 'M. Radhitia', 'Menteri Komunikasi dan Informasi', 'Kementerian Komunikasi dan Informasi', false, 301),
        ('fira-andwita-putri', 'Fira Andwita Putri', 'Sekretaris Kementerian Komunikasi dan Informasi', 'Kementerian Komunikasi dan Informasi', false, 302),
        ('okta-khairul-ramadhan', 'Okta Khairul Ramadhan', 'Staff Kementerian Komunikasi dan Informasi', 'Kementerian Komunikasi dan Informasi', false, 303),
        ('ridho-ramadhan', 'Ridho Ramadhan', 'Staff Kementerian Komunikasi dan Informasi', 'Kementerian Komunikasi dan Informasi', false, 304),

        -- Kementerian Dalam Negeri (6)
        ('fauzan-suherman', 'Fauzan Suherman', 'Menteri Dalam Negeri', 'Kementerian Dalam Negeri', false, 401),
        ('refina-laila-safitri', 'Refina Laila Safitri', 'Sekretaris Kementerian Dalam Negeri', 'Kementerian Dalam Negeri', false, 402),
        ('aviro-milliano', 'Aviro Milliano', 'Staff Kementerian Dalam Negeri', 'Kementerian Dalam Negeri', false, 403),
        ('abil-ali-faris', 'Abil Ali Faris', 'Staff Kementerian Dalam Negeri', 'Kementerian Dalam Negeri', false, 404),
        ('al-wahyu-nurmansyah', 'Al Wahyu Nurmansyah', 'Staff Kementerian Dalam Negeri', 'Kementerian Dalam Negeri', false, 405),
        ('muthia-firstry-mayhapdi', 'Muthia Firstry Mayhapdi', 'Staff Kementerian Dalam Negeri', 'Kementerian Dalam Negeri', false, 406),

        -- Kementerian Pergerakan Perempuan (2)
        ('selvi-yosi-sagita', 'Selvi Yosi Sagita', 'Menteri Pergerakan Perempuan', 'Kementerian Pergerakan Perempuan', false, 501),
        ('najwatul-khairunisa', 'Najwatul Khairunisa', 'Sekretaris Kementerian Pergerakan Perempuan', 'Kementerian Pergerakan Perempuan', false, 502),

        -- Kementerian Pendidikan dan Kebudayaan (6)
        ('muhammad-arif-febrianto', 'Muhammad Arif Febrianto', 'Menteri Pendidikan dan Kebudayaan', 'Kementerian Pendidikan dan Kebudayaan', false, 601),
        ('agra-ardianata', 'Agra Ardianata', 'Sekretaris Kementerian Pendidikan dan Kebudayaan', 'Kementerian Pendidikan dan Kebudayaan', false, 602),
        ('anjelie-febrina-haldi', 'Anjelie Febrina Haldi', 'Staff Kementerian Pendidikan dan Kebudayaan', 'Kementerian Pendidikan dan Kebudayaan', false, 603),
        ('amri-ainul-hidayah', 'Amri Ainul Hidayah', 'Staff Kementerian Pendidikan dan Kebudayaan', 'Kementerian Pendidikan dan Kebudayaan', false, 604),
        ('giva-aprilia-putri', 'Giva Aprilia Putri', 'Staff Kementerian Pendidikan dan Kebudayaan', 'Kementerian Pendidikan dan Kebudayaan', false, 605),
        ('ahmad-yusuf', 'Ahmad Yusuf', 'Staff Kementerian Pendidikan dan Kebudayaan', 'Kementerian Pendidikan dan Kebudayaan', false, 606),

        -- Kementerian Keuangan (3)
        ('latifah-dwi-kurnia', 'Latifah Dwi Kurnia', 'Menteri Keuangan', 'Kementerian Keuangan', false, 701),
        ('putri-nabila', 'Putri Nabila', 'Sekretaris Kementerian Keuangan', 'Kementerian Keuangan', false, 702),
        ('mutiara-permata-hati', 'Mutiara Permata Hati', 'Staff Kementerian Keuangan', 'Kementerian Keuangan', false, 703),

        -- Kementerian Kajian dan Aksi Strategis (2)
        ('rahmat-fajar-fitrian', 'Rahmat Fajar Fitrian', 'Menteri Kajian dan Aksi Strategis', 'Kementerian Kajian dan Aksi Strategis', false, 801),
        ('shalsabila-putri-yovanda', 'Shalsabila Putri Yovanda', 'Sekretaris Kementerian Kajian dan Aksi Strategis', 'Kementerian Kajian dan Aksi Strategis', false, 802),

        -- Kementerian Teknologi (3)
        ('ahlazzikri-azamuddin', 'Ahlazzikri Azamuddin', 'Menteri Teknologi', 'Kementerian Teknologi', false, 901),
        ('wahyu-rahman-syah-fery', 'Wahyu Rahman Syah Fery', 'Sekretaris Kementerian Teknologi', 'Kementerian Teknologi', false, 902),
        ('alvino-candra', 'Alvino Candra', 'Staff Kementerian Teknologi', 'Kementerian Teknologi', false, 903)
    ) as t(slug, nama, jabatan, kementerian, is_pimpinan, urutan)
  loop
    select id into v_existing_id
    from public.pengurus
    where lower(trim(nama)) = lower(trim(v_row.nama))
       or slug = v_row.slug
    order by created_at asc
    limit 1;

    if v_existing_id is not null then
      update public.pengurus
      set
        nama = v_row.nama,
        jabatan = v_row.jabatan,
        kementerian = v_row.kementerian,
        is_pimpinan = v_row.is_pimpinan,
        urutan = v_row.urutan,
        updated_at = now()
      where id = v_existing_id;
    else
      insert into public.pengurus (slug, nama, jabatan, kementerian, is_pimpinan, urutan)
      values (v_row.slug, v_row.nama, v_row.jabatan, v_row.kementerian, v_row.is_pimpinan, v_row.urutan);
    end if;
  end loop;
end $$;
