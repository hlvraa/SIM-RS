
let adminUserFilter = 'pending';

async function adminUsers() {
    if (!isAdmin()) {
        toast('Akses hanya tersedia untuk administrator.', 'error');
        view = 'dashboard';
        return dashboard();
    }

    $('#page').innerHTML = `
        <div class="page-head">
            <div>
                <h2>Manajemen Pengguna</h2>
                <p>Kelola akun dan persetujuan akses pengguna SIMRS IPS.</p>
            </div>
            <button class="btn secondary" id="refreshUsers">
                ↻ Muat Ulang
            </button>
        </div>

        <div class="cards" id="userStats">
            <div class="stat">
                <label>Total Pengguna</label>
                <strong>-</strong>
            </div>
            <div class="stat">
                <label>Menunggu Persetujuan</label>
                <strong>-</strong>
            </div>
            <div class="stat">
                <label>Pengguna Aktif</label>
                <strong>-</strong>
            </div>
            <div class="stat">
                <label>Pengajuan Ditolak</label>
                <strong>-</strong>
            </div>
        </div>

        <section class="panel">
            <div class="panel-head">
                <div>
                    <h3>Daftar Pengguna</h3>
                    <p>Periksa informasi pendaftar dan tentukan status akses.</p>
                </div>
            </div>

            <div class="user-tabs">
                <button class="btn small" data-filter="pending">
                    Menunggu Persetujuan
                </button>
                <button class="btn small secondary" data-filter="active">
                    Pengguna Aktif
                </button>
                <button class="btn small secondary" data-filter="rejected">
                    Ditolak
                </button>
            </div>

            <div id="userTable" class="table-wrap">
                <div class="empty">Memuat data pengguna...</div>
            </div>
        </section>
    `;

    document.getElementById('refreshUsers').onclick = loadAdminUsers;

    document.querySelectorAll('[data-filter]').forEach(button => {
        button.onclick = () => {
            adminUserFilter = button.dataset.filter;
            loadAdminUsers();
        };
    });

    await loadAdminUsers();
}

async function loadAdminUsers() {
    const table = document.getElementById('userTable');
    if (!table) return;

    table.innerHTML = '<div class="empty">Memuat data pengguna...</div>';

    try {
        const result = await apiRequest('/auth/admin/users');
        const users = result.users || [];

        const pending = users.filter(u => u.status === 'pending' && u.role === 'teknisi');
        const active = users.filter(u => u.status === 'active');
        const rejected = users.filter(u => u.status === 'rejected');

        document.getElementById('userStats').innerHTML = `
            <div class="stat">
                <label>Total Pengguna</label>
                <strong>${users.length}</strong>
            </div>
            <div class="stat">
                <label>Menunggu Persetujuan</label>
                <strong>${pending.length}</strong>
            </div>
            <div class="stat">
                <label>Pengguna Aktif</label>
                <strong>${active.length}</strong>
            </div>
            <div class="stat">
                <label>Pengajuan Ditolak</label>
                <strong>${rejected.length}</strong>
            </div>
        `;

        const selectedUsers = adminUserFilter === 'pending'
            ? pending
            : adminUserFilter === 'active'
                ? active
                : rejected;

        document.querySelectorAll('[data-filter]').forEach(button => {
            const selected = button.dataset.filter === adminUserFilter;
            button.classList.toggle('secondary', !selected);
        });

        if (!selectedUsers.length) {
            table.innerHTML = `
                <div class="empty">
                    Tidak ada pengguna pada kategori ini.
                </div>
            `;
            return;
        }

        table.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Nama Pengguna</th>
                        <th>Email</th>
                        <th>NIP</th>
                        <th>Unit</th>
                        <th>Tanggal Daftar</th>
                        <th>Status</th>
                        ${adminUserFilter === 'pending' ? '<th>Aksi</th>' : ''}
                    </tr>
                </thead>
                <tbody>
                    ${selectedUsers.map(u => `
                        <tr>
                            <td>
                                <b>${esc(u.full_name)}</b>
                                <small style="display:block;color:var(--muted)">
                                    ${esc(u.phone || '-')}
                                </small>
                            </td>
                            <td>${esc(u.email)}</td>
                            <td>${esc(u.employee_id || '-')}</td>
                            <td>${esc(u.unit || '-')}</td>
                            <td>${date(u.created_at)}</td>
                            <td>
                                <span class="badge ${
                                    u.status === 'active'
                                        ? 'asset-condition-good'
                                        : u.status === 'pending'
                                            ? 'asset-condition-attention'
                                            : 'asset-condition-damaged'
                                }">
                                    ${esc(u.status)}
                                </span>
                            </td>
                            ${adminUserFilter === 'pending' ? `
                                <td>
                                    <div class="user-actions">
                                        <button
                                            class="btn small"
                                            data-approve="${u.id}">
                                            Setujui
                                        </button>
                                        <button
                                            class="btn small danger"
                                            data-reject="${u.id}">
                                            Batalkan
                                        </button>
                                    </div>
                                </td>
                            ` : ''}
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        document.querySelectorAll('[data-approve]').forEach(button => {
            button.onclick = () => processTechnician(
                button.dataset.approve,
                'active'
            );
        });

        document.querySelectorAll('[data-reject]').forEach(button => {
            button.onclick = () => processTechnician(
                button.dataset.reject,
                'rejected'
            );
        });

    } catch (error) {
        table.innerHTML = `
            <div class="empty">
                Gagal memuat data pengguna: ${esc(error.message)}
            </div>
        `;
    }
}

async function processTechnician(id, status) {
    const approve = status === 'active';

    const confirmed = window.confirm(
        approve
            ? 'Apakah kamu yakin ingin menyetujui akun teknisi ini?'
            : 'Apakah kamu yakin ingin membatalkan pengajuan akun teknisi ini?'
    );

    if (!confirmed) return;

    try {
        const result = await apiRequest(
            `/auth/admin/users/${encodeURIComponent(id)}/status`,
            {
                method: 'PATCH',
                body: { status }
            }
        );

        toast(result.message || 'Status pengguna berhasil diperbarui.', 'success');
        await loadAdminUsers();

    } catch (error) {
        toast(error.message || 'Gagal memperbarui status pengguna.', 'error');
    }
}
