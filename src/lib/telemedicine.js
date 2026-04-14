// ═══════════════════════════════════════════════════════════
// FUMUGOLD — Telemedicine v3.2
// Teleconsultas via Jitsi Meet
// ═══════════════════════════════════════════════════════════
import { getClinicId } from './multi_clinic.js';
import { logAction }   from './audit_log.js';

let _jitsiLoaded = false;
const JITSI_CDN  = 'https://meet.jit.si/external_api.js';
const ROOM_PREFIX = 'fumugold';

// ── loadJitsiScript ───────────────────────────────────────
export function loadJitsiScript() {
  if (_jitsiLoaded || window.JitsiMeetExternalAPI) {
    _jitsiLoaded = true;
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const script  = document.createElement('script');
    script.src    = JITSI_CDN;
    script.async  = true;
    script.onload = () => { _jitsiLoaded = true; resolve(); };
    script.onerror = () => reject(new Error('Não foi possível carregar Jitsi Meet'));
    document.head.appendChild(script);
  });
}

// ── startTeleconsulta ─────────────────────────────────────
export async function startTeleconsulta({ patientName, patientId, doctorName = 'Dr.', containerId = 'fg-telemed-container' }) {
  try {
    await loadJitsiScript();
  } catch (e) {
    // Fallback: abre URL directa
    const roomName = _generateRoom(patientId);
    const url      = `https://meet.jit.si/${roomName}`;
    window.open(url, '_blank', 'noopener');
    await logAction('TELEMED:START_FALLBACK', { patientId, patientName, url });
    return { ok: true, method: 'browser', url };
  }

  if (!window.JitsiMeetExternalAPI) {
    throw new Error('Jitsi Meet API não disponível');
  }

  const roomName = _generateRoom(patientId);
  const cid      = getClinicId();

  // Cria contentor se não existir
  let container = document.getElementById(containerId);
  if (!container) {
    container           = document.createElement('div');
    container.id        = containerId;
    container.style.cssText = 'position:fixed;top:10%;left:10%;width:80%;height:80%;z-index:9999;border-radius:12px;overflow:hidden;box-shadow:0 0 60px rgba(0,0,0,0.9)';
    document.body.appendChild(container);
  }

  const api = new window.JitsiMeetExternalAPI('meet.jit.si', {
    roomName:   `${ROOM_PREFIX}-${cid}-${roomName}`,
    parentNode: container,
    width:      '100%',
    height:     '100%',
    configOverwrite: {
      startWithAudioMuted: false,
      startWithVideoMuted: false,
      enableClosePage:     false,
    },
    interfaceConfigOverwrite: {
      TOOLBAR_BUTTONS: ['microphone', 'camera', 'chat', 'hangup', 'settings', 'recording'],
      SHOW_JITSI_WATERMARK: false,
      APP_NAME: 'FumuGold Teleconsulta',
    },
    userInfo: {
      displayName: doctorName,
      email:       window.__fg_session?.email || '',
    },
  });

  api.addEventListener('videoConferenceLeft', async () => {
    await logAction('TELEMED:END', { patientId, patientName });
    container.remove();
  });

  await logAction('TELEMED:START', { patientId, patientName, room: roomName });
  return { ok: true, method: 'jitsi', roomName, api };
}

// ── _generateRoom ─────────────────────────────────────────
function _generateRoom(patientId) {
  const hash = (patientId || Date.now()).toString().replace(/[^a-zA-Z0-9]/g, '').slice(-8);
  return `${hash}-${Date.now().toString(36)}`;
}
