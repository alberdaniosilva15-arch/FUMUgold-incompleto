// ═══════════════════════════════════════════════════════════
// FUMUGOLD — Billing Advanced v3.2
// Faturação avançada: createInvoice, addPayment, stats, XML, flow
// ═══════════════════════════════════════════════════════════
import { getClinicId } from './multi_clinic.js';
import { logAction }   from './audit_log.js';
import { upsertSupabase } from '../supabase_sync.js';

const STORAGE_KEY = 'clinic_invoices';

// ── _load / _save ─────────────────────────────────────────
function _load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}
function _save(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

// ── createInvoice ─────────────────────────────────────────
export async function createInvoice({ patient, patient_id = null, items = [], notes = '', discount = 0 }) {
  const cid   = getClinicId();
  const total = items.reduce((s, i) => s + (Number(i.qty || 1) * Number(i.unit || 0)), 0);
  const inv   = {
    id:         `FAT-${Date.now()}`,
    patient,
    patient_id,
    clinic_id:  cid,
    items,
    notes,
    discount:   Number(discount),
    total:      Math.max(0, total - Number(discount)),
    pago:       0,
    pendente:   Math.max(0, total - Number(discount)),
    status:     'Pendente',
    date:       new Date().toLocaleDateString('pt-PT'),
    createdAt:  new Date().toISOString(),
    saftReady:  false,
    currency:   'AOA',
  };

  const invoices = _load();
  invoices.unshift(inv);
  _save(invoices);

  try { await upsertSupabase('fg_invoices', { id: inv.id, data: inv, updated_at: inv.createdAt }); } catch {}
  await logAction('BILLING:CREATE', { id: inv.id, patient, total: inv.total });
  return inv;
}

// ── addPayment ────────────────────────────────────────────
export async function addPayment(invoiceId, amount, method = 'Dinheiro') {
  const invoices = _load();
  const idx      = invoices.findIndex(i => i.id === invoiceId);
  if (idx < 0) throw new Error(`Fatura ${invoiceId} não encontrada`);

  const inv  = invoices[idx];
  const paid = Number(inv.pago || 0) + Number(amount);
  inv.pago      = Math.min(paid, inv.total);
  inv.pendente  = Math.max(0, inv.total - inv.pago);
  inv.status    = inv.pago >= inv.total ? 'Pago' : inv.pago > 0 ? 'Parcial' : 'Pendente';
  inv.payments  = [...(inv.payments || []), { amount: Number(amount), method, ts: new Date().toISOString() }];
  inv.updatedAt = new Date().toISOString();

  invoices[idx] = inv;
  _save(invoices);

  try { await upsertSupabase('fg_invoices', { id: inv.id, data: inv, updated_at: inv.updatedAt }); } catch {}
  await logAction('BILLING:PAYMENT', { id: invoiceId, amount, method, status: inv.status });
  return inv;
}

// ── getBillingStats ───────────────────────────────────────
export function getBillingStats(period = 'month') {
  const cid      = getClinicId();
  const invoices = _load().filter(i => !i.clinic_id || i.clinic_id === cid);

  const now    = new Date();
  const cutoff = period === 'today'
    ? now.toISOString().slice(0, 10)
    : period === 'week'
      ? new Date(now - 7 * 86400000).toISOString()
      : new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const filtered = invoices.filter(i => (i.createdAt || '') >= cutoff);

  return {
    total:    filtered.length,
    revenue:  filtered.reduce((s, i) => s + (i.pago || 0), 0),
    pending:  filtered.filter(i => i.status === 'Pendente').reduce((s, i) => s + (i.pendente || 0), 0),
    paid:     filtered.filter(i => i.status === 'Pago').length,
    partial:  filtered.filter(i => i.status === 'Parcial').length,
    overdue:  filtered.filter(i => i.status === 'Pendente').length,
    byMethod: {},
  };
}

// ── exportInvoiceXML ──────────────────────────────────────
// Exportação básica XML para integração contabilística
export function exportInvoiceXML(invoiceId) {
  const inv = _load().find(i => i.id === invoiceId);
  if (!inv) throw new Error(`Fatura ${invoiceId} não encontrada`);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Invoice>
  <InvoiceID>${inv.id}</InvoiceID>
  <Patient>${inv.patient}</Patient>
  <Date>${inv.date}</Date>
  <Total currency="${inv.currency || 'AOA'}">${inv.total}</Total>
  <Paid>${inv.pago}</Paid>
  <Pending>${inv.pendente}</Pending>
  <Status>${inv.status}</Status>
  ${(inv.items || []).map(item => `<Item><Desc>${item.desc || item.descricao || ''}</Desc><Qty>${item.qty || 1}</Qty><Unit>${item.unit || 0}</Unit></Item>`).join('\n  ')}
</Invoice>`;

  const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `fatura_${invoiceId}.xml`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
  return true;
}

// ── createFromFlow ────────────────────────────────────────
// Cria fatura a partir de um fluxo clínico concluído
export async function createFromFlow(flow, servicesRendered = []) {
  const items = servicesRendered.length > 0
    ? servicesRendered
    : [{ desc: 'Consulta médica', qty: 1, unit: 5000 }];

  return createInvoice({
    patient:    flow.patientName,
    patient_id: flow.patientId,
    items,
    notes:      `Gerado a partir do fluxo ${flow.id}`,
  });
}
