function dashboard() {
    if (!isTech()) {
        const myReports = (db.reports || []).filter(report => report.reportedBy === user.name)
            .sort((a, b) => b.reported.localeCompare(a.reported));
        const waiting = myReports.filter(report => report.status === 'Menunggu Verifikasi').length;
        const ongoing = myReports.filter(report => report.status === 'Dalam Tindak Lanjut').length;
        const completed = myReports.filter(report => report.status === 'Selesai').length;

        $('#page').innerHTML = `
        <section class="dashboard-hero dashboard-hero-nakes">
            <div class="dashboard-hero-copy">
                <span class="hero-kicker"><span class="hero-kicker-dot"></span> PORTAL LAYANAN IPS</span>
                <h1>Pelayanan rumah sakit dimulai dari fasilitas yang terjaga.</h1>
                <p>Selamat datang, ${esc(user.name.split(' ')[0])}. Sampaikan gangguan fasilitas atau alat dan pantau tindak lanjutnya dari satu tempat.</p>
                <div class="hero-actions">
                    <button class="btn hero-primary" id="newIncident">＋ Buat Laporan</button>
                    <button class="btn hero-secondary" data-go="reports">Lihat laporan saya <span>→</span></button>
                </div>
                <div class="hero-assurances"><span>✓ Pelaporan terstruktur</span><span>✓ Status dapat dipantau</span><span>✓ Tercatat dalam riwayat</span></div>
            </div>
            <div class="hero-floating-note"><span class="floating-note-icon">↗</span><span><b>Laporkan lebih cepat</b><small>Informasi gangguan diteruskan ke tim IPS.</small></span></div>
        </section>
        <div class="section-intro"><div><span class="eyebrow">RINGKASAN PELAPORAN</span><h2>Aktivitas laporan Anda</h2><p>Pantau perkembangan laporan kerusakan yang telah diajukan.</p></div></div>
        <div class="cards">
            ${stat('Total laporan saya', myReports.length, 'Laporan yang pernah diajukan', '▤', '#e8f3f5')}
            ${stat('Menunggu verifikasi', waiting, 'Belum diperiksa teknisi', '◷', '#fff5df')}
            ${stat('Dalam tindak lanjut', ongoing, 'Sedang ditangani IPS', '⌁', '#eaf3fc')}
            ${stat('Selesai', completed, 'Sudah ditangani', '✓', '#e8f6ee')}
        </div>
        <div class="panel">
            <div class="panel-head">
                <div><h3>Riwayat laporan saya</h3><p>Perkembangan laporan kerusakan yang kamu kirimkan</p></div>
                <button class="btn secondary small" data-go="reports">Lihat semua</button>
            </div>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>ID / Tanggal</th><th>Aset</th><th>Prioritas</th><th>Status</th><th>Work Order</th></tr></thead>
                    <tbody>
                        ${myReports.slice(0, 6).map(report => `
                            <tr class="clickable" data-report="${esc(report.id)}">
                                <td><b>${esc(report.id)}</b><small>${date(report.reported)}</small></td>
                                <td>${esc(asset(report.asset)?.name || report.asset || '-')}</td>
                                <td>${badge(report.priority)}</td>
                                <td>${badge(report.status)}</td>
                                <td>${esc(report.woId || '-')}</td>
                            </tr>`).join('') || '<tr><td colspan="5" class="empty">Belum ada laporan. Gunakan tombol “Buat Laporan” untuk mengirim laporan kerusakan.</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>
        <div class="panel dashboard-help-panel">
            <div><span class="eyebrow">ALUR PELAPORAN</span><h3>Bagaimana laporan diproses?</h3><p class="muted">Setelah dikirim, laporan akan diperiksa oleh petugas IPS. Jika diperlukan, laporan akan diteruskan menjadi Work Order dan statusnya dapat dipantau melalui halaman Laporan Kerusakan.</p></div>
            <div class="dashboard-help-steps"><span>01 · Kirim laporan</span><span>02 · Verifikasi IPS</span><span>03 · Pantau tindak lanjut</span></div>
        </div>`;

        $('#newIncident')?.addEventListener('click', () => incidentModal());
        document.querySelectorAll('[data-report]').forEach(row => row.addEventListener('click', () => incidentDetail(row.dataset.report)));
        bindGo();
        return;
    }

    let open = db.wo.filter(w => w.status !== 'Selesai' && w.status !== 'Ditutup').length,
        late = db.pm.filter(p => new Date(p.due) < new Date() && p.status !== 'Selesai').length,
        calDue = db.cal.filter(c => new Date(c.due) < new Date(Date.now() + 30 * 864e5)).length,
        low = db.parts.filter(p => p.stock <= p.min).length;

    let recent = [...db.wo]
        .sort((a, b) => b.reported.localeCompare(a.reported))
        .slice(0, 5);


    // Tombol aksi utama untuk teknisi dan administrator.
    let actionButton = '<button class="btn" id="newWO">＋ Buat Work Order</button>';


    $('#page').innerHTML = `
    <section class="dashboard-hero">
        <div class="dashboard-hero-copy">
            <span class="hero-kicker"><span class="hero-kicker-dot"></span> INSTALASI PEMELIHARAAN SARANA</span>
            <h1>Fasilitas rumah sakit terjaga, pelayanan berjalan lebih baik.</h1>
            <p>Selamat datang, ${esc(user.name.split(' ')[0])}. Pantau kondisi aset, kelola pekerjaan pemeliharaan, dan tindak lanjuti kebutuhan teknis dalam satu portal.</p>
            <div class="hero-actions">
                ${actionButton}
                <button class="btn hero-secondary" data-go="assets">Lihat inventaris aset <span>→</span></button>
            </div>
            <div class="hero-assurances"><span>✓ Pemantauan aset</span><span>✓ Pemeliharaan terjadwal</span><span>✓ Riwayat pekerjaan</span></div>
        </div>
        <div class="hero-floating-note"><span class="floating-note-icon">⌁</span><span><b>${open} work order aktif</b><small>${late} jadwal pemeliharaan perlu perhatian.</small></span></div>
    </section>
    <div class="section-intro"><div><span class="eyebrow">RINGKASAN OPERASIONAL</span><h2>Gambaran kondisi hari ini</h2><p>Informasi penting untuk membantu tim IPS menentukan prioritas pekerjaan.</p></div></div>
    <div class="cards">
        ${stat('Total aset terdaftar', db.assets.length, 'Aset dalam inventaris', '▣', '#eaf4fb', '#267baa')}
        ${stat('Work order aktif', open, 'Belum ditutup', '🛠', '#fff4e4', '#b17a2b')}
        ${stat('PM terlambat', late, 'Perlu penjadwalan ulang', '◷', '#fff0f0', '#bf4750')}
        ${stat('Stok minimum', low, 'Item perlu pengadaan', '▤', '#eaf7ef', '#2c8a68')}
    </div>

    <section class="quick-access-section">
        <div class="section-intro section-intro-inline"><div><span class="eyebrow">AKSES CEPAT</span><h2>Modul operasional</h2><p>Buka area kerja yang paling sering digunakan.</p></div></div>
        <div class="quick-access-grid">
            <button class="quick-access-card" data-go="workorders"><span class="quick-access-icon amber">⌁</span><span><b>Work Order</b><small>Penugasan dan perbaikan</small></span><span class="quick-access-arrow">→</span></button>
            <button class="quick-access-card" data-go="assets"><span class="quick-access-icon blue">◇</span><span><b>Inventaris Aset</b><small>Data dan kondisi aset</small></span><span class="quick-access-arrow">→</span></button>
            <button class="quick-access-card" data-go="pm"><span class="quick-access-icon red">◷</span><span><b>Preventive Maintenance</b><small>Jadwal pemeliharaan</small></span><span class="quick-access-arrow">→</span></button>
            <button class="quick-access-card" data-go="calibration"><span class="quick-access-icon purple">⊙</span><span><b>Kalibrasi & Uji</b><small>Jadwal dan sertifikat</small></span><span class="quick-access-arrow">→</span></button>
            <button class="quick-access-card" data-go="parts"><span class="quick-access-icon green">▧</span><span><b>Suku Cadang</b><small>Stok dan kebutuhan</small></span><span class="quick-access-arrow">→</span></button>
            <button class="quick-access-card" data-go="vendors"><span class="quick-access-icon navy">▱</span><span><b>Vendor & Kontrak</b><small>Mitra layanan teknis</small></span><span class="quick-access-arrow">→</span></button>
        </div>
    </section>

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

        <div class="panel asset-condition-panel">
            <div class="panel-head">
                <div>
                    <h3>Komposisi kondisi aset</h3>
                    <p>Status kondisi inventaris saat ini</p>
                </div>
            </div>

            <div class="asset-condition-content">
                <div class="chart-donut" style="background:conic-gradient(
                    var(--green) 0 ${db.assets.filter(a => a.condition === 'Baik').length / db.assets.length * 100}%,
                    var(--amber) 0 ${(db.assets.filter(a => a.condition === 'Baik').length + db.assets.filter(a => a.condition === 'Perlu Perhatian').length) / db.assets.length * 100}%,
                    var(--red) 0 100%)">
                    <b>${db.assets.length}</b>
                </div>

                <div class="legend">
                    <span><i style="background:var(--green)"></i>Baik (${db.assets.filter(a => a.condition === 'Baik').length})</span>
                    <span><i style="background:var(--amber)"></i>Perhatian (${db.assets.filter(a => a.condition === 'Perlu Perhatian').length})</span>
                    <span><i style="background:var(--red)"></i>Rusak (${db.assets.filter(a => a.condition === 'Rusak').length})</span>
                </div>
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


    bindGo();
    bindWO();
}
