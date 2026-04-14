// ═══════════════════════════════════════════════════════════
// FUMUGOLD — WhatsApp Realtime v3.2
// Subscrição Supabase Realtime para mensagens WhatsApp
// ═══════════════════════════════════════════════════════════
import { getClinicId } from './multi_clinic.js';

let _channel = null;
let _started = false;

// ── startWhatsAppRealtime ─────────────────────────────────
export function startWhatsAppRealtime() {
  if (_started) return;
  _started = true;

  const client = window.__fg_supabase_client;
  if (!client?.channel) {
    // Sem Realtime disponível — usa polling local
    _startLocalPolling();
    return;
  }

  const cid = getClinicId();
  try {
    _channel = client
      .channel(`wa_messages_${cid}`)
      .on('postgres_changes', {
        event:  'INSERT',
        schema: 'public',
        table:  'fg_whatsapp_conversations',
        filter: `clinic_id=eq.${cid}`,
      }, (payload) => {
        window.dispatchEvent(new CustomEvent('fg_wa_message', {
          detail: { message: payload.new, source: 'realtime' }
        }));
        _updateLocalStorage(payload.new);
      })
      .subscribe((status) => {
        console.info(`[WA Realtime] Status: ${status}`);
      });
  } catch (e) {
    console.warn('[WA Realtime] Supabase Realtime não disponível:', e.message);
    _startLocalPolling();
  }
}

// ── stopWhatsAppRealtime ──────────────────────────────────
export function stopWhatsAppRealtime() {
  if (_channel) {
    try { _channel.unsubscribe(); } catch {}
    _channel = null;
  }
  _started = false;
}

// ── _startLocalPolling ────────────────────────────────────
let _pollInterval = null;

function _startLocalPolling() {
  if (_pollInterval) return;
  _pollInterval = setInterval(() => {
    // Emite evento periódico para UI actualizar
    window.dispatchEvent(new CustomEvent('fg_wa_poll', { detail: { ts: Date.now() } }));
  }, 30000);
  console.info('[WA Realtime] Modo polling activo (30s)');
}

// ── _updateLocalStorage ───────────────────────────────────
function _updateLocalStorage(record) {
  try {
    const messages = JSON.parse(localStorage.getItem('clinic_messages') || '[]');
    const exists   = messages.some(m => m.id === record.id);
    if (!exists) {
      messages.unshift({
        id:       record.id,
        channel:  'WhatsApp',
        phone:    record.id,
        content:  record.data?.last_msg || '',
        unread:   true,
        ts:       new Date().toISOString(),
        ...record.data,
      });
      localStorage.setItem('clinic_messages', JSON.stringify(messages.slice(0, 200)));
    }
  } catch {}
}
