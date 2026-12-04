// SIMRS IPS - prototype front-end. Data is stored locally in this browser (localStorage).
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const iso = (days = 0) => new Date(Date.now() + days * 86400000).toISOString(); const date = t => t ? new Date(t).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'; const dt = t => t ? new Date(t).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-';
const USERS = [{ email: 'nakes@rs.id', pass: 'nakes123', name: 'Ns. Sari Wulandari', role: 'nakes', unit: 'IGD' }, { email: 'teknisi@rs.id', pass: 'teknisi123', name: 'Budi Santoso', role: 'teknisi', unit: 'IPS Elektromedik' }, { email: 'admin@rs.id', pass: 'admin123', name: 'dr. Rahmat Hidayat', role: 'admin', unit: 'Manajemen' }];
const seedAssets = [
    { id: 'ALK-001', name: 'Ventilator Mekanik', category: 'Life Support', brand: 'Dräger', model: 'Savina 300', serial: 'DR-SV-22018', location: 'ICU', condition: 'Baik', risk: 'Kritis', purchase: '2023-03-12', warranty: '2027-03-12', lastCal: '2026-06-12', nextCal: '2026-12-12', runtime: 3200, notes: 'Unit utama bed ICU 01' },
    { id: 'ALK-002', name: 'Patient Monitor', category: 'Monitoring', brand: 'Mindray', model: 'BeneVision N12', serial: 'MN-120044', location: 'IGD', condition: 'Perlu Perhatian', risk: 'Tinggi', purchase: '2022-08-20', warranty: '2026-08-20', lastCal: '2026-02-20', nextCal: '2027-02-20', runtime: 5100, notes: 'Parameter ECG, SpO2, NIBP' },
    { id: 'ALK-003', name: 'Infusion Pump', category: 'Terapi', brand: 'B.Braun', model: 'Infusomat Space', serial: 'BB-88201', location: 'Rawat Inap', condition: 'Baik', risk: 'Tinggi', purchase: '2024-01-10', warranty: '2027-01-10', lastCal: '2026-01-10', nextCal: '2027-01-10', runtime: 1400, notes: '' },
    { id: 'ALK-004', name: 'Defibrillator', category: 'Life Support', brand: 'Zoll', model: 'R Series', serial: 'ZL-99012', location: 'IGD', condition: 'Baik', risk: 'Kritis', purchase: '2021-11-01', warranty: '2025-11-01', lastCal: '2026-05-01', nextCal: '2026-11-25', runtime: 2200, notes: 'Periksa baterai harian' },
    { id: 'ALK-005', name: 'USG Portable', category: 'Diagnostik', brand: 'GE', model: 'Vscan Air', serial: 'GE-7731', location: 'Poli Kandungan', condition: 'Baik', risk: 'Sedang', purchase: '2024-04-18', warranty: '2027-04-18', lastCal: '2026-04-18', nextCal: '2027-04-18', runtime: 900, notes: '' },
    { id: 'ALK-006', name: 'Autoclave', category: 'Sterilisasi', brand: 'Getinge', model: 'HS33', serial: 'GT-33012', location: 'CSSD', condition: 'Rusak', risk: 'Tinggi', purchase: '2020-06-11', warranty: '2023-06-11', lastCal: '2025-12-11', nextCal: '2026-12-11', runtime: 7000, notes: 'Terdapat kebocoran pada seal pintu' },
    { id: 'ALK-007', name: 'X-Ray Mobile', category: 'Radiologi', brand: 'Siemens', model: 'Mobilett', serial: 'SM-55219', location: 'Radiologi', condition: 'Baik', risk: 'Tinggi', purchase: '2022-02-01', warranty: '2025-02-01', lastCal: '2026-02-01', nextCal: '2027-02-01', runtime: 1800, notes: '' },
    { id: 'ALK-008', name: 'Suction Pump', category: 'Terapi', brand: 'Yuwell', model: '7E-A', serial: 'YW-77411', location: 'Kamar Operasi', condition: 'Baik', risk: 'Sedang', purchase: '2023-09-01', warranty: '2026-09-01', lastCal: '2026-03-01', nextCal: '2027-03-01', runtime: 2100, notes: '' },
    { id: 'ALK-009', name: 'AC Ruang Operasi', category: 'HVAC', brand: 'Daikin', model: 'VRV IV', serial: 'DK-RO-019', location: 'Kamar Operasi', condition: 'Perlu Perhatian', risk: 'Tinggi', purchase: '2021-01-15', warranty: '2024-01-15', lastCal: '', nextCal: '', runtime: 12000, notes: 'Suhu ruang fluktuatif' },
    { id: 'ALK-010', name: 'Genset 500 kVA', category: 'Utilitas', brand: 'Perkins', model: '500 kVA', serial: 'PK-500-01', location: 'Ruang Genset', condition: 'Baik', risk: 'Kritis', purchase: '2019-05-01', warranty: '2022-05-01', lastCal: '', nextCal: '', runtime: 8500, notes: 'Uji beban bulanan' },
    { id: 'ALK-011', name: 'Bed Elektrik', category: 'Fasilitas', brand: 'Paramount', model: 'Kagura', serial: 'PM-1102', location: 'Rawat Inap', condition: 'Baik', risk: 'Rendah', purchase: '2023-02-01', warranty: '2026-02-01', lastCal: '', nextCal: '', runtime: 1100, notes: '' },
    { id: 'ALK-012', name: 'Lift Brankar', category: 'Utilitas', brand: 'Hyundai', model: 'Hospital Lift', serial: 'HY-LB-12', location: 'Gedung A', condition: 'Baik', risk: 'Tinggi', purchase: '2020-07-01', warranty: '2023-07-01', lastCal: '', nextCal: '', runtime: 19000, notes: 'Pemeriksaan keselamatan berkala' }];
const seedWO = [
    { id: 'WO-26041', asset: 'ALK-001', type: 'Korektif', priority: 'Kritis', reportedBy: 'Ns. Dewi Anggraini', unit: 'ICU', reported: iso(-2), problem: 'Alarm tekanan udara berbunyi terus meskipun sirkuit pasien sudah diganti.', status: 'Dalam Pengerjaan', assigned: 'Budi Santoso', target: iso(1), downtime: 0, root: 'Dugaan drift sensor tekanan', action: 'Pemeriksaan awal dan pengecekan konektor sensor.', parts: '', cost: 0, log: [{ at: iso(-2), title: 'Laporan diterima', note: 'Laporan dibuat oleh unit ICU', by: 'Ns. Dewi Anggraini' }, { at: iso(-1), title: 'Diagnosis awal', note: 'Pemeriksaan konektor dan sensor tekanan.', by: 'Budi Santoso' }] },
    { id: 'WO-26040', asset: 'ALK-006', type: 'Korektif', priority: 'Tinggi', reportedBy: 'Ns. Rina', unit: 'CSSD', reported: iso(-1), problem: 'Terdapat uap keluar dari sisi pintu saat proses sterilisasi.', status: 'Menunggu Suku Cadang', assigned: 'Budi Santoso', target: iso(2), downtime: 0, root: 'Seal pintu aus', action: 'Unit dihentikan sementara; menunggu penggantian seal.', parts: 'PRT-001', cost: 0, log: [{ at: iso(-1), title: 'Laporan diterima', note: 'Unit dinyatakan tidak digunakan sementara.', by: 'Ns. Rina' }, { at: iso(0), title: 'Diagnosis', note: 'Seal pintu aus dan perlu diganti.', by: 'Budi Santoso' }] },
    { id: 'WO-26039', asset: 'ALK-002', type: 'Korektif', priority: 'Sedang', reportedBy: 'Ns. Sari', unit: 'IGD', reported: iso(-5), problem: 'Pembacaan SpO2 tidak stabil.', status: 'Selesai', assigned: 'Budi Santoso', target: iso(-3), downtime: 4, root: 'Kabel sensor SpO2 mengalami kerusakan', action: 'Penggantian kabel sensor dan uji fungsi menggunakan simulator.', parts: 'PRT-002', cost: 450000, log: [{ at: iso(-5), title: 'Laporan diterima', note: 'Laporan dari IGD.', by: 'Ns. Sari' }, { at: iso(-4), title: 'Diagnosis', note: 'Kabel sensor mengalami kerusakan.', by: 'Budi Santoso' }, { at: iso(-3), title: 'Perbaikan selesai', note: 'Kabel diganti dan uji fungsi lulus.', by: 'Budi Santoso' }] },
    { id: 'WO-26038', asset: 'ALK-009', type: 'Korektif', priority: 'Tinggi', reportedBy: 'dr. Hendra', unit: 'Kamar Operasi', reported: iso(-7), problem: 'Suhu ruangan tidak turun di bawah 26°C.', status: 'Menunggu', assigned: 'Belum Ditugaskan', target: iso(2), downtime: 0, root: '', action: '', parts: '', cost: 0, log: [{ at: iso(-7), title: 'Laporan diterima', note: 'Menunggu inspeksi teknisi.', by: 'dr. Hendra' }] }];
const seedPM = [{ id: 'PM-101', asset: 'ALK-001', task: 'Pemeriksaan fungsi ventilator dan alarm', frequency: 'Bulanan', due: iso(3), assignee: 'Budi Santoso', status: 'Terjadwal', checklist: ['Pemeriksaan fisik dan kabel daya', 'Uji alarm tekanan dan volume', 'Pemeriksaan filter dan sirkuit', 'Verifikasi fungsi baterai'] }, { id: 'PM-102', asset: 'ALK-004', task: 'Pemeriksaan defibrillator dan baterai', frequency: 'Bulanan', due: iso(-1), assignee: 'Budi Santoso', status: 'Terlambat', checklist: ['Inspeksi fisik dan elektroda', 'Uji energi keluaran dengan analyzer', 'Uji sinkronisasi dan alarm', 'Pemeriksaan kapasitas baterai'] }, { id: 'PM-103', asset: 'ALK-010', task: 'Uji beban genset dan inspeksi utilitas', frequency: 'Bulanan', due: iso(7), assignee: 'Andi Pratama', status: 'Terjadwal', checklist: ['Cek oli dan coolant', 'Cek aki dan sistem starter', 'Uji perpindahan ATS', 'Uji beban dan catat parameter'] }];
const seedParts = [{ id: 'PRT-001', name: 'Door gasket autoclave', sku: 'GSK-AT-33', stock: 1, min: 2, unit: 'pcs', price: 850000, location: 'Gudang IPS', supplier: 'PT Medika Teknik' }, { id: 'PRT-002', name: 'Kabel sensor SpO2', sku: 'SPO2-CBL-02', stock: 4, min: 2, unit: 'pcs', price: 450000, location: 'Gudang IPS', supplier: 'CV Sumber Medis' }, { id: 'PRT-003', name: 'Baterai defibrillator', sku: 'BAT-DFB-01', stock: 1, min: 2, unit: 'pcs', price: 1250000, location: 'Gudang IPS', supplier: 'PT Medika Teknik' }, { id: 'PRT-004', name: 'Filter ventilator', sku: 'FLT-VNT-04', stock: 12, min: 4, unit: 'pcs', price: 175000, location: 'Gudang IPS', supplier: 'PT Medika Teknik' }, { id: 'PRT-005', name: 'Fuse 5A', sku: 'FUS-5A', stock: 20, min: 5, unit: 'pcs', price: 15000, location: 'Gudang IPS', supplier: 'CV Teknik Jaya' }];
const seedCal = [{ id: 'CAL-201', asset: 'ALK-004', vendor: 'PT Kalibrasi Nusantara', date: iso(-180), due: iso(5), result: 'Sertifikat berlaku', certificate: 'KAL/2026/0041', cost: 750000 }, { id: 'CAL-202', asset: 'ALK-001', vendor: 'PT Kalibrasi Nusantara', date: iso(-160), due: iso(22), result: 'Sertifikat berlaku', certificate: 'KAL/2026/0038', cost: 950000 }, { id: 'CAL-203', asset: 'ALK-002', vendor: 'CV Metrologi Medis', date: iso(-270), due: iso(-4), result: 'Perlu tindak lanjut', certificate: 'KAL/2025/0192', cost: 650000 }];
const seedVendors = [{ id: 'VEN-01', name: 'PT Kalibrasi Nusantara', service: 'Kalibrasi alat kesehatan', contact: '021-5550192', email: 'kalibrasi@example.id', rating: 4.8, contract: '2026-12-31' }, { id: 'VEN-02', name: 'CV Metrologi Medis', service: 'Kalibrasi dan pengujian', contact: '031-7788210', email: 'metrologi@example.id', rating: 4.4, contract: '2027-03-31' }, { id: 'VEN-03', name: 'PT Medika Teknik', service: 'Suku cadang dan servis', contact: '031-8891022', email: 'service@example.id', rating: 4.6, contract: '2027-06-30' }];
const defaults = { assets: seedAssets, wo: seedWO, reports: [], pm: seedPM, parts: seedParts, cal: seedCal, vendors: seedVendors, audit: [] };
function toast(s) {
    let t = $('#toast');
    t.textContent = s;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2600)
}
const asset = id => db.assets.find(a => a.id === id), roleName = { nakes: 'Tenaga Kesehatan', teknisi: 'Teknisi IPS', admin: 'Administrator' };
const isTech = () => user && ['teknisi', 'admin'].includes(user.role), isAdmin = () => user?.role === 'admin';
function load(k) {
    try {
        let v = JSON.parse(localStorage.getItem('ips2_' + k));
        return v ?? structuredClone(defaults[k])
    } catch {
        return structuredClone(defaults[k])
    }
} let db = {}; Object.keys(defaults).forEach(k => db[k] = load(k)); let user = null, view = 'dashboard', filters = {};
function logAudit(action, detail) {
    db.audit.unshift({ at: new Date().toISOString(), by: user?.name || 'Sistem', action, detail });
    db.audit = db.audit.slice(0, 250);
    save('audit')
}
function bindGo() {
    document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
        view = b.dataset.go;
        render()
    })
} function bindWO() {
    document.querySelectorAll('[data-wo]').forEach(r => r.onclick = () => woDetail(r.dataset.wo))
}
function badge(text, extraClass = '') {
    let x = String(text).toLowerCase();
    let c = ['kritis', 'tinggi', 'rusak', 'terlambat', 'ditolak', 'overdue'].some(s => x.includes(s)) ? 'b-red' : ['menunggu', 'perlu perhatian', 'menunggu suku', 'dalam review'].some(s => x.includes(s)) ? 'b-amber' : ['dalam pengerjaan', 'terjadwal', 'proses', 'diajukan'].some(s => x.includes(s)) ? 'b-blue' : ['selesai', 'baik', 'lulus', 'disetujui', 'sertifikat berlaku'].some(s => x.includes(s)) ? 'b-green' : x.includes('kalibrasi') ? 'b-purple' : 'b-gray';
    return `<span class="badge ${c}${extraClass ? ' ' + extraClass : ''}">${esc(text)}</span>`
}
function head(title, sub, button = '') {
    return `<div class="page-head">\
<div>\
<h1>${title}</h1>\
<p>${sub}</p>\
</div>${button}</div>`
}
function login() {
    $('#root').innerHTML = `<div class="login">\
<form class="login-box" id="loginForm">\
<div class="brand" style="color:var(--navy);padding:0 0 22px">\
<span class="brand-mark">+</span>\
<span>SIMRS <small>INSTALASI PEMELIHARAAN SARANA</small>\
</span>\
</div>\
<h1>Masuk ke SIMRS IPS</h1>\
<p>Portal pengelolaan aset, pemeliharaan, kalibrasi, dan layanan teknis rumah sakit.</p>\
<div class="field">\
<label>Email</label>\
<input id="email" type="email" required placeholder="nama@rs.id">\
</div>\
<div class="field">\
<label>Password</label>\
<input id="password" type="password" required placeholder="Password">\
</div>\
<div id="loginErr" class="muted" style="min-height:18px;margin-bottom:8px">\
</div>\
<button class="btn" style="width:100%">Masuk</button>\
<div class="demo">\
<b>Akun demo — klik untuk mengisi</b>\
<button type="button" data-user="nakes">Tenaga Kesehatan · nakes@rs.id</button>\
<button type="button" data-user="teknisi">Teknisi IPS · teknisi@rs.id</button>\
<button type="button" data-user="admin">Administrator · admin@rs.id</button>\
<small>Password sesuai username: nakes123 / teknisi123 / admin123</small>\
</div>\
</form>\
</div>`;
    $('#root').querySelectorAll('[data-user]').forEach(b => b.onclick = () => {
        let u = USERS.find(x => x.role === b.dataset.user);
        $('#email').value = u.email;
        $('#password').value = u.pass
    });
    $('#loginForm').onsubmit = e => {
        e.preventDefault();
        let u = USERS.find(x => x.email === $('#email').value.trim() && x.pass === $('#password').value);
        if (!u) {
            $('#loginErr').textContent = 'Email atau password tidak sesuai.';
            return
        }
        user = u;
        render()
    }
}
function showModal(title, body) {
    $('#modal').innerHTML = `<div class="modal-head">\
<h2>${title}</h2>\
<button class="x" data-close>✕</button>\
</div>${body}`;
    $('#modalBg').classList.add('show');
    $('#modal').querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal)
} function closeModal() {
    $('#modalBg').classList.remove('show')
} $('#modalBg').onclick = e => {
    if (e.target.id === 'modalBg') closeModal()
}; document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal()
});
// Initial demo login. All demo records are editable and persist in this browser.
login();
function assetOptions(selected = '') {
    return db.assets.map(a => `<option value="${a.id}" ${a.id === selected ? 'selected' : ''}>${a.id} — ${esc(a.name)} (${esc(a.location)})</option>`).join('')
}
const NAV = [
    ['dashboard', '▦', 'Dashboard', 'RINGKASAN'],
    ['reports', '!', 'Laporan Kerusakan', 'OPERASIONAL'],
    ['workorders', '🛠', 'Work Order'],
    ['assets', '▣', 'Inventaris Aset'],
    ['pm', '◷', 'Preventive Maintenance'],
    ['calibration', '⌁', 'Kalibrasi & Uji'],
    ['parts', '▤', 'Suku Cadang'],
    ['vendors', '♧', 'Vendor & Kontrak'],
    ['analytics', '▥', 'Analitik & Laporan', 'MANAJEMEN'],
    ['audit', '◉', 'Audit Trail']
];
function save(k) {
    localStorage.setItem('ips2_' + k, JSON.stringify(db[k]))
} function persist() {
    Object.keys(db).forEach(save)
}
function render() {
    if (!user) return login();
    $('#root').innerHTML = `<div class="app">\
<aside class="sidebar">\
<div class="brand">\
<span class="brand-mark">+</span>\
<span>SIMRS <small>MODUL IPS</small>\
</span>\
</div>\
<div class="nav">${NAV.map(n => `${n[3] ? `<div class="nav-label">${n[3]}</div>` : ''}<button data-view="${n[0]}" class="${view === n[0] ? 'active' : ''}">\
<span class="ico">${n[1]}</span>${n[2]}</button>`).join('')}</div>\
<div class="side-bottom">\
<div class="user-mini">\
<div class="avatar">${user.name.split(' ').map(x => x[0]).slice(0, 2).join('')}</div>\
<div>\
<b>${esc(user.name)}</b>\
<small>${roleName[user.role]}</small>\
</div>\
</div>\
<button class="btn secondary small" id="logout" style="width:100%">Keluar</button>\
</div>\
</aside>\
<section class="main">\
<header class="topbar">\
<div class="crumb">Rumah Sakit / <b>${NAV.find(n => n[0] === view)?.[2] || 'Dashboard'}</b>\
</div>\
<div class="top-actions">\
<span class="pill">● Sistem Operasional</span>\
<span class="muted">${date(new Date())}</span>\
</div>\
</header>\
<main class="content" id="page">\
</main>\
</section>\
</div>`;
    $('#logout').onclick = () => {
        user = null;
        login()
    };
    document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => {
        view = b.dataset.view;
        render()
    });
    ({ dashboard, reports, workorders, assets, pm, calibration, parts, vendors, analytics, audit })[view]();
}
function stat(label, num, sub, icon, tint) {
    return `<div class="stat" style="--tint:${tint}">\
<span class="sicon">${icon}</span>\
<label>${label}</label>\
<strong>${num}</strong>\
<small>${sub}</small>\
</div>`
}
// Initial demo login. All demo records are editable and persist in this browser.
login();
