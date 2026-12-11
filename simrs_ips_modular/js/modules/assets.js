function assets() {
    let q = filters.aq || '', cond = filters.ac || '';
    let list = filterAssets(q, cond);
    $('#page').innerHTML = head('Inventaris Aset', 'Master data peralatan medis dan sarana: identitas, lokasi, risiko, kondisi, garansi, dan siklus hidup.', isTech() ? '<button class="btn" id="addAsset">＋ Tambah Aset</button>' : '') + `<div class="cards">${stat('Aset kritis', db.assets.filter(a => a.risk === 'Kritis').length, 'Dampak tinggi pada layanan', '⚠', '#fff0f0')}${stat('Kondisi baik', db.assets.filter(a => a.condition === 'Baik').length, 'Siap digunakan', '✓', '#e8f6ee')}${stat('Perlu perhatian', db.assets.filter(a => a.condition === 'Perlu Perhatian').length, 'Perlu tindak lanjut', '◷', '#fff5df')}${stat('Rusak', db.assets.filter(a => a.condition === 'Rusak').length, 'Tidak siap digunakan', '×', '#fff0f0')}</div>\
<div class="panel">\
<div class="filters">\
<input id="aq" placeholder="Cari nama, kode, serial number, lokasi..." value="${esc(q)}">\
<select id="ac">\
<option value="">Semua kondisi</option>${['Baik', 'Perlu Perhatian', 'Rusak'].map(x => `<option ${cond === x ? 'selected' : ''}>${x}</option>`).join('')}</select>\
</div>\
<div class="table-wrap">\
<table class="asset-table">\
<thead>\
<tr>\
<th>Kode / Serial</th>\
<th>Nama aset</th>\
<th>Kategori / Merek</th>\
<th>Lokasi</th>\
<th>Risiko</th>\
<th>Kondisi</th>\
<th>Garansi</th>\
</tr>\
</thead>\
<tbody>${assetRows(list) || '<tr><td colspan="7" class="empty">Aset tidak ditemukan.</td></tr>'}</tbody>\
</table>\
</div>\
</div>`;
    $('#aq').oninput = e => {
        filters.aq = e.target.value;
        let filtered = filterAssets(filters.aq, filters.ac);
        $('#page tbody').innerHTML = assetRows(filtered) || '<tr><td colspan="7" class="empty">Aset tidak ditemukan.</td></tr>';
        bindAssetRows();
    };
    $('#ac').onchange = e => {
        filters.ac = e.target.value;
        assets()
    };
    $('#addAsset')?.addEventListener('click', () => assetModal());
    bindAssetRows()
}
function filterAssets(q, cond) {
    return db.assets.filter(a => (!cond || a.condition === cond) && [a.id, a.name, a.location, a.serial, a.category].join(' ').toLowerCase().includes(q.toLowerCase()))
}
function assetRows(list) {
    return list.map(a => `<tr class="clickable" data-asset="${a.id}">\
<td>\
<b>${a.id}</b>\
<small>${esc(a.serial)}</small>\
</td>\
<td>\
<b>${esc(a.name)}</b>\
<small>${esc(a.model)}</small>\
</td>\
<td>${esc(a.category)}<small>${esc(a.brand)}</small>\
</td>\
<td>${esc(a.location)}</td>\
<td>${badge(a.risk, ASSET_BADGE_CLASSES.risk[a.risk] || '')}</td>\
<td>${badge(a.condition, ASSET_BADGE_CLASSES.condition[a.condition] || '')}</td>\
<td>${date(a.warranty)}</td>\
</tr>`).join('')
}
const ASSET_BADGE_CLASSES = {
    risk: { Rendah: 'asset-risk-low', Sedang: 'asset-risk-medium', Tinggi: 'asset-risk-high', Kritis: 'asset-risk-critical' },
    condition: { Baik: 'asset-condition-good', 'Perlu Perhatian': 'asset-condition-attention', Rusak: 'asset-condition-damaged' }
};
function bindAssetRows() {
    document.querySelectorAll('[data-asset]').forEach(r => r.onclick = () => assetDetail(r.dataset.asset))
}
function assetModal(a = null) {
    if (!isTech()) return;
    let edit = !!a;
    showModal(`${edit ? 'Edit' : 'Tambah'} Data Aset`, `<form id="assetForm">\
<div class="form-grid">${[['id', 'Kode aset', a?.id || 'ALK-' + String(Date.now()).slice(-4)], ['name', 'Nama aset', a?.name || ''], ['category', 'Kategori', a?.category || ''], ['brand', 'Merek', a?.brand || ''], ['model', 'Model', a?.model || ''], ['serial', 'Serial number', a?.serial || ''], ['location', 'Lokasi/unit', a?.location || ''], ['purchase', 'Tanggal pengadaan', a?.purchase || '', 'date'], ['warranty', 'Akhir garansi', a?.warranty || '', 'date'], ['lastCal', 'Kalibrasi terakhir', a?.lastCal || '', 'date'], ['nextCal', 'Kalibrasi berikutnya', a?.nextCal || '', 'date'], ['runtime', 'Jam operasi', a?.runtime || 0, 'number']].map(([n, l, v, t]) => `<div class="field">\
<label>${l}</label>\
<input name="${n}" type="${t || 'text'}" value="${esc(v)}" ${n === 'id' && edit ? 'readonly' : ''} ${['id', 'name', 'location'].includes(n) ? 'required' : ''}>\
</div>`).join('')}<div class="field">\
<label>Kategori risiko</label>\
<select name="risk">${['Rendah', 'Sedang', 'Tinggi', 'Kritis'].map(x => `<option ${a?.risk === x ? 'selected' : ''}>${x}</option>`)}</select>\
</div>\
<div class="field">\
<label>Kondisi</label>\
<select name="condition">${['Baik', 'Perlu Perhatian', 'Rusak'].map(x => `<option ${a?.condition === x ? 'selected' : ''}>${x}</option>`)}</select>\
</div>\
<div class="field span2">\
<label>Catatan aset</label>\
<textarea name="notes">${esc(a?.notes || '')}</textarea>\
</div>\
</div>\
<div class="modal-actions">\
<button type="button" class="btn secondary" data-close>Batal</button>\
<button type="submit" class="btn">Simpan Aset</button>\
</div>\
</form>`);
    

$('#assetForm').onsubmit = async e => {
    e.preventDefault();

    const form = e.target;

    // Gunakan tombol submit yang memicu form.
    // Fallback jika browser tidak memberikan e.submitter.
    const submitButton = e.submitter ||
        form.querySelector('.modal-actions button[type="submit"]');

    if (!submitButton) {
        toast('Tombol Simpan tidak ditemukan.', 'error');
        console.error('Tombol submit pada assetForm tidak ditemukan.');
        return;
    }

    submitButton.disabled = true;

    const d = Object.fromEntries(new FormData(form));
    d.runtime = Number(d.runtime || 0);

    const duplicate = db.assets.some(
        item => item.id === d.id && item !== a
    );

    if (duplicate) {
        toast('Kode aset sudah digunakan. Gunakan kode yang berbeda.', 'error');
        submitButton.disabled = false;
        return;
    }

    const previousData = edit ? structuredClone(a) : null;

    if (edit) {
        Object.assign(a, d);
    } else {
        db.assets.push(d);
    }

    try {
        const result = await save('assets');

        if (!result) {
            if (edit) {
                Object.assign(a, previousData);
            } else {
                db.assets = db.assets.filter(item => item !== d);
            }

            submitButton.disabled = false;
            return;
        }

        logAudit(
            edit ? 'Edit aset' : 'Tambah aset',
            d.id
        );

        closeModal();
        render();

        toast(
            edit
                ? 'Perubahan aset berhasil disimpan.'
                : 'Aset baru berhasil disimpan.'
        );

    } catch (error) {
        if (edit) {
            Object.assign(a, previousData);
        } else {
            db.assets = db.assets.filter(item => item !== d);
        }

        console.error('Gagal menyimpan aset:', error);

        toast(
            error.message || 'Gagal menyimpan data aset.',
            'error'
        );

        submitButton.disabled = false;
    }
};
}
function assetDetail(id) {
    let a = asset(id), wo = db.wo.filter(w => w.asset === id), pm = db.pm.filter(p => p.asset === id), cal = db.cal.filter(c => c.asset === id);
    showModal(`Profil Aset • ${a.id}`, `<div class="layout-2">\
<div>\
<h2>${esc(a.name)}</h2>\
<p class="muted">${esc(a.brand)} ${esc(a.model)} · ${esc(a.serial)}</p>${badge(a.condition)} ${badge(a.risk, ASSET_BADGE_CLASSES.risk[a.risk] || '')}<p style="margin-top:14px">\
<b>Lokasi</b>\
<br>${esc(a.location)}</p>\
<p>\
<b>Kategori</b>\
<br>${esc(a.category)}</p>\
<p>\
<b>Tanggal pengadaan</b>\
<br>${date(a.purchase)}</p>\
<p>\
<b>Akhir garansi</b>\
<br>${date(a.warranty)}</p>\
<p>\
<b>Kalibrasi berikutnya</b>\
<br>${date(a.nextCal)}</p>\
<p>\
<b>Jam operasi</b>\
<br>${Number(a.runtime || 0).toLocaleString('id-ID')} jam</p>\
<p>\
<b>Catatan</b>\
<br>${esc(a.notes || '-')}</p>\
</div>\
<div>\
<h3>Ringkasan riwayat</h3>\
<p>\
<b>${wo.length}</b> work order tercatat</p>\
<p>\
<b>${pm.length}</b> jadwal preventive maintenance</p>\
<p>\
<b>${cal.length}</b> riwayat kalibrasi</p>\
<h3 style="margin-top:18px">Work order terakhir</h3>${wo.slice(-4).reverse().map(w => `<p>${w.id} · ${badge(w.status)}<small>${date(w.reported)}</small>\
</p>`).join('') || '<p class="muted">Belum ada work order.</p>'}</div>\
</div>\
<div class="modal-actions">${isTech() ? `<button class="btn secondary" id="editAsset">Edit Aset</button>\
<button class="btn" id="assetWO">Buat WO</button>` : ''}<button class="btn secondary" data-close>Tutup</button>\
</div>`);
    $('#editAsset')?.addEventListener('click', () => assetModal(a));
    $('#assetWO')?.addEventListener('click', () => {
    closeModal();

    woModal({
        _newFromAsset: true,
        asset: a.id,
        type: 'Korektif',
        priority: 'Sedang',
        assigned: user.name,
        target: iso(2),
        status: 'Menunggu',
        problem: '',
        downtime: 0,
        log: []
    });
});
}
