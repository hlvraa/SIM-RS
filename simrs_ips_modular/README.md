# SIMRS IPS — versi modular untuk kerja kelompok

## Struktur dan format kode
File JavaScript dan CSS sudah dirapikan dengan indentasi dan pemisahan blok agar lebih mudah dibaca. Markup HTML yang dirangkai di dalam template string juga dipisah pada batas tag menggunakan line continuation JavaScript, sehingga tidak menambahkan spasi atau baris baru ke tampilan aplikasi. Perubahan ini hanya menyentuh format penulisan; fungsi aplikasi, nama fungsi, data demo, dan alur navigasi tetap dipertahankan.

## Cara menjalankan di VS Code
1. Extract folder `simrs_ips_modular`.
2. Buka folder tersebut di VS Code (`File > Open Folder`).
3. Jalankan `index.html` memakai ekstensi **Live Server** (klik kanan > Open with Live Server).
4. Login demo:
   - Nakes: `nakes@rs.id` / `nakes123`
   - Teknisi: `teknisi@rs.id` / `teknisi123`
   - Admin: `admin@rs.id` / `admin123`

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

File bersama:
- `index.html`: kerangka halaman dan daftar script modul.
- `css/style.css`: seluruh styling.
- `js/core.js`: state/data demo, login, navigasi, helper, modal, dan fungsi umum.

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
Versi ini masih prototype front-end. Data disimpan di `localStorage` browser masing-masing, jadi perubahan data dari laptop satu anggota **belum otomatis terlihat** di laptop anggota lain. GitHub menyimpan riwayat perubahan kode, bukan menyinkronkan data aplikasi. Untuk SIMRS multi-user sungguhan, tahap berikutnya perlu backend/API dan database bersama (misalnya PostgreSQL/MySQL).

Akun demo dan data awal juga hanya untuk demonstrasi, bukan untuk menyimpan data pasien atau data rumah sakit yang sebenarnya.
