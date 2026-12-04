
function dashboard() {
    let open = db.wo.filter(w => w.status !== 'Selesai' && w.status !== 'Ditutup').length,
        late = db.pm.filter(p => new Date(p.due) < new Date() && p.status !== 'Selesai').length,
        calDue = db.cal.filter(c => new Date(c.due) < new Date(Date.now() + 30 * 864e5)).length,
        low = db.parts.filter(p => p.stock <= p.min).length;

    let recent = [...db.wo]
        .sort((a, b) => b.reported.localeCompare(a.reported))
        .slice(0, 5);

    let critical = db.assets.filter(a => a.risk === 'Kritis');

    // Tombol berdasarkan role pengguna
    let actionButton = user.role === 'nakes'
        ? `<button class="btn" id="newIncident">＋ Laporkan Kerusakan</button>`
        : isTech()
            ? `<button class="btn" id="newWO">＋ Buat Work Order</button>`
            : '';

    // Ringkasan laporan kerusakan
    let pendingReports = (db.reports || [])
        .filter(r => r.status === 'Menunggu Verifikasi').length;

    $('#page').innerHTML = head(
        `Selamat datang, ${esc(user.name.split(' ')[0])}`,
        'Ringkasan operasional Instalasi Pemeliharaan Sarana.',
        actionButton
    ) +

    `<div class="cards">
        ${stat('Total aset terdaftar', db.assets.length, 'Aset dalam inventaris', '▣', '#e8f3f5')}
        ${stat('Work order aktif', open, 'Belum ditutup', '🛠', '#fff2dc')}
        ${stat('PM terlambat', late, 'Perlu penjadwalan ulang', '◷', '#fff0f0')}
        ${stat('Stok minimum', low, 'Item perlu pengadaan', '▤', '#f1edfa')}
    </div>

    ${user.role === 'nakes' ? `
    <div class="panel" style="margin-bottom:16px">
        <div class="panel-head">
            <div>
                <h3>Pelaporan kerusakan alat medis</h3>
                <p>Laporkan gangguan alat kepada Instalasi Pemeliharaan Sarana.</p>
            </div>
            <button class="btn" id="newIncidentCard">
                ＋ Buat Laporan
            </button>
        </div>
        <div class="kpi">${(db.reports || []).filter(r => r.reportedBy === user.name).length}</div>
        <p class="muted">Total laporan kerusakan yang sudah kamu kirim.</p>
        <p class="muted">Menunggu verifikasi: ${
            (db.reports || []).filter(r => r.reportedBy === user.name && r.status === 'Menunggu Verifikasi').length
        }</p>
        <button class="btn secondary small" data-go="reports">Lihat Status Laporan</button>
    </div>
    ` : ''}

    <div class="layout-2">
        <div class="panel">
            <div class="panel-head">
                <div>
                    <h3>Work order terbaru</h3>
                    <p>Daftar pekerjaan pemeliharaan terkini</p>
                </div>
                ${isTech() ? `<button class="btn secondary small" data-go="workorders">Lihat semua</button>` : ''}
            </div>

            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>ID / Aset</th>
                            <th>Jenis</th>
                            <th>Prioritas</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${recent.map(w => `
                        <tr class="clickable" data-wo="${w.id}">
                            <td>
                                <b>${w.id}</b>
                                <small>${esc(asset(w.asset)?.name || w.asset)}</small>
                            </td>
                            <td>${w.type}</td>
                            <td>${badge(w.priority)}</td>
                            <td>${badge(w.status)}</td>
                        </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>

        <div class="panel">
            <div class="panel-head">
                <div>
                    <h3>Komposisi kondisi aset</h3>
                    <p>Status kondisi inventaris saat ini</p>
                </div>
            </div>

            <div class="chart-donut" style="background:conic-gradient(
                #23835a 0 ${db.assets.filter(a => a.condition === 'Baik').length / db.assets.length * 100}%,
                #d49a37 0 ${(db.assets.filter(a => a.condition === 'Baik').length + db.assets.filter(a => a.condition === 'Perlu Perhatian').length) / db.assets.length * 100}%,
                #c43d45 0 100%)">
                <b>${db.assets.length}</b>
            </div>

            <div class="legend">
                <span><i style="background:#23835a"></i>Baik (${db.assets.filter(a => a.condition === 'Baik').length})</span>
                <span><i style="background:#d49a37"></i>Perhatian (${db.assets.filter(a => a.condition === 'Perlu Perhatian').length})</span>
                <span><i style="background:#c43d45"></i>Rusak (${db.assets.filter(a => a.condition === 'Rusak').length})</span>
            </div>
        </div>
    </div>

    <div class="layout-3">
        <div class="panel">
            <div class="panel-head">
                <h3>Jadwal PM terdekat</h3>
                ${isTech() ? `<button class="btn secondary small" data-go="pm">Buka</button>` : ''}
            </div>

            ${db.pm.slice().sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3).map(p => `
                <div style="padding:9px 0;border-bottom:1px solid #edf1f4">
                    <b>${esc(asset(p.asset)?.name)}</b>
                    <div class="muted-line">${esc(p.task)}</div>
                    <div style="display:flex;justify-content:space-between;margin-top:5px">
                        ${date(p.due)} ${badge(p.status)}
                    </div>
                </div>
            `).join('')}
        </div>

        <div class="panel">
            <div class="panel-head">
                <h3>Kalibrasi jatuh tempo</h3>
                ${isTech() ? `<button class="btn secondary small" data-go="calibration">Buka</button>` : ''}
            </div>

            <div class="kpi">${calDue}</div>
            <p class="muted">Jadwal kalibrasi yang jatuh tempo dalam 30 hari atau sudah lewat.</p>
            <div class="alert">
                Pastikan alat dengan status kalibrasi kedaluwarsa tidak digunakan sebelum evaluasi dan tindak lanjut.
            </div>
        </div>

        <div class="panel">
            <div class="panel-head">
                <h3>Pengadaan suku cadang</h3>
                ${isTech() ? `<button class="btn secondary small" data-go="parts">Buka</button>` : ''}
            </div>

            <div class="kpi">${low} <small>item</small></div>
            <p class="muted">Stok berada pada atau di bawah batas minimum.</p>

            ${db.parts.filter(p => p.stock <= p.min).slice(0, 3).map(p => `
                <p style="margin:7px 0">
                    <b>${esc(p.name)}</b>
                    <span class="muted">(${p.stock}/${p.min})</span>
                </p>
            `).join('') || '<p class="muted">Semua stok aman.</p>'}
        </div>
    </div>`;

    // Event tombol
    $('#newWO')?.addEventListener('click', () => woModal());

    $('#newIncident')?.addEventListener('click', () => incidentModal());
    $('#newIncidentCard')?.addEventListener('click', () => incidentModal());

    bindGo();
    bindWO();
}
