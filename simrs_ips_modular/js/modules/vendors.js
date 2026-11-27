function vendors() {
    $('#page').innerHTML = head('Vendor & Kontrak', 'Direktori mitra pemeliharaan, kalibrasi, pemasok, kontak, evaluasi layanan, dan masa kontrak.', isTech() ? '<button class="btn" id="addVendor">＋ Tambah Vendor</button>' : '') + `<div class="layout-3">${db.vendors.map(v => `<div class="panel">\
<div class="panel-head">\
<h3>${esc(v.name)}</h3>${badge('Aktif')}</div>\
<p class="muted">${esc(v.service)}</p>\
<p>\
<b>Kontak</b>\
<br>${esc(v.contact)}<br>${esc(v.email)}</p>\
<p>\
<b>Rating layanan</b>\
<br>\
<span class="kpi">${v.rating}</span> / 5</p>\
<p>\
<b>Kontrak sampai</b>\
<br>${date(v.contract)}</p>\
</div>`).join('')}</div>`;
    $('#addVendor')?.addEventListener('click', () => vendorModal())
}
function vendorModal() {
    showModal('Tambah Vendor', `<form id="vendorForm">\
<div class="field">\
<label>Nama perusahaan</label>\
<input name="name" required>\
</div>\
<div class="field">\
<label>Jenis layanan</label>\
<input name="service" required>\
</div>\
<div class="form-grid">\
<div class="field">\
<label>Telepon</label>\
<input name="contact">\
</div>\
<div class="field">\
<label>Email</label>\
<input name="email" type="email">\
</div>\
<div class="field">\
<label>Rating (0–5)</label>\
<input name="rating" type="number" min="0" max="5" step="0.1" value="4">\
</div>\
<div class="field">\
<label>Kontrak sampai</label>\
<input name="contract" type="date">\
</div>\
</div>\
<div class="modal-actions">\
<button type="button" class="btn secondary" data-close>Batal</button>\
<button class="btn">Simpan Vendor</button>\
</div>\
</form>`);
    $('#vendorForm').onsubmit = e => {
        e.preventDefault();
        let d = Object.fromEntries(new FormData(e.target));
        d.id = 'VEN-' + String(db.vendors.length + 1).padStart(2, '0');
        d.rating = +d.rating;
        db.vendors.push(d);
        save('vendors');
        logAudit('Tambah vendor', d.name);
        closeModal();
        render();
        toast('Vendor ditambahkan')
    }
}
