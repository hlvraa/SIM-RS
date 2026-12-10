require('dotenv').config();

const path = require('node:path');
const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { pool, testDatabaseConnection } = require('./server/db');
const authRoutes = require('./server/routes/auth');
const dataRoutes = require('./server/routes/data');

const app = express();
const port = Number(process.env.APP_PORT || 3000);
const frontendPath = path.join(__dirname, 'simrs_ips_modular');
const sessionSecret = process.env.SESSION_SECRET || '';

if (sessionSecret.length < 32 || sessionSecret.startsWith('GANTI_')) {
  console.error('SESSION_SECRET belum aman. Isi .env dengan secret acak minimal 32 karakter.');
  process.exit(1);
}

if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

app.disable('x-powered-by');
app.use(helmet({
  // Frontend Tahap 1 masih memakai beberapa inline style untuk data chart.
  // CSP khusus akan disusun terpisah ketika seluruh inline style dibersihkan.
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'same-origin' }
}));
app.use(express.json({ limit: '4mb' }));

const sessionOptions = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'simrs_ips',
  waitForConnections: true,
  connectionLimit: 5,
  createDatabaseTable: true,
  schema: { tableName: 'sessions' }
};
const sessionStore = new MySQLStore(sessionOptions);

app.use(session({
  name: 'simrs.sid',
  secret: sessionSecret,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    secure: process.env.SESSION_COOKIE_SECURE === 'true',
    sameSite: 'lax',
    maxAge: Math.max(1, Number(process.env.SESSION_MAX_AGE_HOURS || 8)) * 60 * 60 * 1000
  }
}));

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Terlalu banyak percobaan login. Coba kembali beberapa menit lagi.' }
});
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Terlalu banyak pendaftaran dari jaringan ini. Coba kembali nanti.' }
});

app.get('/api/health', async (req, res, next) => {
  try {
    await testDatabaseConnection();
    res.json({ status: 'ok', database: 'connected', application: 'SIMRS IPS' });
  } catch (error) {
    next(error);
  }
});

app.use('/api/auth/register', registerLimiter);
app.use('/api/auth/login', loginLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/data', dataRoutes);

app.get('/', (req, res) => res.sendFile(path.join(frontendPath, 'index.html')));
app.use(express.static(frontendPath, { extensions: ['html'] }));

app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Endpoint API tidak ditemukan.' });
});

app.use((error, req, res, next) => {
  console.error(`[${new Date().toISOString()}]`, error);
  if (res.headersSent) return next(error);
  const status = Number(error.statusCode || error.status || 500);
  res.status(status).json({
    message: status >= 500 ? 'Terjadi kesalahan pada server. Periksa terminal VS Code.' : error.message
  });
});

async function start() {
  try {
    await testDatabaseConnection();
    await sessionStore.onReady();
    app.listen(port, () => {
      console.log(`SIMRS IPS berjalan di http://localhost:${port}`);
      console.log('Database MySQL terhubung dan session store siap.');
    });
  } catch (error) {
    console.error('Server tidak dapat dijalankan. Periksa MySQL dan konfigurasi .env.');
    console.error(error.message);
    process.exit(1);
  }
}

start();
