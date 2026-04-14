// ═══════════════════════════════════════════════════════════
// FUMUGOLD — Supabase Sync v3.2  [IMPLEMENTAÇÃO REAL]
// fetchFromSupabase, patchSupabase, upsertSupabase
// Todos os módulos lib/* dependem deste ficheiro.
// ═══════════════════════════════════════════════════════════

const _SUPA_URL = import.meta.env.VITE_SUPABASE_URL || '';
const _SUPA_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

function _getMeta(name) {
  try {
    return document?.querySelector(`meta[name="${name}"]`)?.getAttribute('content') || '';
  } catch {}
  return '';
}

function _getSupaUrl() {
  return _SUPA_URL || localStorage.getItem('fg_supabase_url') || _getMeta('fg-supabase-url') || '';
}

function _getSupaKey() {
  return _SUPA_KEY || localStorage.getItem('fg_supabase_key') || _getMeta('fg-supabase-key') || '';
}

// ── Cliente singleton ─────────────────────────────────────
let _client = null;

function _getClient() {
  if (_client) return _client;
  if (!_getSupaUrl() || !_getSupaKey()) return null;
  try {
    // Usa o cliente já inicializado em supabase_auth.js se disponível
    if (window.__fg_supabase_client) {
      _client = window.__fg_supabase_client;
      return _client;
    }
  } catch {}
  return null;
}

// ── Helpers de URL ────────────────────────────────────────
function _buildUrl(table, params = '') {
  const url = _getSupaUrl();
  return `${url}/rest/v1/${table}${params ? '?' + params : ''}`;
}

function _getBearer() {
  // Usa o JWT do utilizador autenticado se existir e não estiver expirado.
  // Fallback para a anon key (Supabase aceita-a para endpoints públicos).
  try {
    const raw = localStorage.getItem('fg_sb_auth');
    if (!raw) return _SUPA_KEY;
    const parsed = JSON.parse(raw);
    const session =
      (parsed?.access_token && parsed) ||
      parsed?.currentSession ||
      parsed?.session ||
      parsed?.data?.session ||
      null;
    if (session?.access_token && (!session.expires_at || Date.now() < session.expires_at * 1000 || session.refresh_token)) {
      return session.access_token;
    }
  } catch {}
  return _SUPA_KEY;
}

function _headers(extra = {}) {
  const key = _getSupaKey();
  return {
    'Content-Type': 'application/json',
    'apikey': key,
    'Authorization': `Bearer ${_getBearer()}`,
    'Prefer': 'return=representation',
    ...extra,
  };
}

// ── fetchFromSupabase ─────────────────────────────────────
// Lê registos de uma tabela com filtros, ordenação e limite
export async function fetchFromSupabase(table, opts = {}) {
  if (!_getSupaUrl() || !_getSupaKey()) return [];

  const {
    select    = '*',
    filters   = [],
    orderBy   = null,
    limit     = 100,
    offset    = 0,
  } = opts;

  const parts = [`select=${encodeURIComponent(select)}`];

  filters.forEach(({ col, op, val }) => {
    const opMap = { eq: 'eq', neq: 'neq', gt: 'gt', gte: 'gte', lt: 'lt', lte: 'lte', like: 'like', ilike: 'ilike', in: 'in' };
    const supaOp = opMap[op] || op;
    parts.push(`${encodeURIComponent(col)}=${supaOp}.${encodeURIComponent(val)}`);
  });

  if (orderBy) {
    parts.push(`order=${encodeURIComponent(orderBy.col)}${orderBy.asc === false ? '.desc' : '.asc'}`);
  }

  parts.push(`limit=${limit}`);
  if (offset) parts.push(`offset=${offset}`);

  try {
    const res = await fetch(_buildUrl(table, parts.join('&')), {
      method: 'GET',
      headers: _headers(),
      signal: AbortSignal.timeout(12000),
    });

    if (!res.ok) {
      console.warn(`[SupaSync] fetchFromSupabase(${table}) HTTP ${res.status}`);
      return [];
    }

    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (e) {
    console.warn(`[SupaSync] fetchFromSupabase(${table}):`, e.message);
    return [];
  }
}

// ── patchSupabase ─────────────────────────────────────────
// Actualiza registo(s) por filtro (PATCH)
export async function patchSupabase(table, filter, payload) {
  if (!_getSupaUrl() || !_getSupaKey()) return false;
  const { col, op = 'eq', val } = filter;
  const param = `${encodeURIComponent(col)}=${op}.${encodeURIComponent(val)}`;

  try {
    const res = await fetch(_buildUrl(table, param), {
      method: 'PATCH',
      headers: _headers(),
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
    return res.ok || [200, 201, 204].includes(res.status);
  } catch (e) {
    console.warn(`[SupaSync] patchSupabase(${table}):`, e.message);
    return false;
  }
}

// ── upsertSupabase ────────────────────────────────────────
// Insere ou actualiza registo (UPSERT via POST com onConflict)
export async function upsertSupabase(table, payload) {
  if (!_getSupaUrl() || !_getSupaKey()) return false;

  try {
    const res = await fetch(_buildUrl(table), {
      method: 'POST',
      headers: _headers({ 'Prefer': 'resolution=merge-duplicates,return=representation' }),
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
    return res.ok || [200, 201, 204].includes(res.status);
  } catch (e) {
    console.warn(`[SupaSync] upsertSupabase(${table}):`, e.message);
    return false;
  }
}

// ── probeSupabase ─────────────────────────────────────────
// Testa conectividade ao Supabase
export async function probeSupabase(config = {}) {
  const url = config.url || _getSupaUrl();
  const key = config.key || _getSupaKey();
  if (!url || !key) return { ok: false, message: 'Supabase não configurado' };

  try {
    const res = await fetch(`${url}/rest/v1/`, {
      headers: { 'apikey': key, 'Authorization': `Bearer ${key}` },
      signal: AbortSignal.timeout(6000),
    });
    return { ok: res.ok || res.status < 500, message: res.ok ? 'Conectado' : `HTTP ${res.status}` };
  } catch (e) {
    return { ok: false, message: e.message };
  }
}

// ── syncClinicToSupabase ──────────────────────────────────
// Sync em batch de dados locais
export async function syncClinicToSupabase(config, payload = {}) {
  const url = config?.url || _getSupaUrl();
  const key = config?.key || _getSupaKey();
  if (!url || !key) return { ok: false, message: 'Sem config', sent: 0, failed: 0 };

  let sent = 0, failed = 0;
  const tables = Object.entries(payload);

  for (const [table, records] of tables) {
    if (!Array.isArray(records) || !records.length) continue;
    try {
      const res = await fetch(`${url}/rest/v1/${table}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': key,
          'Authorization': `Bearer ${key}`,
          'Prefer': 'resolution=merge-duplicates',
        },
        body: JSON.stringify(records),
        signal: AbortSignal.timeout(20000),
      });
      if (res.ok || [200, 201, 204].includes(res.status)) sent += records.length;
      else failed += records.length;
    } catch { failed += records.length; }
  }

  return { ok: failed === 0, sent, failed, message: `${sent} enviados, ${failed} falhas` };
}
