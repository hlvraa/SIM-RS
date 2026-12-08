// SIMRS IPS - lapisan data Supabase.
// Modul lain TIDAK perlu diubah: tetap membaca/menulis db.assets, db.wo, dst.
// lalu memanggil save('assets') seperti biasa. save() sekarang mengirim perubahan ke Supabase.

const COLLECTIONS = {
    assets:  { table: 'assets',         order: ['id', true],
               cols: ['id','name','category','brand','model','serial','location','condition','risk','purchase','warranty','last_cal','next_cal','runtime','notes'] },
    vendors: { table: 'vendors',        order: ['id', true],
               cols: ['id','name','service','contact','email','rating','contract'] },
    reports: { table: 'damage_reports', order: ['reported', false],
               cols: ['id','asset','unit','priority','problem','attachments','reported_by','reported','status','wo_id','log'] },
    wo:      { table: 'work_orders',    order: ['reported', false],
               cols: ['id','asset','type','priority','reported_by','unit','reported','problem','status','assigned','target','downtime','root','action','parts','cost','source_report_id','log'] },
    pm:      { table: 'pm_schedules',   order: ['id', true],
               cols: ['id','asset','task','frequency','due','assignee','status','checklist','completed','result','outcome','checks'] },
    cal:     { table: 'calibrations',   order: ['id', true],
               cols: ['id','asset','vendor','date','due','result','certificate','cost'] },
    parts:   { table: 'spare_parts',    order: ['id', true],
               cols: ['id','name','sku','stock','min','unit','price','location','supplier'] }
};

const toSnake = s => s.replace(/[A-Z]/g, c => '_' + c.toLowerCase());
const toCamel = s => s.replace(/_([a-z])/g, (_, c) => c.toUpperCase());

// objek aplikasi (camelCase) -> baris database (snake_case)
function rowFromRecord(k, rec) {
    const { cols } = COLLECTIONS[k], row = {}, extra = {};
    for (const [key, val] of Object.entries(rec)) {
        const col = toSnake(key);
        if (cols.includes(col)) row[col] = val === '' ? null : val;
        else extra[key] = val;
    }
    row.extra = extra;
    return row;
}

// baris database -> objek aplikasi. null dijadikan '' (sama seperti data demo lama)
function recordFromRow(row) {
    const rec = {};
    for (const [col, val] of Object.entries(row)) {
        if (col !== 'extra') rec[toCamel(col)] = val === null ? '' : val;
    }
    return Object.assign(rec, row.extra || {});
}

const stable = row => JSON.stringify(Object.fromEntries(Object.entries(row).sort(([a], [b]) => a < b ? -1 : 1)));

// snapshot terakhir yang diketahui ada di database: koleksi -> Map(id -> tanda tangan baris)
const snap = {};
let dbQueue = Promise.resolve();   // semua penulisan diantrekan berurutan

async function syncCollection(k) {
    const { table } = COLLECTIONS[k], before = snap[k] || new Map(), after = new Map();
    const inserts = [], updates = [];
    for (const rec of db[k]) {
        const row = rowFromRecord(k, rec), sig = stable(row);
        after.set(rec.id, sig);
        if (!before.has(rec.id)) inserts.push(row);
        else if (before.get(rec.id) !== sig) updates.push(row);
    }
    const removed = [...before.keys()].filter(id => !after.has(id));
    // data baru memakai INSERT: kalau ID bentrok dengan data teman, gagal (tidak menimpa)
    if (inserts.length) { const { error } = await sb.from(table).insert(inserts); if (error) throw error; }
    if (updates.length) { const { error } = await sb.from(table).upsert(updates, { onConflict: 'id' }); if (error) throw error; }
    if (removed.length) { const { error } = await sb.from(table).delete().in('id', removed); if (error) throw error; }
    snap[k] = after;
}

// dipanggil oleh save(k) di core.js
function dbSave(k) {
    if (!sb || !user || !COLLECTIONS[k]) return;   // 'audit' ditangani dbAudit
    dbQueue = dbQueue.then(() => syncCollection(k)).catch(async err => {
        console.error('Gagal sinkron', k, err);
        toast('Gagal menyimpan ke database: ' + (err.message || err));
        try { await dbLoadAll(); render(); } catch (e) { console.error(e); }
    });
}

// dipanggil oleh logAudit() di core.js
function dbAudit(entry) {
    if (!sb || !user) return;
    dbQueue = dbQueue
        .then(() => sb.from('audit_logs').insert({ at: entry.at, by_name: entry.by, action: entry.action, detail: String(entry.detail ?? '') }))
        .then(({ error }) => { if (error) console.error('Audit gagal disimpan', error); })
        .catch(e => console.error('Audit gagal disimpan', e));
}

async function dbLoadAll() {
    const jobs = Object.entries(COLLECTIONS).map(async ([k, c]) => {
        const { data, error } = await sb.from(c.table).select('*').order(c.order[0], { ascending: c.order[1] });
        if (error) throw error;
        db[k] = data.map(recordFromRow);
        snap[k] = new Map(db[k].map(rec => [rec.id, stable(rowFromRecord(k, rec))]));
    });
    jobs.push((async () => {
        const { data, error } = await sb.from('audit_logs').select('at,by_name,action,detail').order('at', { ascending: false }).limit(250);
        if (error) throw error;
        db.audit = data.map(r => ({ at: r.at, by: r.by_name, action: r.action, detail: r.detail }));
    })());
    await Promise.all(jobs);
}

async function dbProfile(authUser) {
    const { data: p, error } = await sb.from('profiles').select('*').eq('id', authUser.id).maybeSingle();
    if (error) { console.error('Gagal membaca profil', error); await sb.auth.signOut(); throw new Error('Gagal membaca profil: ' + error.message); }
    if (!p) { await sb.auth.signOut(); throw new Error('Profil akun tidak ditemukan. Hubungi administrator.'); }
    if (!p.is_approved) { await sb.auth.signOut(); throw new Error('Akun belum disetujui administrator.'); }
    return { email: p.email, name: p.name || p.email.split('@')[0], role: p.role, unit: p.unit || '' };
}

async function dbLogin(email, password) {
    if (!sb) throw new Error('Isi SUPABASE_URL dan SUPABASE_ANON_KEY di js/supabase-config.js dulu.');
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw new Error(/confirm/i.test(error.message) ? 'Email belum dikonfirmasi. Cek inbox kamu.' : 'Email atau password tidak sesuai.');
    return dbProfile(data.user);
}

async function dbLogout() {
    if (sb) await sb.auth.signOut();
    Object.keys(COLLECTIONS).forEach(k => { db[k] = []; delete snap[k]; });
    db.audit = [];
}

// pulihkan sesi login saat halaman di-refresh
window.addEventListener('load', async () => {
    if (!sb) return;
    try {
        const { data } = await sb.auth.getSession();
        if (!data.session) return;
        user = await dbProfile(data.session.user);
        await dbLoadAll();
        render();
    } catch (e) { console.error(e); }
});

if (typeof module !== 'undefined') module.exports = { COLLECTIONS, rowFromRecord, recordFromRow, stable, toSnake, toCamel };