// Adapter data demonstrasi Tahap 1.
// Tahap ini belum menggunakan server atau MySQL. Semua perubahan hanya tersimpan di browser lokal.
const DEMO_PASSWORD = 'Demo123!';
const DEMO_USERS = {
    admin: { email: 'admin@simrs.local', password: DEMO_PASSWORD, name: 'Rizky Pratama', role: 'admin', unit: 'Instalasi Pemeliharaan Sarana' },
    teknisi: { email: 'teknisi@simrs.local', password: DEMO_PASSWORD, name: 'Budi Santoso', role: 'teknisi', unit: 'Instalasi Pemeliharaan Sarana' },
    nakes: { email: 'nakes@simrs.local', password: DEMO_PASSWORD, name: 'Ns. Sari Wulandari', role: 'nakes', unit: 'IGD' }
};
const DEMO_STORAGE_PREFIX = 'simrs_ips_stage1_';

async function dbLogin(email, password) {
    const account = Object.values(DEMO_USERS).find(item => item.email.toLowerCase() === email.toLowerCase());
    if (!account || account.password !== password) {
        throw new Error('Email atau password demonstrasi tidak sesuai. Gunakan salah satu akun akses demonstrasi.');
    }
    return { email: account.email, name: account.name, role: account.role, unit: account.unit };
}

async function dbLoadAll() {
    Object.keys(defaults).forEach(key => {
        try {
            const saved = localStorage.getItem(DEMO_STORAGE_PREFIX + key);
            db[key] = saved ? JSON.parse(saved) : structuredClone(defaults[key]);
        } catch (error) {
            console.warn(`Data ${key} tidak dapat dibaca. Menggunakan data awal.`, error);
            db[key] = structuredClone(defaults[key]);
        }
    });
}

function dbSave(key) {
    if (!Object.prototype.hasOwnProperty.call(db, key)) return;
    try {
        localStorage.setItem(DEMO_STORAGE_PREFIX + key, JSON.stringify(db[key]));
    } catch (error) {
        console.error(`Gagal menyimpan ${key} ke browser.`, error);
        toast('Penyimpanan browser penuh atau tidak tersedia.', 'error');
    }
}

function dbAudit(entry) {
    db.audit = db.audit || [];
    // logAudit sudah memasukkan entry ke db.audit; simpan seluruh koleksi agar tetap konsisten.
    dbSave('audit');
}

async function dbLogout() {
    // Data demo tidak dihapus saat keluar agar perubahan tetap tersedia di browser yang sama.
    return true;
}
