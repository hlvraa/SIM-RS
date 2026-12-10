const express = require('express');
const { pool } = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
const COLLECTIONS = ['assets', 'wo', 'reports', 'pm', 'parts', 'cal', 'vendors', 'audit'];
const TECH_COLLECTIONS = new Set(['wo', 'pm', 'parts', 'cal', 'vendors', 'audit']);
const READ_ONLY_FOR_NAKES = new Set(['assets']);
const MAX_RECORDS = 1000;

function normalizeJson(value) {
  if (typeof value === 'string') {
    try { return JSON.parse(value); } catch { return []; }
  }
  return value;
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT collection_key, data_json, version FROM module_collections'
    );
    const collections = {};
    const versions = {};

    for (const row of rows) {
      const value = normalizeJson(row.data_json);
      versions[row.collection_key] = Number(row.version);
      if (req.authUser.role === 'nakes') {
        if (!['assets', 'reports'].includes(row.collection_key)) continue;
        if (row.collection_key === 'reports') {
          collections.reports = (Array.isArray(value) ? value : [])
            .filter(report => report.reportedBy === req.authUser.name);
          continue;
        }
      }
      collections[row.collection_key] = value;
    }

    res.json({ collections, versions });
  } catch (error) {
    next(error);
  }
});

router.put('/:collection', requireAuth, async (req, res, next) => {
  const collection = String(req.params.collection || '');
  if (!COLLECTIONS.includes(collection)) {
    return res.status(404).json({ message: 'Koleksi data tidak dikenal.' });
  }

  if (req.authUser.role === 'nakes') {
    if (collection !== 'reports' || READ_ONLY_FOR_NAKES.has(collection)) {
      return res.status(403).json({ message: 'Role tenaga kesehatan hanya dapat mengirim laporan kerusakan.' });
    }
  } else if (TECH_COLLECTIONS.has(collection)) {
    if (!['admin', 'teknisi'].includes(req.authUser.role)) {
      return res.status(403).json({ message: 'Tidak memiliki hak akses untuk koleksi ini.' });
    }
  } else if (['assets', 'reports'].includes(collection) && !['admin', 'teknisi', 'nakes'].includes(req.authUser.role)) {
    return res.status(403).json({ message: 'Tidak memiliki hak akses.' });
  }

  const incoming = req.body.data;
  const expectedVersion = Number(req.body.version);
  if (!Array.isArray(incoming) || incoming.length > MAX_RECORDS) {
    return res.status(400).json({ message: `Data harus berupa array dengan maksimal ${MAX_RECORDS} record.` });
  }
  if (!Number.isInteger(expectedVersion) || expectedVersion < 0) {
    return res.status(400).json({ message: 'Versi data tidak valid. Muat ulang halaman.' });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      'SELECT data_json, version FROM module_collections WHERE collection_key = ? FOR UPDATE',
      [collection]
    );
    const existingRow = rows[0];
    const currentVersion = existingRow ? Number(existingRow.version) : 0;
    if (currentVersion !== expectedVersion) {
      await connection.rollback();
      return res.status(409).json({
        message: 'Data sudah berubah dari pengguna lain. Muat ulang halaman sebelum menyimpan perubahan berikutnya.',
        currentVersion
      });
    }

    let nextData = incoming;
    if (req.authUser.role === 'nakes' && collection === 'reports') {
      const invalidOwner = incoming.some(report => report.reportedBy !== req.authUser.name);
      if (invalidOwner) {
        await connection.rollback();
        return res.status(403).json({ message: 'Kamu hanya dapat mengirim laporan atas nama akun sendiri.' });
      }
      const previous = existingRow ? normalizeJson(existingRow.data_json) : [];
      const otherUsersReports = (Array.isArray(previous) ? previous : [])
        .filter(report => report.reportedBy !== req.authUser.name);
      nextData = [...incoming, ...otherUsersReports];
    }

    const serialized = JSON.stringify(nextData);
    if (existingRow) {
  await connection.execute(
    `UPDATE module_collections
     SET data_json = ?, version = version + 1, updated_by = ?
     WHERE collection_key = ?`,
    [serialized, req.authUser.id, collection]
  );
} else {
  await connection.execute(
    `INSERT INTO module_collections (collection_key, data_json, version, updated_by)
     VALUES (?, ?, 1, ?)`,
    [collection, serialized, req.authUser.id]
  );
}

    await connection.commit();
    res.json({ message: 'Data berhasil disimpan ke MySQL.', version: currentVersion + 1 });
  } catch (error) {
    if (connection) await connection.rollback();
    next(error);
  } finally {
    connection?.release();
  }
});

router.get('/meta/collections', requireAuth, (req, res) => {
  const available = req.authUser.role === 'nakes'
    ? ['assets', 'reports']
    : COLLECTIONS;
  res.json({ collections: available });
});

module.exports = router;
