function workorders() {
    let q = filters.woq || '', st = filters.wost || '', tp = filters.wotp || '';
    let list = db.wo.filter(w => (!st || w.status === st) && (!tp || w.type === tp) && [w.id, w.problem, w.reportedBy, w.unit, asset(w.asset)?.name].join(' ').toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.reported.localeCompare(a.reported));
    $('#page').innerHTML = head('Manajemen Work Order', 'Kelola permintaan layanan, diagnosis, penugasan teknisi, downtime, biaya, dan verifikasi pekerjaan.', isTech() ? '<button class="btn" id="addWO">＋ Buat Work Order</button>' : '') + `<div class="cards">${stat('Total WO', db.wo.length, 'Seluruh permintaan', '▤', '#e8f3f5')}${stat('Menunggu', db.wo.filter(w => w.status === 'Menunggu').length, 'Belum ditangani', '◷', '#fff5df')}${stat('Dalam pengerjaan', db.wo.filter(w => w.status === 'Dalam Pengerjaan' || w.status === 'Menunggu Suku Cadang').length, 'Aktif', '🛠', '#eaf3fc')}${stat('Selesai', db.wo.filter(w => w.status === 'Selesai').length, 'Sudah diverifikasi', '✓', '#e8f6ee')}</div>\
<div class="panel">\
<div class="filters">\
<input id="woq" placeholder="Cari ID, aset, unit, pelapor..." value="${esc(q)}">\
<select id="wost">\
<option value="">Semua status</option>${['Menunggu', 'Dalam Pengerjaan', 'Menunggu Suku Cadang', 'Menunggu Vendor', 'Selesai', 'Ditutup'].map(x => `<option ${st === x ? 'selected' : ''}>${x}</option>`).join('')}</select>\
<select id="wotp">\
<option value="">Semua jenis</option>${['Korektif', 'Preventif', 'Inspeksi', 'Instalasi', 'Relokasi'].map(x => `<option ${tp === x ? 'selected' : ''}>${x}</option>`).join('')}</select>\
</div>\
<div class="table-wrap">\
<table>\
<thead>\
<tr>\
<th>ID / Tanggal</th>\
<th>Aset / Lokasi</th>\
<th>Jenis</th>\
<th>Prioritas</th>\
<th>Teknisi</th>\
<th>Target</th>\
<th>Status</th>\
</tr>\
</thead>\
<tbody>${list.map(w => `<tr class="clickable" data-wo="${w.id}">\
<td>\
<b>${w.id}</b>\
<small>${date(w.reported)}</small>\
</td>\
<td>\
<b>${esc(asset(w.asset)?.name || w.asset)}</b>\
<small>${esc(w.unit)}</small>\
</td>\
<td>${w.type}</td>\
<td>${badge(w.priority)}</td>\
<td>${esc(w.assigned)}</td>\
<td>${date(w.target)}</td>\
<td>${badge(w.status)}</td>\
</tr>`).join('') || '<tr><td colspan="7" class="empty">Tidak ada work order.</td></tr>'}</tbody>\
</table>\
</div>\
</div>`;
    $('#woq').oninput = e => {
        filters.woq = e.target.value;
        workorders()
    };
    $('#wost').onchange = e => {
        filters.wost = e.target.value;
        workorders()
    };
    $('#wotp').onchange = e => {
        filters.wotp = e.target.value;
        workorders()
    };
    $('#addWO')?.addEventListener('click', () => woModal());
    bindWO()
}
function woModal(w = null) {
    if (!isTech()) return;
    let edit = !!w;
    showModal(`${edit ? 'Edit' : 'Buat'} Work Order`, `<form id="woForm">\
<div class="form-grid">\
<div class="field">\
<label>Aset</label>\
<select name="asset" required>${assetOptions(w?.asset || '')}</select>\
</div>\
<div class="field">\
<label>Jenis pekerjaan</label>\
<select name="type">${['Korektif', 'Preventif', 'Inspeksi', 'Instalasi', 'Relokasi'].map(x => `<option ${w?.type === x ? 'selected' : ''}>${x}</option>`)}</select>\
</div>\
<div class="field">\
<label>Prioritas</label>\
<select name="priority">${['Rendah', 'Sedang', 'Tinggi', 'Kritis'].map(x => `<option ${w?.priority === x ? 'selected' : ''}>${x}</option>`)}</select>\
</div>\
<div class="field">\
<label>Penanggung jawab teknisi</label>\
<input name="assigned" value="${esc(w?.assigned || 'Budi Santoso')}" required>\
</div>\
<div class="field">\
<label>Target penyelesaian</label>\
<input type="date" name="target" value="${(w?.target || iso(2)).slice(0, 10)}" required>\
</div>\
<div class="field">\
<label>Status</label>\
<select name="status">${['Menunggu', 'Dalam Pengerjaan', 'Menunggu Suku Cadang', 'Menunggu Vendor', 'Selesai', 'Ditutup'].map(x => `<option ${w?.status === x ? 'selected' : ''}>${x}</option>`)}</select>\
</div>\
<div class="field span2">\
<label>Uraian masalah / ruang lingkup pekerjaan</label>\
<textarea name="problem" required>${esc(w?.problem || '')}</textarea>\
</div>\
<div class="field">\
<label>Analisis akar masalah</label>\
<input name="root" value="${esc(w?.root || '')}">\
</div>\
<div class="field">\
<label>Downtime (jam)</label>\
<input name="downtime" type="number" min="0" value="${w?.downtime || 0}">\
</div>\
<div class="field span2">\
<label>Tindakan teknis / hasil pekerjaan</label>\
<textarea name="action">${esc(w?.action || '')}</textarea>\
</div>\
</div>\
<div class="modal-actions">\
<button type="button" class="btn secondary" data-close>Batal</button>\
<button class="btn">Simpan Work Order</button>\
</div>\
</form>`);
    $('#woForm').onsubmit = e => {
        e.preventDefault();
        let d = Object.fromEntries(new FormData(e.target));
        let a = asset(d.asset);
        if (edit) {
            Object.assign(w, { ...d, unit: a.location, downtime: +d.downtime });
            w.log.push({ at: iso(), title: 'Work order diperbarui', note: `Status: ${w.status} → ${d.status}. ${d.action || 'Data pekerjaan diperbarui.'}`, by: user.name })
        } else {
            let id = 'WO-' + String(26042 + db.wo.length).padStart(5, '0');
            w = { id, ...d, unit: a.location, reportedBy: user.name, reported: iso(), downtime: +d.downtime, cost: 0, parts: '', log: [{ at: iso(), title: 'Work order dibuat', note: d.problem, by: user.name }] };
            db.wo.unshift(w)
        }
        if (d.status === 'Selesai' && a.condition === 'Rusak') a.condition = 'Perlu Perhatian';
        save('wo');
        save('assets');
        logAudit(edit ? 'Perbarui work order' : 'Buat work order', w.id);
        closeModal();
        toast('Work order tersimpan');
        render()
    }
}
function woDetail(id) {
    let w = db.wo.find(x => x.id === id);
    if (!w) return;
    let a = asset(w.asset);
    showModal(`Detail ${w.id}`, `<div class="layout-2">\
<div>\
<h3>${esc(a?.name || w.asset)}</h3>\
<p class="muted">${w.id} · ${esc(w.unit)} · ${date(w.reported)}</p>${badge(w.status)} ${badge(w.priority)}<p style="margin-top:15px">\
<b>Deskripsi</b>\
<br>${esc(w.problem)}</p>\
<p>\
<b>Analisis akar masalah</b>\
<br>${esc(w.root || 'Belum diisi')}</p>\
<p>\
<b>Tindakan teknis</b>\
<br>${esc(w.action || 'Belum diisi')}</p>\
<p>\
<b>Downtime</b>\
<br>${w.downtime || 0} jam</p>\
<p>\
<b>Biaya</b>\
<br>Rp ${Number(w.cost || 0).toLocaleString('id-ID')}</p>\
</div>\
<div>\
<h3>Riwayat aktivitas</h3>\
<div class="timeline">${w.log.slice().reverse().map(l => `<div class="event">\
<b>${esc(l.title)}</b>\
<p>${esc(l.note)}</p>\
<small>${esc(l.by)} · ${dt(l.at)}</small>\
</div>`).join('')}</div>\
</div>\
</div>\
<div class="modal-actions">${isTech() ? `<button class="btn secondary" id="editWO">Edit / Update</button>\
<button class="btn" id="addNote">Tambah Catatan</button>` : ''}<button class="btn secondary" data-close>Tutup</button>\
</div>`);
    $('#editWO')?.addEventListener('click', () => woModal(w));
    $('#addNote')?.addEventListener('click', () => noteModal(w))
}
function noteModal(w) {
    showModal('Tambah catatan work order', `<form id="noteForm">\
<div class="field">\
<label>Jenis catatan</label>\
<select name="title">\
<option>Diagnosis teknis</option>\
<option>Penggantian komponen</option>\
<option>Menunggu suku cadang</option>\
<option>Koordinasi vendor</option>\
<option>Uji fungsi</option>\
<option>Verifikasi pengguna</option>\
<option>Catatan lainnya</option>\
</select>\
</div>\
<div class="field">\
<label>Catatan detail</label>\
<textarea name="note" required>\
</textarea>\
</div>\
<div class="field">\
<label>Biaya pekerjaan (Rp)</label>\
<input name="cost" type="number" min="0" value="0">\
</div>\
<div class="modal-actions">\
<button type="button" class="btn secondary" data-close>Batal</button>\
<button class="btn">Simpan Catatan</button>\
</div>\
</form>`);
    $('#noteForm').onsubmit = e => {
        e.preventDefault();
        let d = Object.fromEntries(new FormData(e.target));
        w.log.push({ at: iso(), title: d.title, note: d.note, by: user.name });
        w.cost = (w.cost || 0) + Number(d.cost);
        save('wo');
        logAudit('Tambah catatan WO', w.id);
        closeModal();
        woDetail(w.id);
        toast('Catatan ditambahkan')
    }
}
