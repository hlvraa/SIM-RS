function calibration() {
    let soon = db.cal.filter(c => new Date(c.due) < new Date(Date.now() + 30 * 864e5)).length;
    $('#page').innerHTML = head('Kalibrasi & Pengujian', 'Pantau masa berlaku sertifikat, jadwal kalibrasi, hasil pengujian, vendor, dan biaya.', isTech() ? '<button class="btn" id="addCal">＋ Catat Kalibrasi</button>' : '') + `<div class="cards">${stat('Riwayat kalibrasi', db.cal.length, 'Seluruh catatan', '⌁', '#f1edfa')}${stat('Jatuh tempo ≤30 hari', soon, 'Perlu dijadwalkan', '◷', '#fff5df')}${stat('Perlu tindak lanjut', db.cal.filter(c => c.result !== 'Sertifikat berlaku').length, 'Hasil tidak memenuhi / follow-up', '⚠', '#fff0f0')}${stat('Total biaya', 'Rp ' + db.cal.reduce((s, c) => s + (+c.cost || 0), 0).toLocaleString('id-ID'), 'Akumulasi biaya kalibrasi', 'Rp', '#e8f3f5')}</div>\
<div class="panel">\
<div class="table-wrap">\
<table>\
<thead>\
<tr>\
<th>ID</th>\
<th>Aset</th>\
<th>Tanggal kalibrasi</th>\
<th>Jatuh tempo</th>\
<th>Vendor</th>\
<th>Sertifikat</th>\
<th>Hasil</th>\
<th>Biaya</th>\
</tr>\
</thead>\
<tbody>${db.cal.map(c => `<tr class="clickable" data-cal="${esc(c.id)}">\
<td>\
<b>${c.id}</b>\
</td>\
<td>${esc(asset(c.asset)?.name)}</td>\
<td>${date(c.date)}</td>\
<td>${date(c.due)}</td>\
<td>${esc(c.vendor)}</td>\
<td>${esc(c.certificate)}</td>\
<td>${badge(c.result)}</td>\
<td>Rp ${(+c.cost).toLocaleString('id-ID')}</td>\
</tr>`).join('')}</tbody>\
</table>\
</div>\
</div>`;
    $('#addCal')?.addEventListener('click', () => calModal());
    document.querySelectorAll('[data-cal]').forEach(row => row.addEventListener('click', () => {
        if (isTech()) calModal(db.cal.find(c => c.id === row.dataset.cal));
    }));
}
function calModal(existing = null) {
    const edit = !!existing;
    showModal(edit ? 'Edit Catatan Kalibrasi' : 'Catat Hasil Kalibrasi', `<form id="calForm">\
<div class="form-grid">\
<div class="field span2">\
<label>Aset</label>\
<select name="asset">${assetOptions(existing?.asset || '')}</select>\
</div>\
<div class="field">\
<label>Tanggal kalibrasi</label>\
<input type="date" name="date" value="${(existing?.date || iso()).slice(0, 10)}" required>\
</div>\
<div class="field">\
<label>Jatuh tempo berikutnya</label>\
<input type="date" name="due" value="${(existing?.due || iso(365)).slice(0, 10)}" required>\
</div>\
<div class="field">\
<label>Vendor</label>\
<select name="vendor">${db.vendors.map(v => `<option ${existing?.vendor === v.name ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>\
</div>\
<div class="field">\
<label>Nomor sertifikat</label>\
<input name="certificate" value="${esc(existing?.certificate || '')}" required>\
</div>\
<div class="field">\
<label>Hasil</label>\
<select name="result">\
<option ${existing?.result === 'Sertifikat berlaku' ? 'selected' : ''}>Sertifikat berlaku</option>\
<option ${existing?.result === 'Perlu tindak lanjut' ? 'selected' : ''}>Perlu tindak lanjut</option>\
<option ${existing?.result === 'Tidak memenuhi' ? 'selected' : ''}>Tidak memenuhi</option>\
</select>\
</div>\
<div class="field">\
<label>Biaya (Rp)</label>\
<input name="cost" type="number" min="0" value="${Number(existing?.cost || 0)}">\
</div>\
</div>\
<div class="modal-actions">\
<button type="button" class="btn secondary" data-close>Batal</button>\
<button class="btn">Simpan</button>\
</div>\
</form>`);
    $('#calForm').onsubmit = e => {
        e.preventDefault();
        let d = Object.fromEntries(new FormData(e.target)), a = asset(d.asset);
        const record = { ...(existing || {}), ...d, cost: +d.cost };
        if (existing) Object.assign(existing, record);
        else {
            record.id = 'CAL-' + (201 + db.cal.length);
            db.cal.push(record);
        }
        a.lastCal = d.date;
        a.nextCal = d.due;
        save('cal');
        save('assets');
        logAudit(edit ? 'Edit catatan kalibrasi' : 'Catat kalibrasi', a.id);
        closeModal();
        render();
        toast(edit ? 'Catatan kalibrasi diperbarui' : 'Data kalibrasi disimpan')
    }
}
