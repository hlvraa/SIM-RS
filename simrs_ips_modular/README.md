# SIMRS IPS — versi modular untuk kerja kelompok

## Struktur dan format kode
File JavaScript dan CSS sudah dirapikan dengan indentasi dan pemisahan blok agar lebih mudah dibaca. Markup HTML yang dirangkai di dalam template string juga dipisah pada batas tag menggunakan line continuation JavaScript, sehingga tidak menambahkan spasi atau baris baru ke tampilan aplikasi. Perubahan ini hanya menyentuh format penulisan; fungsi aplikasi, nama fungsi, data demo, dan alur navigasi tetap dipertahankan.

## Cara menjalankan di VS Code
1. Extract folder `simrs_ips_modular`.
2. Buka folder tersebut di VS Code (`File > Open Folder`).
3. Jalankan `index.html` memakai ekstensi **Live Server** (klik kanan > Open with Live Server).
4. Buat akun lewat `signup.html` (lihat setup Supabase di bawah), lalu masuk di `index.html`.

## Setup Supabase (satu kali, oleh satu orang lalu dibagikan)
1. Buat project di supabase.com, undang anggota kelompok lewat menu Team.
2. Buka **SQL Editor**, jalankan `supabase/schema.sql`, lalu (opsional) `supabase/seed.sql` untuk data contoh.
3. Salin **Project URL** dan **anon public key** (Project Settings > API) ke `js/supabase-config.js`, lalu commit. Anon key aman di-commit karena akses dijaga RLS. **Jangan pernah commit `service_role key`.**
4. Saat development, matikan konfirmasi email di Authentication > Providers > Email supaya akun bisa langsung dipakai.
5. Akun `admin` baru berstatus belum disetujui. Setujui lewat Table Editor: tabel `profiles`, ubah `is_approved` menjadi `true`.

Hak akses (diatur di `schema.sql`): Nakes membaca data dan hanya melihat/membuat laporan kerusakan miliknya. Teknisi dan Admin membaca + menulis semua data. Audit trail hanya bisa dibaca Teknisi/Admin dan tidak bisa dihapus dari aplikasi.

## Pembagian file per anggota
Setiap anggota bisa fokus mengembangkan satu file modul:

| Tab di aplikasi | File yang dikerjakan |
|---|---|
| Dashboard | `js/modules/dashboard.js` |
| Work Order | `js/modules/workorders.js` |
| Inventaris Aset | `js/modules/assets.js` |
| Preventive Maintenance | `js/modules/maintenance.js` |
| Kalibrasi & Uji | `js/modules/calibration.js` |
| Suku Cadang | `js/modules/inventory.js` |
| Vendor & Kontrak | `js/modules/vendors.js` |
| Analitik & Laporan | `js/modules/analytics.js` |
| Audit Trail | `js/modules/audit.js` |
| Sign-up (buat akun) | `signup.html` + `js/signup.js` |

File bersama:
- `index.html`: kerangka halaman dan daftar script modul.
- `css/style.css`: seluruh styling.
- `js/core.js`: state, login, navigasi, helper, modal, dan fungsi umum.
- `js/data.js`: lapisan Supabase. `save('nama')` di modul otomatis mengirim perubahan ke database. Modul tetap memakai `db.assets`, `db.wo`, dst. seperti biasa.
- `js/supabase-config.js`: URL dan anon key Supabase.
- `supabase/schema.sql`, `supabase/seed.sql`: struktur tabel, aturan akses, dan data contoh.

## Aturan supaya tidak sering conflict saat merge
- Satu anggota = satu file modul. Hindari mengedit `core.js`, `index.html`, atau `style.css` bersamaan kecuali memang ditugaskan.
- Jangan mengganti nama fungsi halaman (`dashboard`, `workorders`, `assets`, `pm`, `calibration`, `parts`, `vendors`, `analytics`, `audit`) karena `core.js` memanggil fungsi-fungsi tersebut saat tab dipilih.
- Fungsi modal yang khusus untuk satu modul tetap berada di file modul yang sama.
- Kalau perlu helper yang dipakai beberapa modul, koordinasikan dulu; letakkan helper umum di `core.js`.
- Gunakan nama branch masing-masing, misalnya `fitur/work-order`, `fitur/inventaris`, lalu buat Pull Request ke `main`.

## Contoh alur GitHub
Di terminal VS Code:

```bash
git init
git add .
git commit -m "Initial modular SIMRS IPS"
git branch -M main
git remote add origin https://github.com/USERNAME/NAMA-REPO.git
git push -u origin main
```

Setiap anggota:
```bash
git pull origin main
git switch -c fitur/nama-modul
# edit file modul yang menjadi tanggung jawabnya
git add .
git commit -m "Update modul nama-modul"
git push -u origin fitur/nama-modul
```

Lalu buat Pull Request di GitHub. Setelah PR digabung:
```bash
git switch main
git pull origin main
```

## Catatan penting
- Data sekarang disimpan di Supabase (PostgreSQL) sehingga dibagi bersama seluruh anggota. Data hanya dimuat saat login atau saat menekan tombol **Muat ulang data** di bagian atas, jadi tekan tombol itu untuk melihat perubahan teman.
- Kalau menambah field baru pada objek (misalnya `w.fieldBaru`), field itu otomatis tersimpan di kolom `extra`. Kalau mau jadi kolom sungguhan, tambahkan kolomnya di `schema.sql` (snake_case) dan di daftar `cols` pada `js/data.js`.
- Lampiran laporan kerusakan masih disimpan sebagai base64 di dalam baris laporan (maks 2 MB per laporan). Untuk produksi sebaiknya dipindah ke Supabase Storage.
- Tombol "Bersihkan log demo" di Audit Trail hanya mengosongkan tampilan; log di database tidak terhapus.
- Jangan menyimpan data pasien atau data rumah sakit yang sebenarnya.
