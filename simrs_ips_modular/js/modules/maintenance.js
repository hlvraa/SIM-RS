function pm() {
    let overdue = db.pm.filter(p => new Date(p.due) < new Date() && p.status !== 'Selesai').length;
    $('#page').innerHTML = head('Preventive Maintenance', 'Rencanakan pemeliharaan terjadwal berdasarkan interval, checklist inspeksi, dan hasil pekerjaan.', isTech() ? '<button class="btn" id="addPM">＋ Jadwalkan PM</button>' : '') + `<div class="cards">${stat('Total jadwal', db.pm.length, 'Program PM terdaftar', '◷', '#e8f3f5')}${stat('Terlambat', overdue, 'Perlu eskalasi', '⚠', '#fff0f0')}${stat('Terjadwal', db.pm.filter(p => p.status === 'Terjadwal').length, 'Belum dieksekusi', '▣', '#eaf3fc')}${stat('Selesai', db.pm.filter(p => p.status === 'Selesai').length, 'Sudah dikerjakan', '✓', '#e8f6ee')}</div>\
<div class="panel">\
<div class="table-wrap">\
<table>\
<thead>\
<tr>\
<th>ID</th>\
<th>Aset</th>\
<th>Aktivitas</th>\
<th>Frekuensi</th>\
<th>Jatuh tempo</th>\
<th>Teknisi</th>\
<th>Status</th>\
<th>Aksi</th>\
</tr>\
</thead>\
<tbody>${db.pm.slice().sort((a, b) => a.due.localeCompare(b.due)).map(p => `<tr>\
<td>\
<b>${p.id}</b>\
</td>\
<td>${esc(asset(p.asset)?.name)}</td>\
<td>${esc(p.task)}</td>\
<td>${p.frequency}</td>\
<td>${date(p.due)}</td>\
<td>${esc(p.assignee)}</td>\
<td>${badge(new Date(p.due) < new Date() && p.status !== 'Selesai' ? 'Terlambat' : p.status)}</td>\
<td>${isTech() ? `<button class="btn small" data-pm="${p.id}">Checklist</button>` : '-'}</td>\
</tr>`).join('')}</tbody>\
</table>\
</div>\
</div>`;
    $('#addPM')?.addEventListener('click', () => pmModal());
    document.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => pmExecute(b.dataset.pm))
}
async function pmModal() {
    let technicianUsers = [];
    try {
        const response = await apiRequest('/auth/technicians');
        technicianUsers = response.users || [];
    } catch (error) {
        toast('Daftar teknisi tidak dapat dimuat: ' + error.message, 'error');
        return;
    }
    showModal('Jadwalkan Preventive Maintenance', `<form id="pmForm">\
<div class="field">\
<label>Aset</label>\
<select name="asset">${assetOptions()}</select>\
</div>\
<div class="field">\
<label>Aktivitas pemeliharaan</label>\
<input name="task" required placeholder="Contoh: inspeksi fungsi dan keselamatan">\
</div>\
<div class="form-grid">\
<div class="field">\
<label>Frekuensi</label>\
<select name="frequency">\
<option>Harian</option>\
<option>Mingguan</option>\
<option>Bulanan</option>\
<option>Triwulanan</option>\
<option>Semesteran</option>\
<option>Tahunan</option>\
</select>\
</div>\
<div class="field">\
<label>Tanggal jatuh tempo</label>\
<input type="date" name="due" value="${iso(14).slice(0, 10)}" required>\
</div>\
<div class="field span2">\
<label>Penanggung jawab</label>\
<select name="assignee" required>${technicianUsers.map(t => `<option value="${esc(t.name)}" ${t.name === user.name ? 'selected' : ''}>${esc(t.name)}${t.unit ? ` — ${esc(t.unit)}` : ''}</option>`).join('') || '<option value="">Belum ada akun teknisi aktif</option>'}</select>\
</div>\
<div class="field span2">\
<label>Checklist (pisahkan setiap baris)</label>\
<textarea name="checklist" placeholder="Inspeksi visual&#10;Uji fungsi&#10;Dokumentasi hasil">\
</textarea>\
</div>\
</div>\
<div class="modal-actions">\
<button type="button" class="btn secondary" data-close>Batal</button>\
<button class="btn">Simpan Jadwal</button>\
</div>\
</form>`);
    $('#pmForm').onsubmit = e => {
        e.preventDefault();
        let d = Object.fromEntries(new FormData(e.target));
        db.pm.push({ id: 'PM-' + (100 + db.pm.length + 1), ...d, checklist: d.checklist.split('\n').filter(Boolean), status: 'Terjadwal' });
        save('pm');
        logAudit('Buat jadwal PM', d.task);
        closeModal();
        render();
        toast('Jadwal PM dibuat')
    }
}
function pmExecute(id) {
    let p = db.pm.find(x => x.id === id);
    showModal(`Checklist PM • ${p.id}`, `<p>\
<b>${esc(asset(p.asset)?.name)}</b> — ${esc(p.task)}</p>\
<form id="pmExec">${p.checklist.map((x, i) => `<label class="checkline">\
<input type="checkbox" name="c${i}"> ${esc(x)}</label>`).join('')}<div class="field" style="margin-top:15px">\
<label>Hasil inspeksi / temuan</label>\
<textarea name="result" required placeholder="Catat nilai pengukuran, kondisi, temuan abnormal, dan tindak lanjut...">\
</textarea>\
</div>\
<div class="field">\
<label>Status hasil</label>\
<select name="outcome">\
<option>Normal</option>\
<option>Perlu Tindak Lanjut</option>\
<option>Gagal</option>\
</select>\
</div>\
<div class="modal-actions">\
<button type="button" class="btn secondary" data-close>Tutup</button>\
<button class="btn">Selesaikan PM</button>\
</div>\
</form>`);
    $('#pmExec').onsubmit = e => {
        e.preventDefault();
        let d = Object.fromEntries(new FormData(e.target));
        let checks = p.checklist.map((x, i) => ({ item: x, done: !!d['c' + i] }));
        if (checks.some(c => !c.done)) {
            toast('Lengkapi seluruh checklist sebelum menyelesaikan.');
            return
        }
        p.status = d.outcome === 'Normal' ? 'Selesai' : d.outcome === 'Gagal' ? 'Gagal' : 'Perlu Tindak Lanjut';
        p.completed = iso();
        p.result = d.result;
        p.outcome = d.outcome;
        p.checks = checks;
        save('pm');
        logAudit('Eksekusi PM', p.id + ' — ' + d.outcome);
        closeModal();
        render();
        toast(p.status === 'Selesai' ? 'Preventive maintenance selesai' : 'Hasil PM tersimpan: ' + p.status)
    }
}
