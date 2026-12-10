// Adapter API Tahap 2.
// Pola db.assets / db.wo / save('assets') dipertahankan agar modul lama tetap kompatibel.
// Seluruh data utama sekarang dibaca dan disimpan melalui REST API ke MySQL.

const API_ROOT = '/api';
const COLLECTION_KEYS = ['assets', 'wo', 'reports', 'pm', 'parts', 'cal', 'vendors', 'audit'];
const dbVersions = {};
const saveQueues = {};

async function apiRequest(endpoint, options = {}) {
  const requestOptions = {
    method: options.method || 'GET',
    credentials: 'same-origin',
    headers: { ...(options.headers || {}) }
  };

  if (options.body !== undefined) {
    requestOptions.headers['Content-Type'] = 'application/json';
    requestOptions.body = JSON.stringify(options.body);
  }

  let response;
  try {
    response = await fetch(`${API_ROOT}${endpoint}`, requestOptions);
  } catch (error) {
    throw new Error('Tidak dapat terhubung ke server SIMRS. Pastikan server Node.js sedang berjalan.');
  }

  const contentType = response.headers.get('content-type') || '';
  const result = contentType.includes('application/json')
    ? await response.json()
    : { message: await response.text() };

  if (!response.ok) {
    const error = new Error(result.message || 'Permintaan ke server gagal.');
    error.status = response.status;
    error.payload = result;
    throw error;
  }
  return result;
}

async function dbLogin(email, password) {
  const result = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password }
  });
  return result.user;
}

async function dbCurrentUser() {
  try {
    const result = await apiRequest('/auth/me');
    return result.user || null;
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

async function dbLoadAll() {
  const result = await apiRequest('/data');
  const collections = result.collections || {};
  const versions = result.versions || {};

  COLLECTION_KEYS.forEach(key => {
    db[key] = Array.isArray(collections[key]) ? collections[key] : [];
    dbVersions[key] = Number(versions[key] || 0);
  });
}

function dbSave(key) {
  if (!COLLECTION_KEYS.includes(key)) return Promise.resolve();

  // Serialisasi per koleksi mencegah dua klik cepat mengirim versi lama secara bersamaan.
  const previous = saveQueues[key] || Promise.resolve();
  const next = previous.catch(() => undefined).then(async () => {
    const snapshot = structuredClone(db[key] || []);
    const result = await apiRequest(`/data/${encodeURIComponent(key)}`, {
      method: 'PUT',
      body: { data: snapshot, version: Number(dbVersions[key] || 0) }
    });
    dbVersions[key] = Number(result.version);
    return result;
  });

  saveQueues[key] = next.catch(error => {
    console.error(`Gagal menyimpan koleksi ${key}:`, error);
    const message = error.status === 409
      ? `${error.message} Data di layar belum ditimpa; muat ulang data sebelum melanjutkan.`
      : error.message;
    if (typeof toast === 'function') toast(message, 'error');
    return null;
  });
  return saveQueues[key];
}

function dbAudit() {
  // Aktivitas tenaga kesehatan tidak ditulis ke koleksi audit internal.
  // Aktivitas teknisi/admin disimpan sebagai koleksi audit di MySQL.
  if (user && ['admin', 'teknisi'].includes(user.role)) return dbSave('audit');
  return Promise.resolve();
}

async function dbLogout() {
  try {
    await apiRequest('/auth/logout', { method: 'POST', body: {} });
  } finally {
    Object.keys(dbVersions).forEach(key => delete dbVersions[key]);
  }
}

async function bootstrapApp() {
  try {
    user = await dbCurrentUser();
    if (user) {
      await dbLoadAll();
      render();
    } else {
      login();
    }
  } catch (error) {
    user = null;
    login();
    const message = document.getElementById('loginErr');
    if (message) {
      message.textContent = error.message || 'Server SIMRS belum dapat dihubungi.';
      message.className = 'form-message is-error';
    }
  }
}
