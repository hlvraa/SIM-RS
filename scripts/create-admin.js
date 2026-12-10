require('dotenv').config();
const readline = require('node:readline/promises');
const { stdin, stdout } = require('node:process');
const bcrypt = require('bcryptjs');
const { pool } = require('../server/db');

const rl = readline.createInterface({ input: stdin, output: stdout });
const passwordIsValid = value => value.length >= 8
  && /[A-Z]/.test(value)
  && /[a-z]/.test(value)
  && /\d/.test(value)
  && /[^A-Za-z0-9]/.test(value);

async function main() {
  try {
    console.log('\n=== Buat akun Administrator SIMRS IPS ===\n');
    const fullName = (await rl.question('Nama lengkap: ')).trim();
    const email = (await rl.question('Email: ')).trim().toLowerCase();
    const employeeId = (await rl.question('NIP / ID pegawai (boleh kosong): ')).trim() || null;
    const phone = (await rl.question('Nomor telepon: ')).trim();
    const unit = (await rl.question('Unit kerja [Instalasi Pemeliharaan Sarana]: ')).trim() || 'Instalasi Pemeliharaan Sarana';
    const password = await rl.question('Password administrator: ');
    const confirmation = await rl.question('Ulangi password: ');

    if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone) {
      throw new Error('Nama, email valid, dan nomor telepon wajib diisi.');
    }
    if (!passwordIsValid(password)) {
      throw new Error('Password harus minimal 8 karakter dan memiliki huruf kapital, huruf kecil, angka, serta simbol.');
    }
    if (password !== confirmation) throw new Error('Konfirmasi password tidak sama.');

    const hash = await bcrypt.hash(password, 12);
    await pool.execute(
      `INSERT INTO users (full_name, employee_id, email, phone, unit, role, status, password_hash)
       VALUES (?, ?, ?, ?, ?, 'admin', 'active', ?)`,
      [fullName, employeeId, email, phone, unit, hash]
    );
    console.log(`\n✓ Administrator ${email} berhasil dibuat.`);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      console.error('\nEmail atau NIP/ID pegawai sudah digunakan.');
      process.exitCode = 1;
    } else {
      console.error(`\n${error.message}`);
      process.exitCode = 1;
    }
  } finally {
    rl.close();
    await pool.end();
  }
}

main();
