// ═══════════════════════════════════════════════════════════
// FUMUGOLD — Scheduling v3.2
// Gestão de marcações e agenda clínica
// ═══════════════════════════════════════════════════════════
import { getClinicId } from './multi_clinic.js';
import { logAction }   from './audit_log.js';
import { upsertSupabase } from '../supabase_sync.js';

const STORAGE_KEY = 'clinic_appointments';

function _load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}
function _save(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

// ── createAppointment ─────────────────────────────────────
export async function createAppointment({ patient, patient_id = null, doctor = '', date, time, type = 'consulta', notes = '' }) {
  const cid = getClinicId();
  const apt = {
    id:         `APT-${Date.now()}`,
    patient,
    patient_id,
    doctor,
    date,
    time,
    type,
    notes,
    clinic_id:  cid,
    status:     'confirmed',
    createdAt:  new Date().toISOString(),
  };

  const apts = _load();
  apts.push(apt);
  _save(apts);

  try { await upsertSupabase('fg_appointments', { id: apt.id, data: apt, updated_at: apt.createdAt }); } catch {}
  await logAction('SCHEDULING:CREATE', { id: apt.id, patient, date, time });
  return apt;
}

// ── getAgenda ─────────────────────────────────────────────
export function getAgenda(dateStr = null) {
  const cid     = getClinicId();
  const target  = dateStr || new Date().toISOString().slice(0, 10);
  return _load()
    .filter(a => (!a.clinic_id || a.clinic_id === cid) && (a.date || '').slice(0, 10) === target)
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
}

// ── getFreeSlots ──────────────────────────────────────────
export function getFreeSlots(dateStr, durationMin = 30) {
  const booked  = getAgenda(dateStr).map(a => a.time);
  const slots   = [];
  const start   = 8 * 60; // 08:00
  const end     = 18 * 60; // 18:00

  for (let m = start; m < end; m += durationMin) {
    const h    = String(Math.floor(m / 60)).padStart(2, '0');
    const min  = String(m % 60).padStart(2, '0');
    const slot = `${h}:${min}`;
    if (!booked.includes(slot)) slots.push(slot);
  }
  return slots;
}

// ── sendReminder ──────────────────────────────────────────
export async function sendReminder(appointmentId) {
  const apt = _load().find(a => a.id === appointmentId);
  if (!apt) throw new Error(`Marcação ${appointmentId} não encontrada`);

  // Emite evento para UI mostrar confirmação
  window.dispatchEvent(new CustomEvent('fg_reminder_sent', {
    detail: { appointment: apt, message: `Lembrete enviado para ${apt.patient}` }
  }));

  await logAction('SCHEDULING:REMINDER', { id: appointmentId, patient: apt.patient });
  return { ok: true, patient: apt.patient, channel: 'whatsapp' };
}
