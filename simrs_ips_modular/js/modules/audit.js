function audit() {
    let list = db.audit;
    $('#page').innerHTML = head('Audit Trail', 'Jejak aktivitas pengguna untuk mendukung ketertelusuran perubahan data dan akuntabilitas.') + `<div class="panel">\
<div class="panel-head">\
<h3>Log aktivitas (${list.length})</h3>\
<button class="btn secondary small" id="clearAudit">Bersihkan log demo</button>\
</div>\
<div class="table-wrap">\
<table>\
<thead>\
<tr>\
<th>Waktu</th>\
<th>Pengguna</th>\
<th>Aktivitas</th>\
<th>Detail</th>\
</tr>\
</thead>\
<tbody>${list.map(x => `<tr>\
<td>${dt(x.at)}</td>\
<td>${esc(x.by)}</td>\
<td>\
<b>${esc(x.action)}</b>\
</td>\
<td>${esc(x.detail)}</td>\
</tr>`).join('') || '<tr><td colspan="4" class="empty">Belum ada aktivitas terekam. Aktivitas perubahan data akan muncul di sini.</td></tr>'}</tbody>\
</table>\
</div>\
</div>`;
    $('#clearAudit').onclick = () => {
        if (confirm('Hapus seluruh audit trail demo?')) {
            db.audit = [];
            save('audit');
            render()
        }
    }
}
