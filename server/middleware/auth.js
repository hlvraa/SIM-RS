const { pool } = require('../db');

async function requireAuth(req, res, next) {
  try {
    const sessionUserId = req.session?.user?.id;
    if (!sessionUserId) {
      return res.status(401).json({ message: 'Silakan login terlebih dahulu.' });
    }

    // Periksa kembali status akun di database agar akun yang dinonaktifkan
    // tidak terus memakai session lama.
    const [rows] = await pool.execute(
      `SELECT id, full_name, email, phone, role, status, unit
       FROM users WHERE id = ? LIMIT 1`,
      [sessionUserId]
    );
    const account = rows[0];

    if (!account || account.status !== 'active') {
      req.session.destroy(() => {});
      return res.status(401).json({ message: 'Sesi tidak berlaku atau akun belum aktif.' });
    }

    req.authUser = {
      id: account.id,
      name: account.full_name,
      email: account.email,
      phone: account.phone || '',
      role: account.role,
      unit: account.unit
    };
    req.session.user = req.authUser;
    next();
  } catch (error) {
    next(error);
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.authUser || !allowedRoles.includes(req.authUser.role)) {
      return res.status(403).json({ message: 'Kamu tidak memiliki hak akses untuk tindakan ini.' });
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };
