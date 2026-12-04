
function workorders() {
    if (!isTech()) {
        $('#page').innerHTML = head(
            'Work Order',
            'Work Order teknis dikelola oleh Teknisi IPS dan Administrator.',
            '<button class="btn" id="goReports">Lihat Laporan Kerusakan</button>'
        ) + `
        <div class="panel">
            <h3>Pelaporan Kerusakan Peralatan</h3>
            <p class="muted">Untuk melaporkan kerusakan peralatan, silakan gunakan menu Laporan Kerusakan.</p>
            <button class="btn" id="goReports2">Buka Laporan Kerusakan</button>
        </div>`;

        $('#goReports')?.addEventListener('click', () => {
            view = 'reports';
            render();
        });
        $('#goReports2')?.addEventListener('click', () => {
            view = 'reports';
            render();
        });
        return;
    }

    let q = filters.woq || '';
    let st = filters.wost || '';
    let tp = filters.wotp || '';

    let list = db.wo.filter(w =>
        (!st || w.status === st) &&
        (!tp || w.type === tp) &&
        [w.id, w.problem, w.reportedBy, w.unit, asset(w.asset)?.name]
            .join(' ')
            .toLowerCase()
            .includes(q.toLowerCase())
    ).sort((a, b) => b.reported.localeCompare(a.reported));

    $('#page').innerHTML = head(
        'Manajemen Work Order',
        'Kelola permintaan layanan, diagnosis, penugasan teknisi, downtime, biaya, dan verifikasi pekerjaan.',
        '<button class="btn" id="addWO">＋ Buat Work Order</button>'
    ) + `
    <div class="cards">
        ${stat('Total WO', db.wo.length, 'Seluruh permintaan', '▤', '#e8f3f5')}
        ${stat('Menunggu', db.wo.filter(w => w.status === 'Menunggu').length, 'Belum ditangani', '◷', '#fff5df')}
        ${stat('Dalam pengerjaan', db.wo.filter(w => w.status === 'Dalam Pengerjaan' || w.status === 'Menunggu Suku Cadang').length, 'Aktif', '🛠', '#eaf3fc')}
        ${stat('Selesai', db.wo.filter(w => w.status === 'Selesai').length, 'Sudah diverifikasi', '✓', '#e8f6ee')}
    </div>

    <div class="panel">
        <div class="filters">
            <input id="woq" placeholder="Cari ID, aset, unit, pelapor..." value="${esc(q)}">
            <select id="wost">
                <option value="">Semua status</option>
                ${['Menunggu', 'Dalam Pengerjaan', 'Menunggu Suku Cadang', 'Menunggu Vendor', 'Selesai', 'Ditutup'].map(x =>
                    `<option value="${x}" ${st === x ? 'selected' : ''}>${x}</option>`
                ).join('')}
            </select>
            <select id="wotp">
                <option value="">Semua jenis</option>
                ${['Korektif', 'Preventif', 'Inspeksi', 'Instalasi', 'Relokasi'].map(x =>
                    `<option value="${x}" ${tp === x ? 'selected' : ''}>${x}</option>`
                ).join('')}
            </select>
        </div>

        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>ID / Tanggal</th>
                        <th>Aset / Lokasi</th>
                        <th>Jenis</th>
                        <th>Prioritas</th>
                        <th>Teknisi</th>
                        <th>Target</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${list.map(w => `
                        <tr class="clickable" data-wo="${esc(w.id)}">
                            <td><b>${esc(w.id)}</b><small>${date(w.reported)}</small></td>
                            <td><b>${esc(asset(w.asset)?.name || w.asset)}</b><small>${esc(w.unit)}</small></td>
                            <td>${esc(w.type)}</td>
                            <td>${badge(w.priority)}</td>
                            <td>${esc(w.assigned)}</td>
                            <td>${date(w.target)}</td>
                            <td>${badge(w.status)}</td>
                        </tr>
                    `).join('') || '<tr><td colspan="7" class="empty">Tidak ada work order.</td></tr>'}
                </tbody>
            </table>
        </div>
    </div>`;

    $('#woq').oninput = e => {
        filters.woq = e.target.value;
        workorders();
    };

    $('#wost').onchange = e => {
        filters.wost = e.target.value;
        workorders();
    };

    $('#wotp').onchange = e => {
        filters.wotp = e.target.value;
        workorders();
    };

    $('#addWO')?.addEventListener('click', () => woModal());
    bindWO();
}


function woModal(w = null) {
    if (!isTech()) return;

    let edit = !!w;

    showModal(`${edit ? 'Edit' : 'Buat'} Work Order`, `
    <form id="woForm">
        <div class="form-grid">
            <div class="field">
                <label>Aset</label>
                <select name="asset" required>${assetOptions(w?.asset || '')}</select>
            </div>

            <div class="field">
                <label>Jenis pekerjaan</label>
                <select name="type">
                    ${['Korektif', 'Preventif', 'Inspeksi', 'Instalasi', 'Relokasi'].map(x =>
                        `<option ${w?.type === x ? 'selected' : ''}>${x}</option>`
                    ).join('')}
                </select>
            </div>

            <div class="field">
                <label>Prioritas</label>
                <select name="priority">
                    ${['Rendah', 'Sedang', 'Tinggi', 'Kritis'].map(x =>
                        `<option ${w?.priority === x ? 'selected' : ''}>${x}</option>`
                    ).join('')}
                </select>
            </div>

            <div class="field">
                <label>Penanggung jawab teknisi</label>
                <input name="assigned" value="${esc(w?.assigned || 'Budi Santoso')}" required>
            </div>

            <div class="field">
                <label>Target penyelesaian</label>
                <input type="date" name="target" value="${(w?.target || iso(2)).slice(0, 10)}" required>
            </div>

            <div class="field">
                <label>Status</label>
                <select name="status">
                    ${['Menunggu', 'Dalam Pengerjaan', 'Menunggu Suku Cadang', 'Menunggu Vendor', 'Selesai', 'Ditutup'].map(x =>
                        `<option ${w?.status === x ? 'selected' : ''}>${x}</option>`
                    ).join('')}
                </select>
            </div>

            <div class="field span2">
                <label>Uraian masalah / ruang lingkup pekerjaan</label>
                <textarea name="problem" required>${esc(w?.problem || '')}</textarea>
            </div>

            <div class="field">
                <label>Analisis akar masalah</label>
                <input name="root" value="${esc(w?.root || '')}">
            </div>

            <div class="field">
                <label>Downtime (jam)</label>
                <input name="downtime" type="number" min="0" value="${w?.downtime || 0}">
            </div>

            <div class="field span2">
                <label>Tindakan teknis / hasil pekerjaan</label>
                <textarea name="action">${esc(w?.action || '')}</textarea>
            </div>
        </div>

        <div class="modal-actions">
            <button type="button" class="btn secondary" data-close>Batal</button>
            <button class="btn">Simpan Work Order</button>
        </div>
    </form>`);

    $('#woForm').onsubmit = e => {
        e.preventDefault();

        let d = Object.fromEntries(new FormData(e.target));
        let a = asset(d.asset);

        if (!a) {
            toast('Aset tidak ditemukan');
            return;
        }

        if (edit) {
            let oldStatus = w.status;

            Object.assign(w, {
                ...d,
                unit: a.location,
                downtime: +d.downtime
            });

            w.log = w.log || [];
            w.log.push({
                at: iso(),
                title: 'Work order diperbarui',
                note: `Status: ${oldStatus} → ${d.status}. ${d.action || 'Data pekerjaan diperbarui.'}`,
                by: user.name
            });
        } else {
            let id = 'WO-' + String(26042 + db.wo.length).padStart(5, '0');

            w = {
                id,
                ...d,
                unit: a.location,
                reportedBy: user.name,
                reported: iso(),
                downtime: +d.downtime,
                cost: 0,
                parts: '',
                log: [{
                    at: iso(),
                    title: 'Work order dibuat',
                    note: d.problem,
                    by: user.name
                }]
            };

            db.wo.unshift(w);
        }

        if (d.status === 'Selesai' && a.condition === 'Rusak') {
            a.condition = 'Perlu Perhatian';
        }

        save('wo');
        save('assets');

        if (w.sourceReportId) {
            syncIncidentFromWO(w);
        }

        logAudit(edit ? 'Perbarui work order' : 'Buat work order', w.id);

        closeModal();
        toast('Work order tersimpan');
        render();
    };
}


function woDetail(id) {
    let w = db.wo.find(x => x.id === id);
    if (!w) return;

    let a = asset(w.asset);

    showModal(`Detail ${w.id}`, `
    <div class="layout-2">
        <div>
            <h3>${esc(a?.name || w.asset)}</h3>
            <p class="muted">${esc(w.id)} · ${esc(w.unit)} · ${date(w.reported)}</p>

            ${badge(w.status)} ${badge(w.priority)}

            ${w.sourceReportId ? `
                <p style="margin-top:15px">
                    <b>Sumber laporan Nakes</b><br>
                    ${esc(w.sourceReportId)}
                </p>
            ` : ''}

            <p style="margin-top:15px">
                <b>Deskripsi</b><br>${esc(w.problem)}
            </p>

            <p>
                <b>Analisis akar masalah</b><br>${esc(w.root || 'Belum diisi')}
            </p>

            <p>
                <b>Tindakan teknis</b><br>${esc(w.action || 'Belum diisi')}
            </p>

            <p>
                <b>Downtime</b><br>${w.downtime || 0} jam
            </p>

            <p>
                <b>Biaya</b><br>Rp ${Number(w.cost || 0).toLocaleString('id-ID')}
            </p>
        </div>

        <div>
            <h3>Riwayat aktivitas</h3>
            <div class="timeline">
                ${(w.log || []).slice().reverse().map(l => `
                    <div class="event">
                        <b>${esc(l.title)}</b>
                        <p>${esc(l.note)}</p>
                        <small>${esc(l.by)} · ${dt(l.at)}</small>
                    </div>
                `).join('')}
            </div>
        </div>
    </div>

    <div class="modal-actions">
        ${isTech() ? `
            <button class="btn secondary" id="editWO">Edit / Update</button>
            <button class="btn" id="addNote">Tambah Catatan</button>
        ` : ''}
        <button class="btn secondary" data-close>Tutup</button>
    </div>`);

    $('#editWO')?.addEventListener('click', () => woModal(w));
    $('#addNote')?.addEventListener('click', () => noteModal(w));
}


function noteModal(w) {
    if (!isTech()) return;

    showModal('Tambah catatan work order', `
    <form id="noteForm">
        <div class="field">
            <label>Jenis catatan</label>
            <select name="title">
                <option>Diagnosis teknis</option>
                <option>Penggantian komponen</option>
                <option>Menunggu suku cadang</option>
                <option>Koordinasi vendor</option>
                <option>Uji fungsi</option>
                <option>Verifikasi pengguna</option>
                <option>Catatan lainnya</option>
            </select>
        </div>

        <div class="field">
            <label>Catatan detail</label>
            <textarea name="note" required></textarea>
        </div>

        <div class="field">
            <label>Biaya pekerjaan (Rp)</label>
            <input name="cost" type="number" min="0" value="0">
        </div>

        <div class="modal-actions">
            <button type="button" class="btn secondary" data-close>Batal</button>
            <button class="btn">Simpan Catatan</button>
        </div>
    </form>`);

    $('#noteForm').onsubmit = e => {
        e.preventDefault();

        let d = Object.fromEntries(new FormData(e.target));

        w.log = w.log || [];
        w.log.push({
            at: iso(),
            title: d.title,
            note: d.note,
            by: user.name
        });

        w.cost = (w.cost || 0) + Number(d.cost);

        save('wo');
        logAudit('Tambah catatan WO', w.id);

        closeModal();
        woDetail(w.id);
        toast('Catatan ditambahkan');
    };
}


// ============================================
// LAPORAN KERUSAKAN - TENAGA KESEHATAN
// ============================================

function reports() {
    let allReports = db.reports || [];

    // Nakes hanya dapat melihat laporan miliknya sendiri.
    let list = isTech()
        ? allReports
        : allReports.filter(r => r.reportedBy === user.name);

    list = list.slice().sort((a, b) =>
        b.reported.localeCompare(a.reported)
    );

    let pending = list.filter(r => r.status === 'Menunggu Verifikasi').length;
    let progress = list.filter(r => r.status === 'Dalam Tindak Lanjut').length;
    let completed = list.filter(r => r.status === 'Selesai').length;

    $('#page').innerHTML = head(
        'Laporan Kerusakan',
        isTech()
            ? 'Kelola dan verifikasi laporan kerusakan peralatan dari tenaga kesehatan.'
            : 'Laporkan kerusakan peralatan dan pantau tindak lanjut laporan.',
        !isTech() ? '<button class="btn" id="newIncident">＋ Laporkan Kerusakan</button>' : ''
    ) + `
    <div class="cards">
        ${stat('Total Laporan', list.length, 'Seluruh laporan', '▤', '#e8f3f5')}
        ${stat('Menunggu Verifikasi', pending, 'Belum ditindaklanjuti', '◷', '#fff5df')}
        ${stat('Dalam Tindak Lanjut', progress, 'Sedang diproses', '🛠', '#eaf3fc')}
        ${stat('Selesai', completed, 'Sudah diselesaikan', '✓', '#e8f6ee')}
    </div>

    <div class="panel">
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>ID / Tanggal</th>
                        <th>Aset</th>
                        <th>Unit</th>
                        <th>Pelapor</th>
                        <th>Prioritas</th>
                        <th>Status</th>
                        <th>Work Order</th>
                    </tr>
                </thead>
                <tbody>
                    ${list.map(r => `
                        <tr class="clickable" data-report="${esc(r.id)}">
                            <td><b>${esc(r.id)}</b><small>${date(r.reported)}</small></td>
                            <td>${esc(asset(r.asset)?.name || r.asset)}</td>
                            <td>${esc(r.unit || '-')}</td>
                            <td>${esc(r.reportedBy)}</td>
                            <td>${badge(r.priority)}</td>
                            <td>${badge(r.status)}</td>
                            <td>${r.woId ? esc(r.woId) : '-'}</td>
                        </tr>
                    `).join('') || '<tr><td colspan="7" class="empty">Belum ada laporan kerusakan.</td></tr>'}
                </tbody>
            </table>
        </div>
    </div>`;

    $('#newIncident')?.addEventListener('click', () => incidentModal());

    document.querySelectorAll('[data-report]').forEach(row => {
        row.addEventListener('click', () => incidentDetail(row.dataset.report));
    });
}


// ============================================
// FORM LAPORAN KERUSAKAN
// ============================================

function incidentModal() {
    if (user.role !== 'nakes') return;

    showModal('Laporkan Kerusakan Peralatan', `
    <form id="incidentForm">
        <div class="form-grid">
            <div class="field span2">
                <label>Pilih aset yang mengalami kerusakan</label>
                <select name="asset" required>
                    ${assetOptions()}
                </select>
            </div>

            <div class="field">
                <label>Prioritas kerusakan</label>
                <select name="priority" required>
                    <option>Sedang</option>
                    <option>Rendah</option>
                    <option>Tinggi</option>
                    <option>Kritis</option>
                </select>
            </div>

            <div class="field">
                <label>Lokasi / Unit pengguna</label>
                <input name="unit" value="${esc(user.unit || '')}" placeholder="Contoh: IGD, ICU, Rawat Inap" required>
            </div>

            <div class="field span2">
                <label>Deskripsi kerusakan</label>
                <textarea name="problem" placeholder="Jelaskan kondisi dan kerusakan peralatan..." required></textarea>
            </div>
        </div>

        <div class="modal-actions">
            <button type="button" class="btn secondary" data-close>Batal</button>
            <button class="btn">Kirim Laporan</button>
        </div>
    </form>`);

    $('#incidentForm').onsubmit = e => {
        e.preventDefault();

        let d = Object.fromEntries(new FormData(e.target));
        let a = asset(d.asset);

        if (!a) {
            toast('Aset tidak ditemukan');
            return;
        }

        db.reports = db.reports || [];

        let id = 'LR-' + Date.now();

        let report = {
            id,
            asset: d.asset,
            unit: d.unit,
            priority: d.priority,
            problem: d.problem,
            reportedBy: user.name,
            reported: iso(),
            status: 'Menunggu Verifikasi',
            woId: null,
            log: [{
                at: iso(),
                title: 'Laporan kerusakan dibuat',
                note: d.problem,
                by: user.name
            }]
        };

        db.reports.unshift(report);

        save('reports');
        logAudit('Buat laporan kerusakan', id);

        closeModal();
        toast('Laporan kerusakan berhasil dikirim');

        view = 'reports';
        render();
    };
}


// ============================================
// DETAIL LAPORAN KERUSAKAN
// ============================================

function incidentDetail(id) {
    let r = (db.reports || []).find(x => x.id === id);
    if (!r) return;

    // Nakes hanya boleh membuka laporan miliknya sendiri.
    if (!isTech() && r.reportedBy !== user.name) return;

    let a = asset(r.asset);

    showModal(`Detail Laporan ${r.id}`, `
    <div>
        <h3>${esc(a?.name || r.asset)}</h3>
        <p class="muted">${esc(r.id)} · ${date(r.reported)}</p>

        ${badge(r.status)} ${badge(r.priority)}

        <p style="margin-top:15px">
            <b>Unit / Lokasi</b><br>
            ${esc(r.unit || '-')}
        </p>

        <p>
            <b>Nama Pelapor</b><br>
            ${esc(r.reportedBy)}
        </p>

        <p>
            <b>Deskripsi Kerusakan</b><br>
            ${esc(r.problem)}
        </p>

        ${r.woId ? `
            <p>
                <b>Work Order Terkait</b><br>
                ${esc(r.woId)}
            </p>
        ` : ''}

        <h3>Riwayat Laporan</h3>
        <div class="timeline">
            ${(r.log || []).slice().reverse().map(l => `
                <div class="event">
                    <b>${esc(l.title)}</b>
                    <p>${esc(l.note)}</p>
                    <small>${esc(l.by)} · ${dt(l.at)}</small>
                </div>
            `).join('')}
        </div>
    </div>

    <div class="modal-actions">
        ${isTech() && !r.woId && r.status !== 'Selesai' ? `
            <button class="btn" id="convertReport">＋ Buat Work Order</button>
        ` : ''}

        ${r.woId && isTech() ? `
            <button class="btn secondary" id="openRelatedWO">Lihat Work Order</button>
        ` : ''}

        <button class="btn secondary" data-close>Tutup</button>
    </div>`);

    $('#convertReport')?.addEventListener('click', () => convertIncidentToWO(r));

    $('#openRelatedWO')?.addEventListener('click', () => {
        woDetail(r.woId);
    });
}


// ============================================
// KONVERSI LAPORAN MENJADI WORK ORDER
// ============================================

function convertIncidentToWO(r) {
    if (!isTech()) return;

    if (r.woId) {
        toast('Laporan ini sudah memiliki Work Order');
        return;
    }

    let a = asset(r.asset);

    if (!a) {
        toast('Aset tidak ditemukan');
        return;
    }

    let id = 'WO-' + String(26042 + db.wo.length).padStart(5, '0');

    let w = {
        id,
        asset: r.asset,
        type: 'Korektif',
        priority: r.priority,
        unit: r.unit,
        reportedBy: r.reportedBy,
        reported: r.reported,
        problem: r.problem,
        status: 'Menunggu',
        assigned: 'Belum Ditugaskan',
        target: iso(2),
        downtime: 0,
        root: '',
        action: '',
        parts: '',
        cost: 0,
        sourceReportId: r.id,
        log: [{
            at: iso(),
            title: 'Work Order dibuat dari laporan Nakes',
            note: `Sumber laporan: ${r.id}`,
            by: user.name
        }]
    };

    db.wo.unshift(w);

    r.woId = id;
    r.status = 'Dalam Tindak Lanjut';

    r.log = r.log || [];
    r.log.push({
        at: iso(),
        title: 'Laporan diteruskan ke Teknisi IPS',
        note: `Work Order ${id} telah dibuat.`,
        by: user.name
    });

    save('wo');
    save('reports');

    logAudit('Konversi laporan menjadi WO', `${r.id} → ${id}`);

    closeModal();
    toast('Work Order berhasil dibuat');

    woDetail(id);
}


// ============================================
// SINKRONISASI STATUS LAPORAN DAN WORK ORDER
// ============================================

function syncIncidentFromWO(w) {
    if (!w.sourceReportId) return;

    let r = (db.reports || []).find(x => x.id === w.sourceReportId);
    if (!r) return;

    let newStatus = ['Selesai', 'Ditutup'].includes(w.status)
        ? 'Selesai'
        : 'Dalam Tindak Lanjut';

    if (r.status === newStatus) return;

    let oldStatus = r.status;
    r.status = newStatus;

    r.log = r.log || [];
    r.log.push({
        at: iso(),
        title: 'Status laporan diperbarui',
        note: `Status berubah dari ${oldStatus} menjadi ${newStatus} mengikuti Work Order ${w.id}.`,
        by: user.name
    });

    save('reports');
}
