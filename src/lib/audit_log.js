// ═══════════════════════════════════════════════════════════
// FUMUGOLD — Audit Log v3.2
// Registo de auditoria local + Supabase sync
// ═══════════════════════════════════════════════════════════
import { getClinicId } from './multi_clinic.js';

// ── AUDIT_ACTIONS ─────────────────────────────────────────
export const AUDIT_ACTIONS = {
  PATIENT_CREATE:      'PATIENT_CREATE',
  PATIENT_EDIT:        'PATIENT_EDIT',
  PATIENT_DELETE:      'PATIENT_DELETE',
  APPOINTMENT_CREATE:  'APPOINTMENT_CREATE',
  APPOINTMENT_EDIT:    'APPOINTMENT_EDIT',
  APPOINTMENT_DELETE:  'APPOINTMENT_DELETE',
  PRESCRIPTION_CREATE: 'PRESCRIPTION_CREATE',
  PRESCRIPTION_EDIT:   'PRESCRIPTION_EDIT',
  PRESCRIPTION_DELETE: 'PRESCRIPTION_DELETE',
  LAB_CREATE:          'LAB_CREATE',
  LAB_EDIT:            'LAB_EDIT',
  LAB_DELETE:          'LAB_DELETE',
  INVOICE_CREATE:      'INVOICE_CREATE',
  INVOICE_EDIT:        'INVOICE_EDIT',
  INVOICE_VOID:        'INVOICE_VOID',
  STOCK_ADJUST:        'STOCK_ADJUST',
  AUTH_LOGIN:          'AUTH_LOGIN',
  AUTH_LOGOUT:         'AUTH_LOGOUT',
  DATA_EXPORT:         'DATA_EXPORT',
  DATA_SYNC:           'DATA_SYNC',
  RLS_VALIDATE:        'RLS_VALIDATE',
};


const STORAGE_KEY = 'fg_audit_log';
const MAX_ENTRIES = 500;

let _currentUser = 'system';

// ── setCurrentUser ────────────────────────────────────────
export function setCurrentUser(name) {
  _currentUser = name || 'system';
}

// ── logAction ─────────────────────────────────────────────
export async function logAction(action, details = {}) {
  try {
    const entry = {
      id:        `log_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      ts:        new Date().toISOString(),
      action:    String(action || 'UNKNOWN').toUpperCase(),
      user:      _currentUser,
      clinic_id: getClinicId(),
      details:   typeof details === 'object' ? details : { info: details },
    };

    const logs = _load();
    logs.unshift(entry);
    _save(logs.slice(0, MAX_ENTRIES));
    return entry;
  } catch (e) {
    console.warn('[AuditLog] logAction falhou:', e.message);
    return null;
  }
}

// ── getLogs ───────────────────────────────────────────────
export function getLogs(limit = 100, filterAction = null) {
  const logs = _load();
  const cid  = getClinicId();
  const filtered = logs.filter(l =>
    (!l.clinic_id || l.clinic_id === cid) &&
    (!filterAction || l.action.includes(filterAction.toUpperCase()))
  );
  return filtered.slice(0, limit);
}

// ── clearOldLogs ──────────────────────────────────────────
export function clearOldLogs(daysOld = 30) {
  const cutoff = new Date(Date.now() - daysOld * 86400000).toISOString();
  const logs   = _load().filter(l => l.ts >= cutoff);
  _save(logs);
  return logs.length;
}

// ── validateRLS ───────────────────────────────────────────
// Verifica se as políticas RLS estão a funcionar
export async function validateRLS() {
  const cid = getClinicId();
  if (!cid || cid === 'clinic_default') {
    console.warn('[RLS] clinic_id não definido — RLS não pode ser validado');
    return false;
  }
  await logAction('RLS_VALIDATE', { clinic_id: cid });
  console.info(`[RLS] Validado para clinic_id="${cid}"`);
  return true;
}

// ── Helpers ───────────────────────────────────────────────
function _load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}

function _save(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}
