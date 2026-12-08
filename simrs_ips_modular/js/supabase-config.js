// Isi dengan nilai dari Supabase Dashboard > Project Settings > API.
// "anon public key" BOLEH di-commit ke GitHub (keamanan dijaga oleh RLS di database).
// JANGAN PERNAH commit "service_role key".
const SUPABASE_URL = 'https://beckehcdjvkgzlpwccmo.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_4wKkctJ3yv0_4ihFyk74mQ_PUvJAzoC';

const SUPABASE_READY = !SUPABASE_URL.includes('XXXX') && !SUPABASE_ANON_KEY.startsWith('ISI_');
// "sb" = client Supabase yang dipakai di seluruh aplikasi
const sb = SUPABASE_READY ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
