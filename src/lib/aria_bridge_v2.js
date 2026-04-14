// ═══════════════════════════════════════════════════════════
// FUMUGOLD — ARIA Bridge v2.2
// Intercepta TODOS os endpoints de IA com o contexto clínico
// Endpoints intercetados:
//   • NVIDIA NIM  — integrate.api.nvidia.com
//   • DeepSeek    — api.deepseek.com
//   • OpenRouter  — openrouter.ai
//   • Groq        — api.groq.com
//   • Gemini      — generativelanguage.googleapis.com
// ═══════════════════════════════════════════════════════════

const AI_ENDPOINTS = [
  'https://integrate.api.nvidia.com',
  'https://api.deepseek.com',
  'https://openrouter.ai/api/v1',
  'https://api.groq.com/openai/v1',
  'https://generativelanguage.googleapis.com',
];

let _snapshot  = null;
let _installed = false;

export function updateClinicSnapshot() {
  try {
    const ls = k => { try { return JSON.parse(localStorage.getItem(k)||'null'); } catch { return null; } };
    const patients      = ls('clinic_patients')      || [];
    const appointments  = ls('clinic_appointments')  || [];
    const invoices      = ls('clinic_invoices')      || [];
    const beds          = ls('clinic_beds')           || [];
    const notifications = ls('clinic_notifications') || [];
    const messages      = ls('clinic_messages')      || [];

    const today = new Date().toISOString().slice(0,10);
    const hora  = new Date().toLocaleTimeString('pt-PT',{timeZone:'Africa/Luanda',hour:'2-digit',minute:'2-digit'});

    const totalPac   = patients.filter(p=>p.tipo==='Paciente').length;
    const criticos   = patients.filter(p=>p.risco==='alto'||p.status==='Crítico').length;
    const consHoje   = appointments.filter(a=>(a.date||'').slice(0,10)===today).length;
    const consConf   = appointments.filter(a=>(a.date||'').slice(0,10)===today&&(a.status==='confirmed'||a.status==='Confirmada')).length;
    const camasOcup  = beds.filter(b=>b.status==='Ocupada').length;
    const camasTotal = beds.length;
    const totalFat   = invoices.reduce((s,i)=>s+(i.total||0),0);
    const totalPago  = invoices.reduce((s,i)=>s+(i.pago||0),0);
    const fatPend    = invoices.filter(i=>i.status==='Pendente').length;
    const waQueue    = messages.filter(m=>m.channel==='WhatsApp'&&m.unread).length;
    const unreadNotif= notifications.filter(n=>!n.read).length;

    const pacCriticos = patients.filter(p=>p.risco==='alto'||p.status==='Crítico').slice(0,3).map(p=>`${p.nome}(${p.diag||'?'})`);
    const proxConsultas = appointments.filter(a=>(a.date||'').slice(0,10)===today).slice(0,4)
      .map(a=>`${a.time||'--'} ${a.patient||a.nome||'?'}`);

    _snapshot = { hora, totalPac, criticos, pacCriticos, consHoje, consConf, proxConsultas,
                  camasOcup, camasTotal, totalFat, totalPago, fatPend, waQueue, unreadNotif };
  } catch(e) { console.warn('[ARIA Bridge]', e.message); }
}

function _buildContext(s) {
  if (!s) return '';
  const taxa = s.camasTotal > 0 ? Math.round(s.camasOcup/s.camasTotal*100) : 0;
  return `\n\n══════════ DADOS REAIS FUMUGOLD · ${s.hora} ══════════` +
    `\n🏥 Pacientes: ${s.totalPac} | Críticos: ${s.criticos}${s.pacCriticos.length?' — '+s.pacCriticos.join(', '):''}` +
    `\n📅 Consultas hoje: ${s.consHoje} (${s.consConf} confirmadas)${s.proxConsultas.length?' | '+s.proxConsultas.join(' · '):''}` +
    `\n🛏️ Internamento: ${s.camasOcup}/${s.camasTotal} camas (${taxa}%)` +
    `\n💰 Faturado: ${(s.totalFat/1000).toFixed(1)}K AOA | Recebido: ${(s.totalPago/1000).toFixed(1)}K AOA | ${s.fatPend} pendentes` +
    `\n📱 WhatsApp: ${s.waQueue} por responder | 🔔 ${s.unreadNotif} notificações` +
    `\n══════════════════════════════════════════════════`;
}

// Injeta contexto em payloads OpenAI-compatible (messages array)
function _injectContextOpenAI(body) {
  if (!Array.isArray(body?.messages) || !body.messages.length) return body;
  updateClinicSnapshot();
  const ctx = _buildContext(_snapshot);
  if (!ctx) return body;

  const msgs   = [...body.messages];
  const sysIdx = msgs.findIndex(m => m.role === 'system');
  if (sysIdx >= 0) {
    msgs[sysIdx] = { ...msgs[sysIdx], content: msgs[sysIdx].content + ctx };
  } else {
    msgs.unshift({ role: 'system', content: `Dados da clínica em tempo real:${ctx}` });
  }
  return { ...body, messages: msgs };
}

// Injeta contexto em payloads Gemini (contents array)
function _injectContextGemini(body) {
  if (!Array.isArray(body?.contents) || !body.contents.length) return body;
  updateClinicSnapshot();
  const ctx = _buildContext(_snapshot);
  if (!ctx) return body;

  const patched = { ...body };
  if (patched.systemInstruction?.parts?.[0]) {
    patched.systemInstruction = {
      parts: [{ text: patched.systemInstruction.parts[0].text + ctx }]
    };
  } else {
    patched.systemInstruction = { parts: [{ text: `Dados clínica em tempo real:${ctx}` }] };
  }
  return patched;
}

// Instala o proxy global de fetch — intercepta TODOS os endpoints de IA
export function installARIABridge() {
  if (_installed || typeof window === 'undefined') return;
  _installed = true;

  const _originalFetch = window.fetch.bind(window); // captura fetch nativo UMA VEZ

  window.fetch = function fgARIAProxy(input, init, ...rest) {
    const url = typeof input === 'string' ? input : (input?.url || '');

    // Verifica se é um endpoint de IA
    const isAI = AI_ENDPOINTS.some(ep => url.startsWith(ep));
    if (isAI && init?.body) {
      try {
        const body    = JSON.parse(init.body);
        // Gemini usa formato diferente
        const isGemini = url.includes('generativelanguage.googleapis.com');
        const patched = isGemini ? _injectContextGemini(body) : _injectContextOpenAI(body);
        if (patched !== body) init = { ...init, body: JSON.stringify(patched) };
      } catch { /* corpo inválido — passa sem alterar */ }
    }

    return _originalFetch(input, init, ...rest);
  };

  // Actualiza snapshot a cada minuto
  let _snapshotInterval = setInterval(updateClinicSnapshot, 60000);
  window.addEventListener('beforeunload', () => clearInterval(_snapshotInterval));

  updateClinicSnapshot();
  console.info('%c[FumuGold] ARIA Bridge v2.2 ✓', 'color:#D4AF37;font-weight:bold',
    '— NVIDIA | DeepSeek | OpenRouter | Groq | Gemini intercept activo');
}
