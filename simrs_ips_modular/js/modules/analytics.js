function analytics() {
    let done = db.wo.filter(w => w.status === 'Selesai'), avg = done.length ? done.reduce((s, w) => s + (new Date(w.log[w.log.length - 1]?.at || w.reported) - new Date(w.reported)) / 3600000, 0) / done.length : 0;
    let totalCost = db.wo.reduce((s, w) => s + (+w.cost || 0), 0);
    let categories = {};
    db.wo.forEach(w => categories[w.type] = (categories[w.type] || 0) + 1);
    $('#page').innerHTML = head('Analitik & Laporan', 'Indikator kinerja pemeliharaan, biaya, downtime, kepatuhan jadwal, dan ekspor data.') + `<div class="cards">${stat('WO selesai', done.length, 'Dari ' + db.wo.length + ' work order', '✓', '#e8f6ee')}${stat('Rata-rata waktu selesai', avg.toFixed(1) + ' jam', 'Dari pelaporan sampai update terakhir', '◷', '#eaf3fc')}${stat('Total biaya WO', 'Rp ' + totalCost.toLocaleString('id-ID'), 'Biaya tercatat', 'Rp', '#f1edfa')}${stat('Downtime tercatat', db.wo.reduce((s, w) => s + (+w.downtime || 0), 0) + ' jam', 'Akumulasi downtime', '⚠', '#fff5df')}</div>\
<div class="layout-2">\
<div class="panel">\
<h3>Work order berdasarkan jenis</h3>${Object.entries(categories).map(([k, v]) => `<div class="bar-row">\
<span>${k}</span>\
<div class="progress">\
<span style="width:${v / db.wo.length * 100}%">\
</span>\
</div>\
<b>${v}</b>\
</div>`).join('') || '<p class="muted">Belum ada data.</p>'}</div>\
<div class="panel">\
<h3>Kepatuhan preventive maintenance</h3>\
<div class="kpi">${db.pm.length ? Math.round(db.pm.filter(p => p.status === 'Selesai').length / db.pm.length * 100) : 0}%</div>\
<p class="muted">Persentase jadwal PM dengan status selesai.</p>\
<div class="progress">\
<span style="width:${db.pm.length ? db.pm.filter(p => p.status === 'Selesai').length / db.pm.length * 100 : 0}%">\
</span>\
</div>\
<p style="margin-top:16px">\
<b>${db.pm.filter(p => new Date(p.due) < new Date() && p.status !== 'Selesai').length}</b> jadwal PM terlambat</p>\
</div>\
</div>\
<div class="panel">\
<div class="panel-head">\
<div>\
<h3>Ekspor data operasional</h3>\
<p>Unduh data untuk analisis lanjutan di Excel / spreadsheet.</p>\
</div>\
</div>\
<div style="display:flex;gap:8px;flex-wrap:wrap">\
<button class="btn" data-export="wo">Ekspor Work Order CSV</button>\
<button class="btn secondary" data-export="assets">Ekspor Inventaris CSV</button>\
<button class="btn secondary" data-export="pm">Ekspor Jadwal PM CSV</button>\
<button class="btn secondary" data-export="parts">Ekspor Suku Cadang CSV</button>\
</div>\
</div>`;
    document.querySelectorAll('[data-export]').forEach(b => b.onclick = () => exportCSV(b.dataset.export))
}
function exportCSV(type) {
    let rows = db[type], keys = Object.keys(rows[0] || {});
    let csv = [keys.join(';'), ...rows.map(r => keys.map(k => '"' + String(Array.isArray(r[k]) ? r[k].join(' | ') : typeof r[k] === 'object' ? JSON.stringify(r[k]) : r[k] ?? '').replace(/"/g, '""') + '"').join(';'))].join('\n');
    let blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url;
    a.download = 'SIMRS_IPS_' + type + '_' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click();
    URL.revokeObjectURL(url);
    logAudit('Ekspor data', type);
    toast('File CSV telah diunduh')
}
