// ── SDK Supabase (instalado como dependência npm) ─────────
import { createClient as _createClientSDK } from '@supabase/supabase-js';

const _SUPA_URL = import.meta.env.VITE_SUPABASE_URL || '';
const _SUPA_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const _STORAGE_KEY = 'fg_sb_auth';

let _client    = null;
let _authSubs  = [];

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

function _extractStoredSession(raw) {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.access_token) return parsed;
    if (parsed?.currentSession?.access_token) return parsed.currentSession;
    if (parsed?.session?.access_token) return parsed.session;
    if (parsed?.data?.session?.access_token) return parsed.data.session;
  } catch {}
  return null;
}

function _isSessionAlive(session) {
  if (!session?.access_token) return false;
  if (!session.expires_at) return true;
  const skewMs = 5 * 60 * 1000;
  if (Date.now() < (session.expires_at * 1000) + skewMs) return true;
  // Se existir refresh_token, tenta seguir para refresh mesmo com clock skew
  return !!session.refresh_token;
}

// Regista o createClient globalmente para uso por outros módulos (login.html via CDN)
if (typeof window !== 'undefined') {
  window.__supabase_createClient = _createClientSDK;
}


// ── getSupabaseClient ─────────────────────────────────────
export function getSupabaseClient() {
  if (_client) return _client;
  const url = _getSupaUrl();
  const key = _getSupaKey();
  if (!url || !key) return null;

  // Usa @supabase/supabase-js já carregado, ou cria via REST directo
  try {
    if (window.__supabase_createClient) {
      _client = window.__supabase_createClient(url, key, {
        auth: {
          persistSession:   true,
          autoRefreshToken: true,
          storageKey:       _STORAGE_KEY,
          storage:          localStorage,
        },
      });
      window.__fg_supabase_client = _client;
      return _client;
    }
  } catch {}

  // Fallback: cliente minimalista baseado em REST
  _client = _buildMinimalClient();
  window.__fg_supabase_client = _client;
  return _client;
}

// ── getInitialSession ─────────────────────────────────────
export async function getInitialSession() {
  // 1. Tenta sessão do Supabase JS SDK
  const client = getSupabaseClient();
  if (client?.auth?.getSession) {
    try {
      const { data, error } = await client.auth.getSession();
      if (!error && data?.session) return data.session;
    } catch {}
  }

  // 2. Tenta sessão guardada manualmente
  try {
    const session = _extractStoredSession(localStorage.getItem(_STORAGE_KEY));
    if (_isSessionAlive(session)) return session;
  } catch {}

  // 3. Tenta renovar token via REST
  try {
    const session = _extractStoredSession(localStorage.getItem(_STORAGE_KEY));
    if (session?.refresh_token) {
      const refreshed = await _refreshTokenREST(session.refresh_token);
      if (refreshed) return refreshed;
    }
  } catch {}

  return null;
}

// ── subscribeAuth ──────────────────────────────────────────
export function subscribeAuth(callback) {
  const client = getSupabaseClient();
  if (client?.auth?.onAuthStateChange) {
    const { data: { subscription } } = client.auth.onAuthStateChange(callback);
    return () => subscription?.unsubscribe();
  }
  // Fallback: polling simples
  _authSubs.push(callback);
  return () => { _authSubs = _authSubs.filter(s => s !== callback); };
}

// ── signOutSupabase ───────────────────────────────────────
export async function signOutSupabase() {
  const client = getSupabaseClient();
  if (client?.auth?.signOut) {
    try { await client.auth.signOut(); } catch {}
  }
  localStorage.removeItem(_STORAGE_KEY);
  localStorage.removeItem('fg_session');
  localStorage.removeItem('fg_clinic_id');
}

// ── signInWithEmailPassword ───────────────────────────────
// Alias para compatibilidade com FumuGold_V3_ARIA_visual.jsx
export async function signInWithEmailPassword(email, password) {
  const client = getSupabaseClient();
  if (!client) return { data: null, error: { message: 'Supabase não configurado' } };

  try {
    const result = await client.auth.signInWithPassword({ email, password });
    if (!result.error && result.data?.session) {
      localStorage.setItem(_STORAGE_KEY, JSON.stringify(result.data.session));
    }
    return result;
  } catch (e) {
    return { data: null, error: { message: e.message } };
  }
}


// ── mapSupabaseUserToAppSession ───────────────────────────
export function mapSupabaseUserToAppSession(session) {
  if (!session) return null;
  const user = session.user || session;
  const meta = user.user_metadata || {};

  return {
    id:        user.id || null,
    email:     user.email || null,
    nome:      meta.nome || meta.name || meta.full_name || user.email?.split('@')[0] || 'Utilizador',
    role:      meta.role || user.role || 'staff',
    clinic_id: meta.clinic_id || localStorage.getItem('fg_clinic_id') || null,
    token:     session.access_token || null,
    expiresAt: session.expires_at   || null,
    _supabase: true,
  };
}

// ── _refreshTokenREST ─────────────────────────────────────
async function _refreshTokenREST(refresh_token) {
  const url = _getSupaUrl();
  const key = _getSupaKey();
  if (!url || !key || !refresh_token) return null;
  try {
    const res = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': key },
      body: JSON.stringify({ refresh_token }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.access_token) {
      localStorage.setItem(_STORAGE_KEY, JSON.stringify(data));
      return data;
    }
  } catch {}
  return null;
}

// ── _buildMinimalClient ───────────────────────────────────
// Cliente REST mínimo para ambientes sem o SDK completo
function _buildMinimalClient() {
  const url = _getSupaUrl();
  const key = _getSupaKey();
  const headers = () => ({
    'Content-Type': 'application/json',
    'apikey':        key,
    'Authorization': `Bearer ${key}`,
  });

  return {
    auth: {
      async getSession() {
        const raw = localStorage.getItem(_STORAGE_KEY);
        if (!raw) return { data: { session: null }, error: null };
        try {
          const session = _extractStoredSession(raw);
          if (_isSessionAlive(session)) {
            return { data: { session }, error: null };
          }
        } catch {}
        return { data: { session: null }, error: null };
      },
      async signInWithPassword({ email, password }) {
        try {
          const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'apikey': key },
            body: JSON.stringify({ email, password }),
            signal: AbortSignal.timeout(10000),
          });
          const data = await res.json();
          if (!res.ok) return { data: null, error: { message: data.error_description || data.msg || 'Erro de autenticação' } };
          localStorage.setItem(_STORAGE_KEY, JSON.stringify(data));
          return { data: { session: data, user: data.user }, error: null };
        } catch (e) {
          return { data: null, error: { message: e.message } };
        }
      },
      async signOut() {
        const raw = localStorage.getItem(_STORAGE_KEY);
        if (raw) {
          try {
            const s = _extractStoredSession(raw);
            if (s?.access_token) {
              await fetch(`${url}/auth/v1/logout`, {
                method: 'POST',
                headers: { ...headers(), 'Authorization': `Bearer ${s.access_token}` },
                signal: AbortSignal.timeout(5000),
              });
            }
          } catch {}
        }
        localStorage.removeItem(_STORAGE_KEY);
      },
      onAuthStateChange(callback) {
        // Polling básico
        const interval = setInterval(async () => {
          const { data: { session } } = await this.getSession();
          const event = session ? 'SIGNED_IN' : 'SIGNED_OUT';
          callback(event, session);
        }, 60000);
        return { data: { subscription: { unsubscribe: () => clearInterval(interval) } } };
      },
    },
    from(table) {
      return {
        select(cols = '*') {
          return { eq(_col, _val) { return { single: async () => ({ data: null, error: null }) }; } };
        },
      };
    },
  };
}

// ── Inicialização: carrega SDK do Supabase se necessário ──
(async () => {
  if (typeof window === 'undefined') return;
  if (!_getSupaUrl() || !_getSupaKey()) return;

  // Tenta carregar @supabase/supabase-js
  if (!window.__supabase_createClient) {
    try {
      const mod = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
      window.__supabase_createClient = mod.createClient;
      // Re-inicializa cliente com SDK real
      _client = null;
      getSupabaseClient();
    } catch {}
  }
})();
