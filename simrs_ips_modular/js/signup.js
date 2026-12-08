// Halaman pendaftaran akun (signup.html) - Supabase Auth
const form = document.getElementById('signupForm');
const msg = document.getElementById('signupMsg');
const btn = document.getElementById('signupBtn');

function showMsg(text, kind) {
    msg.textContent = text;
    msg.style.color = kind === 'error' ? 'var(--red)' : kind === 'ok' ? 'var(--green)' : 'var(--muted)';
}

form.addEventListener('submit', async e => {
    e.preventDefault();
    const role = document.getElementById('role').value;
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirm = document.getElementById('confirm').value;

    if (!sb) return showMsg('Isi SUPABASE_URL dan SUPABASE_ANON_KEY di js/supabase-config.js dulu.', 'error');
    if (!role) return showMsg('Pilih peran terlebih dahulu.', 'error');
    if (!email) return showMsg('Email wajib diisi.', 'error');
    if (password.length < 6) return showMsg('Password minimal 6 karakter.', 'error');
    if (password !== confirm) return showMsg('Konfirmasi password tidak sama.', 'error');

    btn.disabled = true;
    showMsg('Membuat akun...', 'info');

    // Peran dikirim lewat metadata; trigger di database yang membuat baris profiles
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { role } } });
    btn.disabled = false;

    if (error) return showMsg('Gagal: ' + error.message, 'error');

    form.reset();
    if (role === 'admin') {
        showMsg('Akun administrator dibuat. Menunggu persetujuan administrator lain sebelum bisa masuk.', 'ok');
    } else if (!data.session) {
        showMsg('Akun dibuat. Cek email untuk konfirmasi, lalu masuk.', 'ok');
    } else {
        sb.auth.signOut();
        showMsg('Akun berhasil dibuat. Silakan masuk.', 'ok');
    }
});
