const form = document.getElementById('signupForm');
const message = document.getElementById('signupMsg');
const submitButton = document.getElementById('signupBtn');

document.getElementById('signupBrand').innerHTML = brandMarkup('compact');

document.querySelectorAll('[data-toggle-password]').forEach(button => {
    button.addEventListener('click', () => {
        const input = document.getElementById(button.dataset.togglePassword);
        const visible = input.type === 'password';
        input.type = visible ? 'text' : 'password';
        button.textContent = visible ? 'Sembunyi' : 'Lihat';
    });
});

function passwordChecks(value) {
    return {
        length: value.length >= 8,
        upper: /[A-Z]/.test(value),
        lower: /[a-z]/.test(value),
        number: /\d/.test(value),
        symbol: /[^A-Za-z0-9]/.test(value)
    };
}

function renderPasswordRules() {
    const checks = passwordChecks(document.getElementById('password').value);
    Object.entries(checks).forEach(([key, valid]) => {
        const rule = document.querySelector(`[data-rule="${key}"]`);
        if (!rule) return;
        rule.classList.toggle('is-valid', valid);
        rule.textContent = `${valid ? '✓' : '○'} ${rule.textContent.replace(/^[✓○]\s*/, '')}`;
    });
}

document.getElementById('password').addEventListener('input', renderPasswordRules);

form.addEventListener('submit', async event => {
    event.preventDefault();
    const fullName = document.getElementById('fullName').value.trim();
    const employeeId = document.getElementById('employeeId').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const unit = document.getElementById('unit').value;
    const role = document.getElementById('role').value;
    const password = document.getElementById('password').value;
    const confirmation = document.getElementById('confirmPassword').value;
    const checks = passwordChecks(password);

    const showMessage = (text, kind = 'error') => {
        message.textContent = text;
        message.className = `form-message is-${kind}`;
    };

    if (!fullName || !email || !phone || !unit || !role) {
        showMessage('Lengkapi seluruh kolom yang wajib diisi.');
        return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showMessage('Format email belum benar.');
        return;
    }
    if (!/^[0-9+\-\s()]{8,30}$/.test(phone)) {
        showMessage('Masukkan nomor telepon yang valid.');
        return;
    }
    if (Object.values(checks).some(valid => !valid)) {
        showMessage('Password belum memenuhi seluruh persyaratan.');
        return;
    }
    if (password !== confirmation) {
        showMessage('Konfirmasi password tidak sama.');
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Mengirim pendaftaran...';
    showMessage('Menyimpan akun ke database SIMRS...', 'info');

    try {
        const result = await apiRequest('/auth/register', {
            method: 'POST',
            body: { fullName, employeeId, email, phone, unit, role, password }
        });

        if (result.status === 'pending') {
            showMessage(result.message, 'success');
            submitButton.disabled = false;
            submitButton.innerHTML = 'Pendaftaran terkirim <span aria-hidden="true">✓</span>';
            return;
        }

        showMessage(`${result.message} Mengalihkan ke halaman utama...`, 'success');
        submitButton.textContent = 'Pendaftaran berhasil';
        window.setTimeout(() => { window.location.href = 'index.html'; }, 1000);
    } catch (error) {
        showMessage(error.message || 'Pendaftaran gagal. Periksa kembali data dan koneksi server.');
        submitButton.disabled = false;
        submitButton.innerHTML = 'Daftar akun <span aria-hidden="true">→</span>';
    }
});
