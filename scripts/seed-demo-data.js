
require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { pool } = require('../server/db');

async function main() {
  const seedPath = path.join(__dirname, '..', 'database', 'demo-data.json');
  const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8'));

  try {
    for (const [key, records] of Object.entries(seed)) {
      await pool.execute(
        `INSERT IGNORE INTO module_collections
         (collection_key, data_json, version)
         VALUES (?, ?, 1)`,
        [key, JSON.stringify(records)]
      );

      console.log(
        `✓ Koleksi ${key}: ${records.length} data contoh (tidak menimpa data yang sudah ada).`
      );
    }

    console.log('\nSeed data selesai. Data yang sudah ada tidak diubah.');
  } finally {
    await pool.end();
  }
}

main().catch(error => {
  console.error('Gagal mengisi data contoh:', error.message);
  process.exitCode = 1;
});
