-- Data contoh SIMRS IPS (diambil dari data demo di core.js). Jalankan SETELAH schema.sql.
-- Tanggal relatif dihitung saat file ini dibuat.

insert into public.assets
select * from jsonb_populate_recordset(null::public.assets, $json$
[
 {
  "id": "ALK-001",
  "name": "Ventilator Mekanik",
  "category": "Life Support",
  "brand": "Dräger",
  "model": "Savina 300",
  "serial": "DR-SV-22018",
  "location": "ICU",
  "condition": "Baik",
  "risk": "Kritis",
  "purchase": "2023-03-12",
  "warranty": "2027-03-12",
  "last_cal": "2026-06-12",
  "next_cal": "2026-12-12",
  "runtime": 3200,
  "notes": "Unit utama bed ICU 01",
  "extra": {}
 },
 {
  "id": "ALK-002",
  "name": "Patient Monitor",
  "category": "Monitoring",
  "brand": "Mindray",
  "model": "BeneVision N12",
  "serial": "MN-120044",
  "location": "IGD",
  "condition": "Perlu Perhatian",
  "risk": "Tinggi",
  "purchase": "2022-08-20",
  "warranty": "2026-08-20",
  "last_cal": "2026-02-20",
  "next_cal": "2027-02-20",
  "runtime": 5100,
  "notes": "Parameter ECG, SpO2, NIBP",
  "extra": {}
 },
 {
  "id": "ALK-003",
  "name": "Infusion Pump",
  "category": "Terapi",
  "brand": "B.Braun",
  "model": "Infusomat Space",
  "serial": "BB-88201",
  "location": "Rawat Inap",
  "condition": "Baik",
  "risk": "Tinggi",
  "purchase": "2024-01-10",
  "warranty": "2027-01-10",
  "last_cal": "2026-01-10",
  "next_cal": "2027-01-10",
  "runtime": 1400,
  "notes": null,
  "extra": {}
 },
 {
  "id": "ALK-004",
  "name": "Defibrillator",
  "category": "Life Support",
  "brand": "Zoll",
  "model": "R Series",
  "serial": "ZL-99012",
  "location": "IGD",
  "condition": "Baik",
  "risk": "Kritis",
  "purchase": "2021-11-01",
  "warranty": "2025-11-01",
  "last_cal": "2026-05-01",
  "next_cal": "2026-11-25",
  "runtime": 2200,
  "notes": "Periksa baterai harian",
  "extra": {}
 },
 {
  "id": "ALK-005",
  "name": "USG Portable",
  "category": "Diagnostik",
  "brand": "GE",
  "model": "Vscan Air",
  "serial": "GE-7731",
  "location": "Poli Kandungan",
  "condition": "Baik",
  "risk": "Sedang",
  "purchase": "2024-04-18",
  "warranty": "2027-04-18",
  "last_cal": "2026-04-18",
  "next_cal": "2027-04-18",
  "runtime": 900,
  "notes": null,
  "extra": {}
 },
 {
  "id": "ALK-006",
  "name": "Autoclave",
  "category": "Sterilisasi",
  "brand": "Getinge",
  "model": "HS33",
  "serial": "GT-33012",
  "location": "CSSD",
  "condition": "Rusak",
  "risk": "Tinggi",
  "purchase": "2020-06-11",
  "warranty": "2023-06-11",
  "last_cal": "2025-12-11",
  "next_cal": "2026-12-11",
  "runtime": 7000,
  "notes": "Terdapat kebocoran pada seal pintu",
  "extra": {}
 },
 {
  "id": "ALK-007",
  "name": "X-Ray Mobile",
  "category": "Radiologi",
  "brand": "Siemens",
  "model": "Mobilett",
  "serial": "SM-55219",
  "location": "Radiologi",
  "condition": "Baik",
  "risk": "Tinggi",
  "purchase": "2022-02-01",
  "warranty": "2025-02-01",
  "last_cal": "2026-02-01",
  "next_cal": "2027-02-01",
  "runtime": 1800,
  "notes": null,
  "extra": {}
 },
 {
  "id": "ALK-008",
  "name": "Suction Pump",
  "category": "Terapi",
  "brand": "Yuwell",
  "model": "7E-A",
  "serial": "YW-77411",
  "location": "Kamar Operasi",
  "condition": "Baik",
  "risk": "Sedang",
  "purchase": "2023-09-01",
  "warranty": "2026-09-01",
  "last_cal": "2026-03-01",
  "next_cal": "2027-03-01",
  "runtime": 2100,
  "notes": null,
  "extra": {}
 },
 {
  "id": "ALK-009",
  "name": "AC Ruang Operasi",
  "category": "HVAC",
  "brand": "Daikin",
  "model": "VRV IV",
  "serial": "DK-RO-019",
  "location": "Kamar Operasi",
  "condition": "Perlu Perhatian",
  "risk": "Tinggi",
  "purchase": "2021-01-15",
  "warranty": "2024-01-15",
  "last_cal": null,
  "next_cal": null,
  "runtime": 12000,
  "notes": "Suhu ruang fluktuatif",
  "extra": {}
 },
 {
  "id": "ALK-010",
  "name": "Genset 500 kVA",
  "category": "Utilitas",
  "brand": "Perkins",
  "model": "500 kVA",
  "serial": "PK-500-01",
  "location": "Ruang Genset",
  "condition": "Baik",
  "risk": "Kritis",
  "purchase": "2019-05-01",
  "warranty": "2022-05-01",
  "last_cal": null,
  "next_cal": null,
  "runtime": 8500,
  "notes": "Uji beban bulanan",
  "extra": {}
 },
 {
  "id": "ALK-011",
  "name": "Bed Elektrik",
  "category": "Fasilitas",
  "brand": "Paramount",
  "model": "Kagura",
  "serial": "PM-1102",
  "location": "Rawat Inap",
  "condition": "Baik",
  "risk": "Rendah",
  "purchase": "2023-02-01",
  "warranty": "2026-02-01",
  "last_cal": null,
  "next_cal": null,
  "runtime": 1100,
  "notes": null,
  "extra": {}
 },
 {
  "id": "ALK-012",
  "name": "Lift Brankar",
  "category": "Utilitas",
  "brand": "Hyundai",
  "model": "Hospital Lift",
  "serial": "HY-LB-12",
  "location": "Gedung A",
  "condition": "Baik",
  "risk": "Tinggi",
  "purchase": "2020-07-01",
  "warranty": "2023-07-01",
  "last_cal": null,
  "next_cal": null,
  "runtime": 19000,
  "notes": "Pemeriksaan keselamatan berkala",
  "extra": {}
 }
]
$json$::jsonb)
on conflict (id) do nothing;

insert into public.vendors
select * from jsonb_populate_recordset(null::public.vendors, $json$
[
 {
  "id": "VEN-01",
  "name": "PT Kalibrasi Nusantara",
  "service": "Kalibrasi alat kesehatan",
  "contact": "021-5550192",
  "email": "kalibrasi@example.id",
  "rating": 4.8,
  "contract": "2026-12-31",
  "extra": {}
 },
 {
  "id": "VEN-02",
  "name": "CV Metrologi Medis",
  "service": "Kalibrasi dan pengujian",
  "contact": "031-7788210",
  "email": "metrologi@example.id",
  "rating": 4.4,
  "contract": "2027-03-31",
  "extra": {}
 },
 {
  "id": "VEN-03",
  "name": "PT Medika Teknik",
  "service": "Suku cadang dan servis",
  "contact": "031-8891022",
  "email": "service@example.id",
  "rating": 4.6,
  "contract": "2027-06-30",
  "extra": {}
 }
]
$json$::jsonb)
on conflict (id) do nothing;

insert into public.work_orders
select * from jsonb_populate_recordset(null::public.work_orders, $json$
[
 {
  "id": "WO-26041",
  "asset": "ALK-001",
  "type": "Korektif",
  "priority": "Kritis",
  "reported_by": "Ns. Dewi Anggraini",
  "unit": "ICU",
  "reported": "2026-12-06T03:40:24.533Z",
  "problem": "Alarm tekanan udara berbunyi terus meskipun sirkuit pasien sudah diganti.",
  "status": "Dalam Pengerjaan",
  "assigned": "Budi Santoso",
  "target": "2026-12-09T03:40:24.540Z",
  "downtime": 0,
  "root": "Dugaan drift sensor tekanan",
  "action": "Pemeriksaan awal dan pengecekan konektor sensor.",
  "parts": null,
  "cost": 0,
  "log": [
   {
    "at": "2026-12-06T03:40:24.540Z",
    "title": "Laporan diterima",
    "note": "Laporan dibuat oleh unit ICU",
    "by": "Ns. Dewi Anggraini"
   },
   {
    "at": "2026-12-07T03:40:24.540Z",
    "title": "Diagnosis awal",
    "note": "Pemeriksaan konektor dan sensor tekanan.",
    "by": "Budi Santoso"
   }
  ],
  "extra": {}
 },
 {
  "id": "WO-26040",
  "asset": "ALK-006",
  "type": "Korektif",
  "priority": "Tinggi",
  "reported_by": "Ns. Rina",
  "unit": "CSSD",
  "reported": "2026-12-07T03:40:24.540Z",
  "problem": "Terdapat uap keluar dari sisi pintu saat proses sterilisasi.",
  "status": "Menunggu Suku Cadang",
  "assigned": "Budi Santoso",
  "target": "2026-12-10T03:40:24.540Z",
  "downtime": 0,
  "root": "Seal pintu aus",
  "action": "Unit dihentikan sementara; menunggu penggantian seal.",
  "parts": "PRT-001",
  "cost": 0,
  "log": [
   {
    "at": "2026-12-07T03:40:24.540Z",
    "title": "Laporan diterima",
    "note": "Unit dinyatakan tidak digunakan sementara.",
    "by": "Ns. Rina"
   },
   {
    "at": "2026-12-08T03:40:24.540Z",
    "title": "Diagnosis",
    "note": "Seal pintu aus dan perlu diganti.",
    "by": "Budi Santoso"
   }
  ],
  "extra": {}
 },
 {
  "id": "WO-26039",
  "asset": "ALK-002",
  "type": "Korektif",
  "priority": "Sedang",
  "reported_by": "Ns. Sari",
  "unit": "IGD",
  "reported": "2026-12-03T03:40:24.540Z",
  "problem": "Pembacaan SpO2 tidak stabil.",
  "status": "Selesai",
  "assigned": "Budi Santoso",
  "target": "2026-12-05T03:40:24.540Z",
  "downtime": 4,
  "root": "Kabel sensor SpO2 mengalami kerusakan",
  "action": "Penggantian kabel sensor dan uji fungsi menggunakan simulator.",
  "parts": "PRT-002",
  "cost": 450000,
  "log": [
   {
    "at": "2026-12-03T03:40:24.540Z",
    "title": "Laporan diterima",
    "note": "Laporan dari IGD.",
    "by": "Ns. Sari"
   },
   {
    "at": "2026-12-04T03:40:24.540Z",
    "title": "Diagnosis",
    "note": "Kabel sensor mengalami kerusakan.",
    "by": "Budi Santoso"
   },
   {
    "at": "2026-12-05T03:40:24.540Z",
    "title": "Perbaikan selesai",
    "note": "Kabel diganti dan uji fungsi lulus.",
    "by": "Budi Santoso"
   }
  ],
  "extra": {}
 },
 {
  "id": "WO-26038",
  "asset": "ALK-009",
  "type": "Korektif",
  "priority": "Tinggi",
  "reported_by": "dr. Hendra",
  "unit": "Kamar Operasi",
  "reported": "2026-12-01T03:40:24.540Z",
  "problem": "Suhu ruangan tidak turun di bawah 26°C.",
  "status": "Menunggu",
  "assigned": "Belum Ditugaskan",
  "target": "2026-12-10T03:40:24.540Z",
  "downtime": 0,
  "root": null,
  "action": null,
  "parts": null,
  "cost": 0,
  "log": [
   {
    "at": "2026-12-01T03:40:24.540Z",
    "title": "Laporan diterima",
    "note": "Menunggu inspeksi teknisi.",
    "by": "dr. Hendra"
   }
  ],
  "extra": {}
 }
]
$json$::jsonb)
on conflict (id) do nothing;

insert into public.pm_schedules
select * from jsonb_populate_recordset(null::public.pm_schedules, $json$
[
 {
  "id": "PM-101",
  "asset": "ALK-001",
  "task": "Pemeriksaan fungsi ventilator dan alarm",
  "frequency": "Bulanan",
  "due": "2026-12-11T03:40:24.540Z",
  "assignee": "Budi Santoso",
  "status": "Terjadwal",
  "checklist": [
   "Pemeriksaan fisik dan kabel daya",
   "Uji alarm tekanan dan volume",
   "Pemeriksaan filter dan sirkuit",
   "Verifikasi fungsi baterai"
  ],
  "extra": {}
 },
 {
  "id": "PM-102",
  "asset": "ALK-004",
  "task": "Pemeriksaan defibrillator dan baterai",
  "frequency": "Bulanan",
  "due": "2026-12-07T03:40:24.540Z",
  "assignee": "Budi Santoso",
  "status": "Terlambat",
  "checklist": [
   "Inspeksi fisik dan elektroda",
   "Uji energi keluaran dengan analyzer",
   "Uji sinkronisasi dan alarm",
   "Pemeriksaan kapasitas baterai"
  ],
  "extra": {}
 },
 {
  "id": "PM-103",
  "asset": "ALK-010",
  "task": "Uji beban genset dan inspeksi utilitas",
  "frequency": "Bulanan",
  "due": "2026-12-15T03:40:24.540Z",
  "assignee": "Andi Pratama",
  "status": "Terjadwal",
  "checklist": [
   "Cek oli dan coolant",
   "Cek aki dan sistem starter",
   "Uji perpindahan ATS",
   "Uji beban dan catat parameter"
  ],
  "extra": {}
 }
]
$json$::jsonb)
on conflict (id) do nothing;

insert into public.calibrations
select * from jsonb_populate_recordset(null::public.calibrations, $json$
[
 {
  "id": "CAL-201",
  "asset": "ALK-004",
  "vendor": "PT Kalibrasi Nusantara",
  "date": "2026-06-11T03:40:24.540Z",
  "due": "2026-12-13T03:40:24.540Z",
  "result": "Sertifikat berlaku",
  "certificate": "KAL/2026/0041",
  "cost": 750000,
  "extra": {}
 },
 {
  "id": "CAL-202",
  "asset": "ALK-001",
  "vendor": "PT Kalibrasi Nusantara",
  "date": "2026-07-01T03:40:24.540Z",
  "due": "2026-12-30T03:40:24.540Z",
  "result": "Sertifikat berlaku",
  "certificate": "KAL/2026/0038",
  "cost": 950000,
  "extra": {}
 },
 {
  "id": "CAL-203",
  "asset": "ALK-002",
  "vendor": "CV Metrologi Medis",
  "date": "2026-03-13T03:40:24.540Z",
  "due": "2026-12-04T03:40:24.540Z",
  "result": "Perlu tindak lanjut",
  "certificate": "KAL/2025/0192",
  "cost": 650000,
  "extra": {}
 }
]
$json$::jsonb)
on conflict (id) do nothing;

insert into public.spare_parts
select * from jsonb_populate_recordset(null::public.spare_parts, $json$
[
 {
  "id": "PRT-001",
  "name": "Door gasket autoclave",
  "sku": "GSK-AT-33",
  "stock": 1,
  "min": 2,
  "unit": "pcs",
  "price": 850000,
  "location": "Gudang IPS",
  "supplier": "PT Medika Teknik",
  "extra": {}
 },
 {
  "id": "PRT-002",
  "name": "Kabel sensor SpO2",
  "sku": "SPO2-CBL-02",
  "stock": 4,
  "min": 2,
  "unit": "pcs",
  "price": 450000,
  "location": "Gudang IPS",
  "supplier": "CV Sumber Medis",
  "extra": {}
 },
 {
  "id": "PRT-003",
  "name": "Baterai defibrillator",
  "sku": "BAT-DFB-01",
  "stock": 1,
  "min": 2,
  "unit": "pcs",
  "price": 1250000,
  "location": "Gudang IPS",
  "supplier": "PT Medika Teknik",
  "extra": {}
 },
 {
  "id": "PRT-004",
  "name": "Filter ventilator",
  "sku": "FLT-VNT-04",
  "stock": 12,
  "min": 4,
  "unit": "pcs",
  "price": 175000,
  "location": "Gudang IPS",
  "supplier": "PT Medika Teknik",
  "extra": {}
 },
 {
  "id": "PRT-005",
  "name": "Fuse 5A",
  "sku": "FUS-5A",
  "stock": 20,
  "min": 5,
  "unit": "pcs",
  "price": 15000,
  "location": "Gudang IPS",
  "supplier": "CV Teknik Jaya",
  "extra": {}
 }
]
$json$::jsonb)
on conflict (id) do nothing;

