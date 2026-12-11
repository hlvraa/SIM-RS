# SIMRS IPS — Sistem Informasi Manajemen Rumah Sakit
### Instalasi Pemeliharaan Sarana

SIMRS IPS merupakan aplikasi berbasis web yang dikembangkan untuk mendukung pengelolaan kegiatan Instalasi Pemeliharaan Sarana (IPS) di lingkungan rumah sakit. Aplikasi ini dirancang untuk mengintegrasikan proses pengelolaan aset alat kesehatan, pelaporan kerusakan, Work Order, pemeliharaan preventif, kalibrasi, persediaan suku cadang, serta monitoring aktivitas teknisi dalam satu sistem.

Aplikasi ini menyediakan akses berdasarkan peran pengguna (*role-based access control*) sehingga setiap pengguna dapat mengakses fitur sesuai dengan kewenangannya.

---

## 1. Fitur Utama

SIMRS IPS memiliki beberapa modul utama yang saling terintegrasi:

| Modul | Deskripsi |
|---|---|
| Dashboard | Menampilkan ringkasan informasi dan aktivitas operasional IPS. |
| Laporan Kerusakan | Memfasilitasi tenaga kesehatan dalam melaporkan kerusakan alat kesehatan. |
| Work Order | Mengelola penugasan, prioritas, target penyelesaian, dan progres pekerjaan teknisi. |
| Inventaris Aset | Mengelola informasi dan data aset alat kesehatan. |
| Preventive Maintenance | Mengelola jadwal dan hasil pemeliharaan preventif secara berkala. |
| Kalibrasi & Uji | Mencatat kegiatan kalibrasi, hasil pemeriksaan, dan masa berlaku kalibrasi. |
| Suku Cadang | Mengelola persediaan dan penggunaan komponen pendukung pemeliharaan. |
| Vendor & Kontrak | Mengelola informasi pemasok, vendor, dan kontrak layanan. |
| Analitik & Laporan | Menyajikan informasi dan ringkasan data operasional untuk mendukung monitoring. |
| Audit Trail | Mencatat aktivitas pengguna dalam sistem. |
| Manajemen Pengguna | Mengelola akun, role, dan persetujuan pengguna. |

### Integrasi Antar Modul

Salah satu alur utama aplikasi adalah integrasi antara Laporan Kerusakan dan Work Order.

1. Tenaga kesehatan membuat laporan kerusakan alat.
2. Laporan tersimpan di database dan dapat diakses oleh teknisi.
3. Teknisi menindaklanjuti laporan dengan mengonversinya menjadi Work Order.
4. Teknisi mengelola penugasan dan progres pekerjaan.
5. Perubahan status Work Order disinkronkan dengan status laporan kerusakan.
6. Administrator dapat memantau aktivitas melalui Dashboard, Analitik & Laporan, dan Audit Trail.

---

## 2. Role dan Hak Akses Pengguna

Aplikasi memiliki tiga jenis pengguna:

### Administrator
- Mengakses dashboard dan seluruh modul sesuai kewenangan administrator.
- Melihat dan mengelola akun pengguna.
- Menyetujui atau menolak pendaftaran akun teknisi.
- Memantau data operasional dan aktivitas sistem.
- Mengakses Analitik & Laporan dan Audit Trail.

### Teknisi
- Mengakses data aset dan laporan kerusakan.
- Mengelola Work Order.
- Melaksanakan dan mencatat Preventive Maintenance.
- Mengelola data kalibrasi dan pengujian.
- Mengelola persediaan suku cadang.
- Mengelola data vendor dan kontrak.

### Tenaga Kesehatan
- Melihat informasi aset yang tersedia.
- Membuat laporan kerusakan alat kesehatan.
- Melihat laporan kerusakan yang dibuat melalui akun sendiri.

### Mekanisme Pendaftaran
- Tenaga kesehatan dapat langsung menggunakan akun setelah registrasi berhasil.
- Pendaftaran akun teknisi memerlukan persetujuan administrator.
- Akun administrator dibuat melalui proses khusus dan tidak tersedia pada pendaftaran mandiri.

---

## 3. Teknologi yang Digunakan

**Frontend**
- HTML5
- CSS3
- JavaScript
- Modular JavaScript

**Backend**
- Node.js
- Express.js

**Database**
- MySQL / MariaDB
- MySQL2

**Autentikasi dan Keamanan**
- Express Session
- Express MySQL Session
- BcryptJS untuk hashing password
- Helmet
- Express Rate Limit
- Environment Variables melalui dotenv

**Arsitektur Aplikasi**

Frontend berkomunikasi dengan backend melalui REST API. Backend Express menangani autentikasi, otorisasi, pengelolaan data, dan komunikasi dengan database MySQL.

Data modul disimpan menggunakan koleksi JSON pada tabel `module_collections`, sedangkan informasi akun pengguna disimpan pada tabel `users`.

---

## 4. Struktur Project

```text
SIM-RS/
│
├── database/
│   ├── schema.sql
│   └── demo-data.json
│
├── scripts/
│   ├── create-admin.js
│   └── seed-demo-data.js
│
├── server/
│   ├── db.js
│   ├── middleware/
│   │   └── auth.js
│   └── routes/
│       ├── auth.js
│       └── data.js
│
├── simrs_ips_modular/
│   ├── index.html
│   ├── signup.html
│   ├── css/
│   └── js/
│       ├── components.js
│       ├── core.js
│       ├── data.js
│       └── modules/
│           ├── dashboard.js
│           ├── workorders.js
│           ├── assets.js
│           ├── maintenance.js
│           ├── calibration.js
│           ├── inventory.js
│           ├── vendors.js
│           ├── analytics.js
│           ├── audit.js
│           └── admin-users.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── server.js
```

---

## 5. Persyaratan Sistem

Sebelum menjalankan aplikasi, pastikan perangkat telah memiliki:

- Node.js versi 22 atau lebih baru.
- npm.
- MySQL atau MariaDB.
- XAMPP (opsional, untuk menjalankan MySQL/MariaDB secara lokal).
- Browser modern seperti Google Chrome atau Microsoft Edge.

---

## 6. Instalasi dan Konfigurasi

### A. Clone Repository

Clone repository ke komputer lokal:

```bash
git clone <URL_REPOSITORY>
```

Masuk ke folder project:

```bash
cd SIM-RS
```

### B. Instalasi Dependencies

Jalankan:

```bash
npm install
```

Perintah ini akan menginstal seluruh dependencies yang tercantum dalam `package.json`.

### C. Membuat Database

Jalankan MySQL/MariaDB melalui XAMPP atau layanan database yang digunakan.

Buat database dan tabel dengan menjalankan file:

```text
database/schema.sql
```

Contoh menggunakan Command Prompt Windows dari folder utama project:

```cmd
C:\xampp\mysql\bin\mysql.exe -u root -p < database\schema.sql
```

Masukkan password database apabila diminta.

Schema akan membuat database `simrs_ips` beserta tabel:
- `users`
- `module_collections`

Tabel `sessions` dibuat otomatis oleh Express MySQL Session ketika aplikasi pertama kali dijalankan.

### D. Konfigurasi Environment Variables

Buat file `.env` di folder utama project dengan mengacu pada `.env.example`.

Contoh konfigurasi untuk pengembangan lokal:

```env
APP_PORT=3000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=simrs_ips
DB_USER=root
DB_PASSWORD=
DB_CONNECTION_LIMIT=10

SESSION_SECRET=GANTI_DENGAN_SECRET_ACAK_MINIMAL_32_KARAKTER
SESSION_COOKIE_SECURE=false
SESSION_MAX_AGE_HOURS=8
```

**Catatan:**
- Sesuaikan `DB_USER` dan `DB_PASSWORD` dengan konfigurasi database lokal.
- `SESSION_SECRET` wajib diganti dengan nilai acak minimal 32 karakter.
- `SESSION_COOKIE_SECURE=false` digunakan untuk pengembangan lokal melalui HTTP.
- Jangan mengunggah file `.env` ke repository publik.

### E. Membuat Akun Administrator

Jalankan:

```bash
npm run admin:create
```

Masukkan informasi yang diminta:
- Nama lengkap
- Email
- NIP/ID pegawai (opsional)
- Nomor telepon
- Unit kerja
- Password administrator
- Konfirmasi password

Password harus memiliki minimal 8 karakter serta mengandung huruf kapital, huruf kecil, angka, dan simbol.

### F. Mengisi Data Demo (Opsional)

Untuk mengisi data contoh pada modul aplikasi, jalankan:

```bash
npm run db:seed
```

Script menggunakan `INSERT IGNORE`, sehingga data koleksi yang sudah tersedia tidak ditimpa.

Perintah ini ditujukan untuk instalasi awal atau database demo yang masih kosong. Tidak perlu dijalankan kembali pada database yang sudah berisi data operasional.

---

## 7. Menjalankan Aplikasi

Untuk menjalankan aplikasi dalam mode development:

```bash
npm run dev
```

Atau menggunakan mode normal:

```bash
npm start
```

Setelah server berhasil dijalankan, buka browser dan akses:

```text
http://localhost:3000
```

Untuk memeriksa koneksi backend dan database, buka:

```text
http://localhost:3000/api/health
```

Jika berhasil, server akan memberikan respons:

```json
{
  "status": "ok",
  "database": "connected",
  "application": "SIMRS IPS"
}
```

---

## 8. API dan Pengelolaan Data

Aplikasi menggunakan REST API untuk menghubungkan frontend dengan backend.

Beberapa endpoint utama:

| Endpoint | Method | Fungsi |
|---|---|---|
| `/api/health` | GET | Memeriksa status backend dan database. |
| `/api/auth/register` | POST | Registrasi pengguna. |
| `/api/auth/login` | POST | Login pengguna. |
| `/api/auth/me` | GET | Mendapatkan informasi pengguna yang sedang login. |
| `/api/auth/logout` | POST | Logout pengguna. |
| `/api/auth/admin/users` | GET | Melihat daftar pengguna oleh administrator. |
| `/api/auth/admin/users/:id/status` | PATCH | Menyetujui atau menolak akun teknisi. |
| `/api/data` | GET | Mengambil data koleksi sesuai hak akses. |
| `/api/data/:collection` | PUT | Menyimpan perubahan koleksi data. |
| `/api/data/meta/collections` | GET | Mendapatkan daftar koleksi yang tersedia. |

Akses setiap endpoint dibatasi berdasarkan autentikasi dan role pengguna.

Pengelolaan data juga menggunakan mekanisme version checking untuk mendeteksi perubahan data oleh pengguna lain. Jika terjadi konflik versi, sistem meminta pengguna memuat ulang data sebelum menyimpan perubahan berikutnya.

---

## 9. Keamanan Aplikasi

Beberapa mekanisme keamanan yang diterapkan:

- Password disimpan dalam bentuk hash menggunakan BcryptJS.
- Autentikasi menggunakan session.
- Session disimpan pada database MySQL.
- Hak akses dibatasi berdasarkan role pengguna.
- Pendaftaran administrator tidak tersedia secara publik.
- Pendaftaran teknisi memerlukan persetujuan administrator.
- Pembatasan percobaan login dan registrasi menggunakan rate limiting.
- Helmet digunakan untuk menambahkan HTTP security headers.
- Environment variables digunakan untuk menyimpan konfigurasi sensitif.
- Pengguna tenaga kesehatan hanya dapat mengirim laporan kerusakan atas nama akun sendiri.

**Penting:** repository tidak boleh memuat file `.env`, password database, session secret, maupun kredensial akun pengguna.

---

## 10. Pengembangan dan Kontribusi

Project menggunakan struktur modular sehingga setiap modul memiliki file JavaScript tersendiri.

Panduan pengembangan:
1. Buat branch baru sebelum mengembangkan fitur.
2. Pertahankan pemisahan frontend, backend, dan pengelolaan database.
3. Pastikan perubahan mengikuti sistem autentikasi dan role yang sudah tersedia.
4. Uji fitur sebelum melakukan commit.
5. Gunakan Pull Request untuk menggabungkan perubahan ke branch utama.

Contoh:

```bash
git checkout -b feature/nama-fitur
```

Setelah perubahan selesai:

```bash
git add .
git commit -m "Add: deskripsi fitur"
git push origin feature/nama-fitur
```

---

## 11. Batasan Penggunaan

SIMRS IPS dikembangkan sebagai project akademik dan demonstrasi sistem informasi untuk pengelolaan Instalasi Pemeliharaan Sarana.

Aplikasi ini merupakan prototipe pengelolaan dan monitoring kegiatan pemeliharaan. Penggunaan pada lingkungan rumah sakit secara operasional memerlukan evaluasi lebih lanjut, termasuk pengujian keamanan, validasi alur kerja, pengelolaan hak akses, backup, dan kesiapan infrastruktur.

---

## 12. Tim Pengembang

**SIMRS IPS — Instalasi Pemeliharaan Sarana**

Project Mata Kuliah / Final Project  
Program Studi Teknologi Kedokteran  
Fakultas Kedokteran dan Kesehatan  
Institut Teknologi Sepuluh Nopember (ITS)

---

**SIMRS IPS**  
*Integrated Asset and Maintenance Management for Hospital Facilities.*
