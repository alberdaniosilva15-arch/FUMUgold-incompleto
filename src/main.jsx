// ═══════════════════════════════════════════════════════════
// FUMUGOLD — Entry Point v3.2 (Supabase Auth + PWA)
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
window.THREE = THREE;

// ── Storage reactivo ──────────────────────────────────────
;(function(){
  if(window._fg_storage_ok) return;
  window._fg_storage_ok = true;
  const _cbs = {};
  window.storage = {
    get:    async k => { try { const v = localStorage.getItem(k); return v ? { key: k, value: v } : null; } catch { return null; } },
    set:    async (k, v) => { try { const s = typeof v === 'string' ? v : JSON.stringify(v); localStorage.setItem(k, s); (_cbs[k] || []).forEach(fn => { try { fn(s); } catch {} }); return { key: k, value: s }; } catch { return null; } },
    delete: async k => { try { localStorage.removeItem(k); return { key: k, deleted: true }; } catch { return null; } },
    list:   async p => { try { const ks = Object.keys(localStorage).filter(k => !p || k.startsWith(p)); return { keys: ks }; } catch { return { keys: [] }; } },
    _subscribe: (key, fn) => { if (!_cbs[key]) _cbs[key] = []; _cbs[key].push(fn); return () => { _cbs[key] = (_cbs[key] || []).filter(f => f !== fn); }; },
  };
})();

// ── Multi-clínica ─────────────────────────────────────────
import { installClinicInterceptor, getClinicId, migrateLocalData, getClinicMeta, setClinicMeta } from './lib/multi_clinic.js';
installClinicInterceptor();

// ── ARIA Bridge ───────────────────────────────────────────
import { installARIABridge, updateClinicSnapshot } from './lib/aria_bridge_v2.js';
installARIABridge();

// ── Supabase Auth ─────────────────────────────────────────
import {
  getSupabaseClient, getInitialSession, subscribeAuth,
  mapSupabaseUserToAppSession, signOutSupabase,
} from './lib/supabase_auth.js';

// ── React ─────────────────────────────────────────────────
import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import ErrorBoundary from './ErrorBoundary.jsx';

// Carrega o componente 3D apenas quando necessário (reduz o bundle inicial)
const FumuGold = lazy(() => import('./FumuGold_V3_ARIA_visual.jsx'));

// ── Módulos base ──────────────────────────────────────────
import { startWhatsAppRealtime }                                           from './lib/whatsapp_realtime.js';
import { installBillingUI, exportInvoicePDF, exportAllPDF }               from './lib/billing_service.js';
import { createInvoice, addPayment, getBillingStats, exportInvoiceXML, createFromFlow } from './lib/billing_advanced.js';
import { createFlow, advanceFlow, getActiveFlows, getTodayStats }         from './lib/clinical_flow.js';
import { logAction, setCurrentUser, validateRLS, getLogs, clearOldLogs }  from './lib/audit_log.js';
import { addEvolution, getEvolutions, addVitalSigns, getEHRSummary, buildEHRContext } from './lib/ehr_service.js';
import { calculate, checkInteractions, formatResult, getDrugList }        from './lib/dosage_calculator.js';
import { processIncoming, classify, suggestReply, saveWASettings }        from './lib/whatsapp_ai.js';
import { aiRouter, clinicalReason, quickReply, saveGroqKey, saveDeepSeekKey, saveGoogleKey, saveOpenRouterKey } from './lib/ai_router.js';

// ── Módulos V3.2 ──────────────────────────────────────────
import { exportSAFT, validateSAFT }                                        from './lib/saft_angola.js';
import { startTeleconsulta, loadJitsiScript }                              from './lib/telemedicine.js';
import { importFHIRResult, parsePDFResult }                                from './lib/lab_fhir.js';
import { createAppointment, getAgenda, getFreeSlots, sendReminder }       from './lib/scheduling.js';

// ── Guard de autenticação ─────────────────────────────────
async function initAuth() {
  const client = getSupabaseClient();

  if (!client) {
    // Modo dev: verifica sessão local
    const dev = JSON.parse(localStorage.getItem('fg_session') || 'null');
    if (dev?._dev && dev?.createdAt && (Date.now() - dev.createdAt) < 28800000) {
      window.__fg_session = dev;
      setCurrentUser(dev.user || 'dev');
      return true;
    }
    window.location.replace('./login.html');
    return false;
  }

  const session = await getInitialSession();
  if (!session) {
    window.location.replace('./login.html');
    return false;
  }

  // Busca clinic_id da tabela fg_user_profiles
  let clinicId = null;
  let userName = null;
  try {
    const { data: prof } = await client
      .from('fg_user_profiles')
      .select('nome, clinic_id')
      .eq('id', session.user?.id || session.user_id || '')
      .single();
    if (prof?.clinic_id) {
      clinicId = prof.clinic_id;
      localStorage.setItem('fg_clinic_id', clinicId);
    }
    userName = prof?.nome || session.user?.email;
  } catch {
    console.warn('[Auth] Profile não encontrado, usando fallback');
    userName = session.user?.email || '';
    // Tenta extrair clinic_id dos metadados do user
    clinicId = session.user?.user_metadata?.clinic_id || null;
    if (clinicId) localStorage.setItem('fg_clinic_id', clinicId);
  }

  const app = mapSupabaseUserToAppSession(session);
  window.__fg_session = app;
  if (clinicId) localStorage.setItem('fg_clinic_id', clinicId);
  setCurrentUser(userName || app?.nome || app?.email || '?');
  return true;
}

// ── PWA: mensagens do SW ──────────────────────────────────
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', e => {
    if (e.data?.type === 'FG_SYNC_START') updateClinicSnapshot();
  });
}

// ── Bootstrap ─────────────────────────────────────────────
(async () => {
  const ok = await initAuth();
  if (!ok) return;

  // Watermark visivel para identificar o projecto/build
  try {
    const wm = document.createElement('div');
    wm.textContent = `FUMUGOLD_V3.1_FINAL · BUILD ${typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev'}`;
    wm.style.position = 'fixed';
    wm.style.left = '16px';
    wm.style.bottom = '14px';
    wm.style.zIndex = '9999';
    wm.style.fontSize = '9px';
    wm.style.letterSpacing = '0.2em';
    wm.style.textTransform = 'uppercase';
    wm.style.color = 'rgba(212,175,55,0.65)';
    wm.style.textShadow = '0 0 10px rgba(212,175,55,0.35)';
    wm.style.pointerEvents = 'none';
    wm.style.fontFamily = 'Bebas Neue, sans-serif';
    document.body.appendChild(wm);
  } catch {}

  createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <ErrorBoundary>
        <Suspense fallback={
          <div style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>
            A carregar interface 3D...
          </div>
        }>
          <FumuGold />
        </Suspense>
      </ErrorBoundary>
    </React.StrictMode>
  );

  window.addEventListener('load', () => {
    setTimeout(async () => {
      updateClinicSnapshot();
      migrateLocalData();

      try { startWhatsAppRealtime(); } catch (e) { console.warn('[FG] WA Realtime:', e.message); }
      try { installBillingUI(); } catch (e) { console.warn('[FG] Billing UI:', e.message); }
      window.addEventListener('beforeunload', () => { installBillingUI._cleanup?.(); });
      try { clearOldLogs(30); } catch {}
      validateRLS().catch(() => {});

      // Auth listener
      subscribeAuth((event, session) => {
        if (event === 'SIGNED_OUT' || (!session && event === 'TOKEN_REFRESHED')) {
          window.location.replace('./login.html');
        }
        if (event === 'TOKEN_REFRESHED' && session) {
          window.__fg_session = mapSupabaseUserToAppSession(session);
        }
      });

      // PWA Service Worker
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
      }

      // API pública window.__fg
      window.__fg = {
        version: '3.2.0',
        auth: {
          getSession:  () => window.__fg_session,
          getClient:   getSupabaseClient,
          signOut: async () => {
            await signOutSupabase();
            localStorage.removeItem('fg_session');
            localStorage.removeItem('fg_clinic_id');
            window.location.replace('./login.html');
          },
        },
        clinic: {
          getId:   getClinicId,
          getMeta: getClinicMeta,
          setMeta: setClinicMeta,
        },
        billing: {
          create:      createInvoice,
          createFromFlow,
          addPayment,
          exportPDF:   exportInvoicePDF,
          exportAll:   exportAllPDF,
          exportXML:   exportInvoiceXML,
          getStats:    getBillingStats,
          getInvoices: () => JSON.parse(localStorage.getItem('clinic_invoices') || '[]'),
        },
        flow: {
          create:    createFlow,
          advance:   advanceFlow,
          getActive: getActiveFlows,
          getStats:  getTodayStats,
        },
        ehr: {
          addEvolution,
          getEvolutions,
          addVitalSigns,
          getSummary:  getEHRSummary,
          buildContext: buildEHRContext,
        },
        dosage: {
          calculate,
          checkInteractions,
          format: formatResult,
          drugs:  getDrugList,
        },
        wa: {
          process:      processIncoming,
          classify,
          suggest:      suggestReply,
          saveSettings: saveWASettings,
        },
        ai: {
          router:          aiRouter,
          clinical:        clinicalReason,
          quick:           quickReply,
          saveGroqKey,
          saveDeepSeekKey,
          saveGoogleKey,
          saveOpenRouterKey,
          diagnose:        () => aiRouter?.diagnose?.(),
          getMetrics:      () => aiRouter?.getMetrics?.() || { calls: 0, errors: 0 },
        },
        audit: {
          log:         logAction,
          getLogs,
          setUser:     setCurrentUser,
          validateRLS,
        },
        saft: {
          export:   exportSAFT,
          validate: validateSAFT,
        },
        telemed: {
          start:    startTeleconsulta,
          loadJitsi: loadJitsiScript,
        },
        labs: {
          importFHIR: importFHIRResult,
          parsePDF:   parsePDFResult,
        },
        scheduling: {
          create:      createAppointment,
          getAgenda,
          getFreeSlots,
          sendReminder,
        },
        utils: { refresh: updateClinicSnapshot },
      };

      console.info('%cFumuGold V3.2 ✓', 'color:#D4AF37;font-family:monospace;font-size:13px;font-weight:bold;letter-spacing:2px');
      console.info('%cAuth: Supabase | PWA: activo | Clínica: ' + getClinicId(), 'color:#00FF88;font-size:10px;font-family:monospace');
    }, 2500);
  });
})();
