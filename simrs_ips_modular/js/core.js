const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const iso = (days = 0) => new Date(Date.now() + days * 86400000).toISOString(); const date = t => t ? new Date(t).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'; const dt = t => t ? new Date(t).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-';
// Data contoh untuk mode demonstrasi frontend Tahap 1.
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

let db = {};
Object.keys(defaults).forEach(key => { db[key] = []; });
let user = null;
let view = 'dashboard';
let filters = {};

const roleName = {
    nakes: 'Tenaga Kesehatan',
    teknisi: 'Teknisi IPS',
    admin: 'Administrator'
};
const asset = id => db.assets.find(item => item.id === id);
const isTech = () => Boolean(user && ['teknisi', 'admin'].includes(user.role));
const isAdmin = () => user?.role === 'admin';

function toast(message, type = 'info') {
    const element = $('#toast');
    if (!element) return;
    element.textContent = message;
    element.dataset.type = type;
    element.classList.add('show');
    window.clearTimeout(toast.timeoutId);
    toast.timeoutId = window.setTimeout(() => element.classList.remove('show'), 2800);
}

function logAudit(action, detail) {
    const entry = {
        at: new Date().toISOString(),
        by: user?.name || 'Sistem',
        action,
        detail
    };
    db.audit.unshift(entry);
    db.audit = db.audit.slice(0, 250);
    dbAudit(entry);
}

function bindGo() {
    document.querySelectorAll('[data-go]').forEach(button => {
        button.onclick = () => {
            view = button.dataset.go;
            render();
        };
    });
}

function bindWO() {
    document.querySelectorAll('[data-wo]').forEach(row => {
        row.onclick = () => woDetail(row.dataset.wo);
    });
}

const RESULT_BADGE_CLASSES = {
    gagal: 'b-failed',
    'tidak memenuhi': 'b-noncompliant',
    memenuhi: 'b-compliant'
};

function badge(text, extraClass = '') {
    const value = String(text).toLowerCase();
    const className = RESULT_BADGE_CLASSES[value] || (
        ['tinggi', 'kritis', 'rusak', 'terlambat', 'ditolak', 'overdue'].some(word => value.includes(word))
            ? 'b-red'
            : ['menunggu', 'perlu perhatian', 'perlu tindak lanjut', 'stok rendah', 'sedang', 'dalam review'].some(word => value.includes(word))
                ? 'b-amber'
                : ['dalam pengerjaan', 'dalam tindak lanjut', 'terjadwal', 'proses', 'diajukan'].some(word => value.includes(word))
                    ? 'b-blue'
                    : ['selesai', 'ditutup', 'baik', 'lulus', 'disetujui', 'sertifikat berlaku', 'tersedia', 'aktif'].some(word => value.includes(word))
                        ? 'b-green'
                        : value.includes('kalibrasi') ? 'b-purple' : 'b-gray'
    );
    return `<span class="badge ${className}${extraClass ? ` ${extraClass}` : ''}">${esc(text)}</span>`;
}

function head(title, subtitle, button = '') {
    return `
        <div class="page-head">
            <div>
                <div class="eyebrow">INSTALASI PEMELIHARAAN SARANA</div>
                <h1>${title}</h1>
                <p>${subtitle}</p>
            </div>
            ${button}
        </div>`;
}

function login() {
    $('#root').innerHTML = `
        <main class="auth-shell">
            <section class="auth-aside" aria-label="Informasi aplikasi">
                <div class="auth-aside-inner">
                    ${brandMarkup()}
                    <div class="auth-intro">
                        <span class="auth-kicker">HOSPITAL FACILITY & ASSET MANAGEMENT</span>
                        <h1>Operasional sarana rumah sakit, lebih terkelola.</h1>
                        <p>Portal pengelolaan aset, laporan kerusakan, pemeliharaan, kalibrasi, dan layanan teknis dalam satu sistem.</p>
                    </div>
                    <div class="auth-feature-list">
                        <div><span class="feature-mark">01</span><span><b>Pemantauan aset</b><small>Informasi kondisi dan lokasi aset.</small></span></div>
                        <div><span class="feature-mark">02</span><span><b>Alur pemeliharaan</b><small>Laporan, penugasan, dan progres pekerjaan.</small></span></div>
                        <div><span class="feature-mark">03</span><span><b>Riwayat operasional</b><small>Catatan aktivitas dan jadwal berkala.</small></span></div>
                    </div>
                    <div class="auth-aside-footer">SIMRS IPS · APLIKASI SIMULASI AKADEMIK</div>
                </div>
            </section>

            <section class="auth-main">
                <form class="auth-card" id="loginForm" novalidate>
                    <div class="auth-card-heading">
                        <span class="status-dot"></span><span>PORTAL INTERNAL</span>
                    </div>
                    <h2>Masuk ke akun Anda</h2>
                    <p class="auth-subtitle">Masukkan email dan password akun SIMRS yang sudah terdaftar.</p>

                    <div class="field">
                        <label for="email">Email</label>
                        <input id="email" name="email" type="email" autocomplete="username" placeholder="nama@rumahsakit.id" required>
                    </div>
                    <div class="field">
                        <label for="password">Password</label>
                        <div class="password-wrap">
                            <input id="password" name="password" type="password" autocomplete="current-password" placeholder="Masukkan password" required>
                            <button class="password-toggle" type="button" id="togglePassword" aria-label="Tampilkan password">Lihat</button>
                        </div>
                    </div>
                    <div id="loginErr" class="form-message" role="status" aria-live="polite"></div>
                    <button class="btn auth-submit" type="submit">Masuk <span aria-hidden="true">→</span></button>
                    <p class="auth-footnote">Belum memiliki akun? <a href="signup.html">Daftar sebagai pengguna</a></p>
                </form>
            </section>
        </main>`;

    $('#togglePassword')?.addEventListener('click', () => {
        const input = $('#password');
        const visible = input.type === 'password';
        input.type = visible ? 'text' : 'password';
        $('#togglePassword').textContent = visible ? 'Sembunyi' : 'Lihat';
        $('#togglePassword').setAttribute('aria-label', visible ? 'Sembunyikan password' : 'Tampilkan password');
    });

    $('#loginForm').onsubmit = async event => {
        event.preventDefault();
        const button = event.submitter || event.target.querySelector('[type="submit"]');
        const message = $('#loginErr');
        button.disabled = true;
        message.textContent = 'Memeriksa akun ke server SIMRS...';
        message.className = 'form-message is-info';
        try {
            user = await dbLogin($('#email').value.trim(), $('#password').value);
            await dbLoadAll();
            view = 'dashboard';
            render();
        } catch (error) {
            user = null;
            message.textContent = error.message || 'Tidak dapat masuk. Periksa email dan password.';
            message.className = 'form-message is-error';
            button.disabled = false;
        }
    };
}

function showModal(title, body) {
    $('#modal').innerHTML = `
        <div class="modal-head">
            <div><div class="eyebrow">SIMRS IPS</div><h2 id="modalTitle">${title}</h2></div>
            <button class="x" data-close aria-label="Tutup">×</button>
        </div>
        ${body}`;
    $('#modalBg').classList.add('show');
    $('#modal').querySelectorAll('[data-close]').forEach(button => button.onclick = closeModal);
}

function closeModal() {
    $('#modalBg').classList.remove('show');
}

$('#modalBg')?.addEventListener('click', event => {
    if (event.target.id === 'modalBg') closeModal();
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeModal();
});

function assetOptions(selected = '') {
    return db.assets.map(item => `<option value="${esc(item.id)}" ${item.id === selected ? 'selected' : ''}>${esc(item.id)} — ${esc(item.name)} (${esc(item.location)})</option>`).join('');
}

const NAV = [
    ['dashboard', '▦', 'Dashboard', 'RINGKASAN'],
    ['reports', '▤', 'Laporan Kerusakan', 'OPERASIONAL'],
    ['workorders', '⌁', 'Work Order'],
    ['assets', '◇', 'Inventaris Aset'],
    ['pm', '◷', 'Preventive Maintenance'],
    ['calibration', '⊙', 'Kalibrasi & Uji'],
    ['parts', '▧', 'Suku Cadang'],
    ['vendors', '▱', 'Vendor & Kontrak'],
    ['analytics', '▥', 'Analitik & Laporan', 'MANAJEMEN'],
    ['audit', '◉', 'Audit Trail'],
    ['users', '♙', 'Manajemen Pengguna', 'MANAJEMEN']
];

function save(key) {
    return dbSave(key);
}
function persist() {
    Object.keys(db).forEach(save);
}

function getNotifications() {
    const items = [];
    (db.reports || []).filter(report => report.status === 'Menunggu Verifikasi' && (isTech() || report.reportedBy === user?.name)).forEach(report => {
        items.push({ level: 'warning', title: 'Laporan perlu diverifikasi', description: `${report.id} · ${report.unit || 'Unit belum diisi'}`, view: 'reports' });
    });
    if (isTech()) (db.pm || []).filter(task => task.status === 'Terlambat' || new Date(task.due) < new Date()).forEach(task => {
        items.push({ level: 'danger', title: 'Preventive maintenance terlambat', description: `${task.id} · ${asset(task.asset)?.name || task.asset}`, view: 'pm' });
    });
    if (isTech()) (db.cal || []).filter(item => item.due && new Date(item.due) <= new Date(Date.now() + 30 * 86400000)).forEach(item => {
        items.push({ level: 'warning', title: 'Jadwal kalibrasi mendekati jatuh tempo', description: `${asset(item.asset)?.name || item.asset} · ${date(item.due)}`, view: 'calibration' });
    });
    if (isTech()) (db.parts || []).filter(part => Number(part.stock) <= Number(part.min)).forEach(part => {
        items.push({ level: 'warning', title: 'Stok suku cadang mencapai batas minimum', description: `${part.name} · Stok ${part.stock} ${part.unit || ''}`, view: 'parts' });
    });
    return items;
}

function openNotifications() {
    const items = getNotifications();
    showModal(`Notifikasi (${items.length})`, items.length ? `
        <div class="notification-list">
            ${items.map((item, index) => `
                <button type="button" class="notification-item" data-notification-index="${index}">
                    <span class="notification-indicator ${item.level}"></span>
                    <span><b>${esc(item.title)}</b><small>${esc(item.description)}</small></span>
                    <span class="notification-arrow">→</span>
                </button>`).join('')}
        </div>` : '<div class="empty-state"><b>Tidak ada notifikasi baru</b><p>Semua pengingat operasional akan muncul di sini.</p></div>');
    document.querySelectorAll('[data-notification-index]').forEach(button => {
        button.addEventListener('click', () => {
            const item = items[Number(button.dataset.notificationIndex)];
            closeModal();
            view = item.view;
            render();
        });
    });
}

function globalSearchRecords() {
    const records = [];
    db.assets.forEach(item => records.push({ type: 'asset', id: item.id, title: item.name, meta: `${item.id} · ${item.location}`, view: 'assets' }));
    db.reports.filter(item => isTech() || item.reportedBy === user?.name).forEach(item => records.push({ type: 'report', id: item.id, title: item.problem || 'Laporan Kerusakan', meta: `${item.id} · ${item.unit || '-'}`, view: 'reports' }));
    if (isTech()) {
        db.wo.forEach(item => records.push({ type: 'wo', id: item.id, title: item.problem || 'Work Order', meta: `${item.id} · ${item.status}`, view: 'workorders' }));
        db.parts.forEach(item => records.push({ type: 'part', id: item.id, title: item.name, meta: `${item.id} · ${item.sku || ''}`, view: 'parts' }));
        db.vendors.forEach(item => records.push({ type: 'vendor', id: item.id, title: item.name, meta: `${item.id} · Vendor`, view: 'vendors' }));
    }
    return records;
}

function bindGlobalSearch() {
    const input = $('#globalSearch');
    const results = $('#globalSearchResults');
    if (!input || !results) return;
    input.addEventListener('input', () => {
        const query = input.value.trim().toLowerCase();
        if (query.length < 2) {
            results.hidden = true;
            results.innerHTML = '';
            return;
        }
        const matches = globalSearchRecords().filter(item => `${item.id} ${item.title} ${item.meta}`.toLowerCase().includes(query)).slice(0, 8);
        results.innerHTML = matches.length ? matches.map(item => `
            <button type="button" class="search-result" data-search-type="${item.type}" data-search-id="${esc(item.id)}" data-search-view="${item.view}">
                <span class="search-result-icon">${item.type === 'asset' ? '◇' : item.type === 'wo' ? '⌁' : item.type === 'report' ? '▤' : item.type === 'part' ? '▧' : '▱'}</span>
                <span><b>${esc(item.title)}</b><small>${esc(item.meta)}</small></span>
            </button>`).join('') : '<div class="search-empty">Tidak ada data yang cocok.</div>';
        results.hidden = false;
        results.querySelectorAll('[data-search-id]').forEach(button => {
            button.addEventListener('click', () => {
                const { searchType, searchId, searchView } = button.dataset;
                input.value = '';
                results.hidden = true;
                view = searchView;
                render();
                if (searchType === 'asset') assetDetail(searchId);
                if (searchType === 'wo') woDetail(searchId);
                if (searchType === 'report') incidentDetail(searchId);
            });
        });
    });
    document.addEventListener('click', event => {
        if (!event.target.closest('.global-search-wrap')) results.hidden = true;
    });
    input.addEventListener('keydown', event => {
        if (event.key === 'Escape') results.hidden = true;
    });
}


async function openProfileModal() {
    try {
        const result = await apiRequest('/auth/me');
        const profile = result.user || user;
        showModal('Profil Saya', `
            <form id="profileForm">
                <div class="form-grid">
                    <div class="field span2"><label>Nama lengkap</label><input name="fullName" value="${esc(profile.name || '')}" required maxlength="150"></div>
                    <div class="field"><label>Email</label><input type="email" name="email" value="${esc(profile.email || '')}" required></div>
                    <div class="field"><label>Nomor telepon</label><input name="phone" value="${esc(profile.phone || '')}" placeholder="08xxxxxxxxxx"></div>
                    <div class="field span2"><label>Unit / Instalasi</label><input name="unit" value="${esc(profile.unit || '')}" required></div>
                </div>
                <hr>
                <p class="muted">Kosongkan bagian password jika tidak ingin menggantinya.</p>
                <div class="form-grid">
                    <div class="field span2"><label>Password saat ini</label><input type="password" name="currentPassword" autocomplete="current-password"></div>
                    <div class="field"><label>Password baru</label><input type="password" name="newPassword" autocomplete="new-password" minlength="8"></div>
                    <div class="field"><label>Konfirmasi password baru</label><input type="password" name="confirmPassword" autocomplete="new-password" minlength="8"></div>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn secondary" data-close>Batal</button>
                    <button class="btn">Simpan Profil</button>
                </div>
            </form>
        `);
        $('#profileForm').onsubmit = async event => {
            event.preventDefault();
            const data = Object.fromEntries(new FormData(event.target));
            if (data.newPassword && data.newPassword !== data.confirmPassword) {
                toast('Konfirmasi password baru tidak sama.', 'error');
                return;
            }
            delete data.confirmPassword;
            try {
                const updated = await apiRequest('/auth/profile', { method: 'PATCH', body: data });
                user = updated.user;
                closeModal();
                render();
                toast('Profil berhasil diperbarui.');
            } catch (error) {
                toast(error.message || 'Profil gagal diperbarui.', 'error');
            }
        };
    } catch (error) {
        toast(error.message || 'Profil tidak dapat dimuat.', 'error');
    }
}

function render() {
    if (!user) return login();
    if (!isAdmin() && view === 'users') {
    view = 'dashboard';
    }
    if (!isTech() && ['workorders', 'pm', 'calibration', 'parts', 'vendors', 'analytics', 'audit'].includes(view)) view = 'reports';

    const visibleNav = isAdmin()
    ? NAV
    : isTech()
        ? NAV.filter(item => item[0] !== 'users')
        : NAV.filter(item => ['dashboard', 'reports', 'assets'].includes(item[0]));
    const initials = user.name.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
    const notifications = getNotifications();
    const dashboardItem = visibleNav.find(item => item[0] === 'dashboard');
    const operationalItems = visibleNav.filter(item => !['dashboard', 'analytics', 'audit'].includes(item[0]));
    const managementItems = visibleNav.filter(item => ['analytics', 'audit', 'users'].includes(item[0]));
    const currentItem = NAV.find(item => item[0] === view);
    const currentSection = ['analytics', 'audit', 'users'].includes(view) ? 'Manajemen': view === 'dashboard' ? 'Ringkasan' : 'Operasional';
    const makeNavItem = item => `
        <button type="button" class="dropdown-link ${view === item[0] ? 'active' : ''}" data-view="${item[0]}" ${view === item[0] ? 'aria-current="page"' : ''}>
            <span class="dropdown-link-icon">${item[1]}</span><span>${item[2]}</span>
            ${view === item[0] ? '<span class="dropdown-check">✓</span>' : ''}
        </button>`;

    $('#root').innerHTML = `
        <div class="app app-redesign" id="appShell">
            <div class="utility-strip">
                <div class="utility-inner">
                    <span class="utility-label"><span class="utility-dot"></span> PORTAL OPERASIONAL RUMAH SAKIT</span>
                    <div class="utility-right"><span class="utility-role">${esc(roleName[user.role] || user.role)}</span><span class="utility-divider"></span><span>SIMRS IPS · SISTEM TERINTEGRASI</span></div>
                </div>
            </div>

            <header class="site-header">
                <div class="site-header-inner">
                    <button type="button" class="site-brand" aria-label="SIMRS IPS Dashboard" data-view="dashboard">
                        ${brandMarkup('compact')}
                    </button>

                    <nav class="main-nav" aria-label="Navigasi utama">
                        ${dashboardItem ? `<button type="button" class="main-nav-link ${view === 'dashboard' ? 'active' : ''}" data-view="dashboard">Dashboard</button>` : ''}
                        ${operationalItems.length ? `
                            <details class="nav-dropdown">
                                <summary class="main-nav-link ${operationalItems.some(item => item[0] === view) ? 'active' : ''}">Operasional <span class="nav-chevron">⌄</span></summary>
                                <div class="nav-dropdown-panel"><div class="dropdown-heading">MODUL OPERASIONAL</div>${operationalItems.map(makeNavItem).join('')}</div>
                            </details>` : ''}
                        ${managementItems.length ? `
                            <details class="nav-dropdown">
                                <summary class="main-nav-link ${managementItems.some(item => item[0] === view) ? 'active' : ''}">Manajemen <span class="nav-chevron">⌄</span></summary>
                                <div class="nav-dropdown-panel"><div class="dropdown-heading">PENGELOLAAN SISTEM</div>${managementItems.map(makeNavItem).join('')}</div>
                            </details>` : ''}
                    </nav>

                    <div class="header-actions">
                        <div class="global-search-wrap">
                            <span class="search-icon">⌕</span>
                            <input id="globalSearch" type="search" placeholder="Cari aset, WO, laporan..." autocomplete="off" aria-label="Pencarian global">
                            <kbd>Ctrl K</kbd>
                            <div class="global-search-results" id="globalSearchResults" hidden></div>
                        </div>
                        <button class="icon-btn notification-btn" id="notificationButton" type="button" aria-label="Notifikasi" title="Notifikasi">
                            ♧${notifications.length ? `<span class="notification-count">${notifications.length > 9 ? '9+' : notifications.length}</span>` : ''}
                        </button>
                        <button class="icon-btn header-refresh" id="refreshData" type="button" aria-label="Muat ulang data" title="Muat ulang data">↻</button>
                        <button type="button" class="header-user profile-trigger" id="profileButton" title="Edit profil">
                            <span class="avatar">${esc(initials)}</span>
                            <span class="header-user-copy"><b>${esc(user.name)}</b><small>${esc(roleName[user.role] || user.role)}</small></span>
                        </button>
                        <button class="logout-control" id="logout" type="button" title="Keluar">Keluar <span aria-hidden="true">↗</span></button>
                    </div>
                </div>
            </header>

            <div class="page-context">
                <div class="page-context-inner">
                    <div class="page-context-left">
                        ${view !== 'dashboard' ? '<button type="button" class="back-dashboard" id="backDashboard" aria-label="Kembali ke dashboard" title="Kembali ke dashboard">←</button>' : ''}
                        <div class="breadcrumb"><span>SIMRS IPS</span><span class="breadcrumb-separator">/</span><b>${currentSection}</b><span class="breadcrumb-separator">/</span><strong>${currentItem?.[2] || 'Dashboard'}</strong></div>
                    </div>
                    <span class="page-context-date">${date(new Date())}</span>
                </div>
            </div>

            <main class="content" id="page"></main>
            <footer class="app-footer"><span>SIMRS IPS · Instalasi Pemeliharaan Sarana</span><span>Portal operasional untuk mendukung keandalan fasilitas rumah sakit</span></footer>
        </div>`;

    $('#profileButton')?.addEventListener('click', openProfileModal);
    $('#logout').onclick = async () => {
        try {
            await dbLogout();
        } catch (error) {
            console.error('Logout server gagal:', error);
        } finally {
            user = null;
            login();
        }
    };
    $('#refreshData').onclick = async () => {
        try {
            await dbLoadAll();
            render();
            toast('Data berhasil dimuat ulang dari server MySQL.');
        } catch (error) {
            toast(error.message || 'Data tidak dapat dimuat ulang.', 'error');
        }
    };
    $('#notificationButton').onclick = () => {
        closeAllNavDropdowns();
        openNotifications();
    };

    // Dropdown navigasi: satu menu terbuka dalam satu waktu dan tertutup saat klik di luar.
    const navDropdowns = [...document.querySelectorAll('.nav-dropdown')];
    navDropdowns.forEach(dropdown => {
        dropdown.addEventListener('toggle', () => {
            if (dropdown.open) {
                navDropdowns.forEach(other => {
                    if (other !== dropdown) other.open = false;
                });
            }
        });
    });
    document.addEventListener('click', event => {
        if (!event.target.closest('.main-nav')) closeAllNavDropdowns();
    });
    function closeAllNavDropdowns() {
        document.querySelectorAll('.nav-dropdown[open]').forEach(dropdown => {
            dropdown.open = false;
        });
    }

    $('#backDashboard')?.addEventListener('click', () => {
        closeAllNavDropdowns();
        view = 'dashboard';
        render();
    });

    document.querySelectorAll('[data-view]').forEach(button => {
        button.onclick = event => {
            if (button.closest('.nav-dropdown')) {
                const openMenu = button.closest('.nav-dropdown');
                openMenu.open = false;
            }
            view = button.dataset.view;
            render();
        };
    });
    bindGlobalSearch();

    const pageRenderers = {
    dashboard,
    reports,
    workorders,
    assets,
    pm,
    calibration,
    parts,
    vendors,
    analytics,
    audit,
    users: adminUsers
    };
    if (typeof pageRenderers[view] === 'function') pageRenderers[view]();
    else {
        view = 'dashboard';
        dashboard();
    }
}

function stat(label, number, subtitle, icon, tint, iconColor = '#537e93') {
    return `
        <div class="stat" style="--tint:${tint};--icon-color:${iconColor}">
            <span class="sicon" aria-hidden="true">${icon}</span>
            <label>${label}</label>
            <strong>${number}</strong>
            <small>${subtitle}</small>
        </div>`;
}

// bootstrapApp() dipanggil dari akhir index.html setelah adapter API dan seluruh modul dimuat.


document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        const search = document.getElementById('globalSearch');
        if (search) search.focus();
    }
});
