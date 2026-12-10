function parts() {
    let low = db.parts.filter(p => p.stock <= p.min);
    $('#page').innerHTML = head('Manajemen Suku Cadang', 'Kontrol persediaan, batas minimum, nilai stok, transaksi keluar/masuk, dan permintaan pengadaan.', isTech() ? '<button class="btn" id="addPart">＋ Tambah Item</button>' : '') + `<div class="cards">${stat('Jenis komponen', db.parts.length, 'Item terdaftar', '▤', '#e8f3f5')}${stat('Stok minimum', low.length, 'Perlu restock', '⚠', '#fff0f0')}${stat('Total unit stok', db.parts.reduce((s, p) => s + p.stock, 0), 'Akumulasi kuantitas', '▣', '#eaf3fc')}${stat('Nilai persediaan', 'Rp ' + db.parts.reduce((s, p) => s + p.stock * p.price, 0).toLocaleString('id-ID'), 'Estimasi nilai stok', 'Rp', '#f1edfa')}</div>\
<div class="panel">\
<div class="table-wrap">\
<table>\
<thead>\
<tr>\
<th>Kode / SKU</th>\
<th>Nama komponen</th>\
<th>Stok</th>\
<th>Minimum</th>\
<th>Harga/unit</th>\
<th>Lokasi</th>\
<th>Pemasok</th>\
<th>Aksi</th>\
</tr>\
</thead>\
<tbody>${db.parts.map(p => `<tr>\
<td>\
<b>${p.id}</b>\
<small>${esc(p.sku)}</small>\
</td>\
<td>${esc(p.name)}</td>\
<td>${badge(p.stock <= p.min ? 'Stok Rendah' : p.stock + ' ' + p.unit)}</td>\
<td>${p.min}</td>\
<td>Rp ${p.price.toLocaleString('id-ID')}</td>\
<td>${esc(p.location)}</td>\
<td>${esc(p.supplier)}</td>\
<td>${isTech() ? `<button class="btn small" data-stock="${p.id}">Transaksi</button>` : '-'}</td>\
</tr>`).join('')}</tbody>\
</table>\
</div>\
</div>\
<div class="panel">\
<div class="panel-head">\
<h3>Daftar kebutuhan restock</h3>\
<span class="badge b-amber">${low.length} item</span>\
</div>${low.map(p => `<p style="margin:8px 0">${esc(p.name)} — stok ${p.stock}, minimum ${p.min} <button class="btn secondary small" data-request="${p.id}">Buat permintaan</button>\
</p>`).join('') || '<p class="muted">Tidak ada item di bawah batas minimum.</p>'}</div>`;
    $('#addPart')?.addEventListener('click', () => partModal());
    document.querySelectorAll('[data-stock]').forEach(b => b.onclick = () => stockModal(b.dataset.stock));
    document.querySelectorAll('[data-request]').forEach(b => b.onclick = () => requestStock(b.dataset.request))
}
function partModal() {
    showModal('Tambah Item Suku Cadang', `<form id="partForm">\
<div class="form-grid">${[['id', 'Kode item'], ['name', 'Nama komponen'], ['sku', 'SKU'], ['stock', 'Stok awal', 'number'], ['min', 'Stok minimum', 'number'], ['unit', 'Satuan'], ['price', 'Harga per unit (Rp)', 'number'], ['location', 'Lokasi penyimpanan']].map(([n, l, t]) => `<div class="field">\
<label>${l}</label>\
<input name="${n}" type="${t || 'text'}" required>\
</div>`).join('')}<div class="field"><label>Pemasok</label><select name="supplier" required>${db.vendors.map(v => `<option value="${esc(v.name)}">${esc(v.name)}</option>`).join('') || '<option value="">Belum ada vendor terdaftar</option>'}</select></div></div>\
<div class="modal-actions">\
<button type="button" class="btn secondary" data-close>Batal</button>\
<button class="btn">Simpan</button>\
</div>\
</form>`);
    $('#partForm').onsubmit = e => {
        e.preventDefault();
        let d = Object.fromEntries(new FormData(e.target));
        d.stock = +d.stock;
        d.min = +d.min;
        d.price = +d.price;
        db.parts.push(d);
        save('parts');
        logAudit('Tambah item stok', d.id);
        closeModal();
        render();
        toast('Item ditambahkan')
    }
}
function stockModal(id) {
    let p = db.parts.find(x => x.id === id);
    showModal('Transaksi Persediaan • ' + p.name, `<form id="stockForm">\
<div class="field">\
<label>Jenis transaksi</label>\
<select name="type">\
<option value="in">Barang masuk / penerimaan</option>\
<option value="out">Barang keluar / pemakaian</option>\
<option value="adjust">Penyesuaian stok</option>\
</select>\
</div>\
<div class="field">\
<label>Jumlah unit</label>\
<input type="number" name="qty" min="1" required>\
</div>\
<div class="field">\
<label>Referensi / keterangan</label>\
<input name="note" placeholder="Nomor PO, WO, atau alasan transaksi" required>\
</div>\
<p class="muted">Stok saat ini: <b>${p.stock} ${p.unit}</b>\
</p>\
<div class="modal-actions">\
<button type="button" class="btn secondary" data-close>Batal</button>\
<button class="btn">Proses Transaksi</button>\
</div>\
</form>`);
    $('#stockForm').onsubmit = e => {
        e.preventDefault();
        let d = Object.fromEntries(new FormData(e.target)), q = +d.qty;
        if (d.type === 'out' && q > p.stock) {
            toast('Stok tidak mencukupi.');
            return
        }
        p.stock = d.type === 'in' ? p.stock + q : d.type === 'out' ? p.stock - q : q;
        save('parts');
        logAudit('Transaksi stok', p.id + ' ' + d.type + ' ' + q + ' unit: ' + d.note);
        closeModal();
        render();
        toast('Stok diperbarui')
    }
}
function requestStock(id) {
    let p = db.parts.find(x => x.id === id);
    showModal('Permintaan Pengadaan', `<form id="reqForm">\
<p>Item: <b>${esc(p.name)}</b>\
<br>Stok saat ini: ${p.stock} ${p.unit}</p>\
<div class="field">\
<label>Jumlah yang diminta</label>\
<input type="number" name="qty" min="1" value="${Math.max(1, p.min * 2 - p.stock)}" required>\
</div>\
<div class="field">\
<label>Alasan kebutuhan</label>\
<textarea name="reason" required>Stok berada pada atau di bawah batas minimum.</textarea>\
</div>\
<div class="modal-actions">\
<button type="button" class="btn secondary" data-close>Batal</button>\
<button class="btn">Ajukan Permintaan</button>\
</div>\
</form>`);
    $('#reqForm').onsubmit = e => {
        e.preventDefault();
        let d = Object.fromEntries(new FormData(e.target));
        logAudit('Permintaan pengadaan', p.id + ' sejumlah ' + d.qty + ' unit. ' + d.reason);
        closeModal();
        toast('Permintaan dicatat di audit trail')
    }
}
