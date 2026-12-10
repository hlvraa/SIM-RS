const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
const SALT_ROUNDS = 12;
const PUBLIC_ROLES = new Set(['nakes', 'teknisi']);

function passwordIsValid(password) {
  return typeof password === 'string'
    && password.length >= 8
    && /[A-Z]/.test(password)
    && /[a-z]/.test(password)
    && /\d/.test(password)
    && /[^A-Za-z0-9]/.test(password);
}

function publicUser(row) {
  return {
    id: row.id,
    name: row.full_name,
    email: row.email,
    phone: row.phone || '',
    role: row.role,
    unit: row.unit,
    status: row.status
  };
}

function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate(error => error ? reject(error) : resolve());
  });
}

function saveSession(req) {
  return new Promise((resolve, reject) => {
    req.session.save(error => error ? reject(error) : resolve());
  });
}

router.post('/register', async (req, res, next) => {
  try {
    const fullName = String(req.body.fullName || '').trim();
    const employeeId = String(req.body.employeeId || '').trim() || null;
    const email = String(req.body.email || '').trim().toLowerCase();
    const phone = String(req.body.phone || '').trim();
    const unit = String(req.body.unit || '').trim();
    const role = String(req.body.role || 'nakes').trim();
    const password = req.body.password;

    if (!fullName || fullName.length > 150 || !email || email.length > 190 || !phone || !unit) {
      return res.status(400).json({ message: 'Lengkapi seluruh data wajib dengan format yang benar.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Format email tidak valid.' });
    }
    if (!/^[0-9+\-\s()]{8,30}$/.test(phone)) {
      return res.status(400).json({ message: 'Nomor telepon tidak valid.' });
    }
    if (!PUBLIC_ROLES.has(role)) {
      return res.status(400).json({ message: 'Role pendaftaran tidak diizinkan.' });
    }
    if (!passwordIsValid(password)) {
      return res.status(400).json({ message: 'Password harus minimal 8 karakter dan memiliki huruf kapital, huruf kecil, angka, serta simbol.' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    // Tenaga kesehatan dapat langsung aktif. Pengajuan role teknisi harus
    // disetujui administrator agar pendaftaran publik tidak menaikkan hak akses.
    const status = role === 'nakes' ? 'active' : 'pending';

    const [result] = await pool.execute(
      `INSERT INTO users (full_name, employee_id, email, phone, unit, role, status, password_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [fullName, employeeId, email, phone, unit, role, status, passwordHash]
    );

    if (status === 'active') {
      await regenerateSession(req);
      req.session.user = { id: result.insertId };
      await saveSession(req);
      const [rows] = await pool.execute(
        'SELECT id, full_name, email, phone, role, status, unit FROM users WHERE id = ?',
        [result.insertId]
      );
      return res.status(201).json({
        message: 'Pendaftaran berhasil. Akun aktif dan kamu sudah masuk.',
        status,
        user: publicUser(rows[0])
      });
    }

    return res.status(201).json({
      message: 'Pengajuan akun teknisi berhasil disimpan. Akun menunggu persetujuan administrator.',
      status
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email atau NIP/ID pegawai sudah terdaftar.' });
    }
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password wajib diisi.' });
    }

    const [rows] = await pool.execute(
      `SELECT id, full_name, email, phone, role, status, unit, password_hash
       FROM users WHERE email = ? LIMIT 1`,
      [email]
    );
    const account = rows[0];
    const passwordMatches = account ? await bcrypt.compare(password, account.password_hash) : false;

    if (!account || !passwordMatches) {
      return res.status(401).json({ message: 'Email atau password tidak sesuai.' });
    }
    if (account.status === 'pending') {
      return res.status(403).json({ message: 'Akun masih menunggu persetujuan administrator.' });
    }
    if (account.status === 'rejected') {
      return res.status(403).json({ message: 'Pengajuan akun ditolak oleh administrator. Hubungi administrator untuk informasi lebih lanjut.'});
    }
    if (account.status !== 'active') {
      return res.status(403).json({ message: 'Akun dinonaktifkan. Hubungi administrator.' });
    }

    await regenerateSession(req);
    req.session.user = publicUser(account);
    await saveSession(req);

    res.json({ message: 'Login berhasil.', user: publicUser(account) });
  } catch (error) {
    next(error);
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.authUser });
});

router.post('/logout', (req, res, next) => {
  if (!req.session) return res.json({ message: 'Logout berhasil.' });
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie('simrs.sid', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.SESSION_COOKIE_SECURE === 'true'
    });
    res.json({ message: 'Logout berhasil.' });
  });
});


// Daftar pengguna untuk dashboard administrator.
router.get('/admin/users', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const status = ['pending', 'active', 'suspended', 'rejected'].includes(req.query.status)
      ? req.query.status
      : null;

    const [rows] = status
      ? await pool.execute(
          `SELECT id, full_name, employee_id, email, phone, unit,
                  role, status, created_at
           FROM users
           WHERE status = ?
           ORDER BY created_at DESC`,
          [status]
        )
      : await pool.execute(
          `SELECT id, full_name, employee_id, email, phone, unit,
                  role, status, created_at
           FROM users
           ORDER BY created_at DESC`
        );

    res.json({ users: rows });
  } catch (error) {
    next(error);
  }
});

// Persetujuan atau penolakan pengajuan akun teknisi.
router.patch('/admin/users/:id/status', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const status = String(req.body.status || '');

    if (!Number.isSafeInteger(id) || id < 1) {
      return res.status(400).json({ message: 'ID pengguna tidak valid.' });
    }

    if (!['active', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status persetujuan tidak valid.' });
    }

    // Hanya akun teknisi berstatus pending yang dapat diproses.
    const [result] = await pool.execute(
      `UPDATE users
       SET status = ?
       WHERE id = ?
         AND role = 'teknisi'
         AND status = 'pending'`,
      [status, id]
    );

    if (!result.affectedRows) {
      return res.status(409).json({
        message: 'Pengajuan tidak ditemukan, bukan akun teknisi, atau sudah diproses.'
      });
    }

    res.json({
      message: status === 'active'
        ? 'Akun teknisi berhasil disetujui.'
        : 'Pengajuan akun teknisi berhasil ditolak.',
      status
    });
  } catch (error) {
    next(error);
  }
});


// Daftar teknisi aktif untuk pilihan penanggung jawab pada modul operasional.
router.get('/technicians', requireAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, full_name, unit
       FROM users
       WHERE role = 'teknisi' AND status = 'active'
       ORDER BY full_name ASC`
    );
    res.json({
      users: rows.map(row => ({ id: row.id, name: row.full_name, unit: row.unit }))
    });
  } catch (error) {
    next(error);
  }
});

// Pengguna hanya dapat mengubah profil miliknya sendiri.
router.patch('/profile', requireAuth, async (req, res, next) => {
  try {
    const fullName = String(req.body.fullName || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const phone = String(req.body.phone || '').trim();
    const unit = String(req.body.unit || '').trim();
    const currentPassword = String(req.body.currentPassword || '');
    const newPassword = String(req.body.newPassword || '');

    if (!fullName || fullName.length > 150 || !email || email.length > 190 || !unit) {
      return res.status(400).json({ message: 'Nama, email, dan unit wajib diisi dengan benar.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Format email tidak valid.' });
    }
    if (phone && !/^[0-9+\-\s()]{8,30}$/.test(phone)) {
      return res.status(400).json({ message: 'Nomor telepon tidak valid.' });
    }

    if (newPassword) {
      if (!passwordIsValid(newPassword)) {
        return res.status(400).json({ message: 'Password baru minimal 8 karakter dan harus memiliki huruf kapital, huruf kecil, angka, serta simbol.' });
      }
      if (!currentPassword) {
        return res.status(400).json({ message: 'Masukkan password saat ini untuk mengganti password.' });
      }
      const [rows] = await pool.execute('SELECT password_hash FROM users WHERE id = ? LIMIT 1', [req.authUser.id]);
      if (!rows[0] || !(await bcrypt.compare(currentPassword, rows[0].password_hash))) {
        return res.status(400).json({ message: 'Password saat ini tidak sesuai.' });
      }
      const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
      await pool.execute(
        `UPDATE users SET full_name = ?, email = ?, phone = ?, unit = ?, password_hash = ? WHERE id = ?`,
        [fullName, email, phone, unit, passwordHash, req.authUser.id]
      );
    } else {
      await pool.execute(
        `UPDATE users SET full_name = ?, email = ?, phone = ?, unit = ? WHERE id = ?`,
        [fullName, email, phone, unit, req.authUser.id]
      );
    }

    const [updated] = await pool.execute(
      'SELECT id, full_name, email, phone, role, status, unit FROM users WHERE id = ? LIMIT 1',
      [req.authUser.id]
    );
    const account = publicUser(updated[0]);
    req.session.user = account;
    await saveSession(req);
    res.json({ message: 'Profil berhasil diperbarui.', user: account });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email tersebut sudah digunakan akun lain.' });
    }
    next(error);
  }
});


module.exports = router;
