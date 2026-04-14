// ═══════════════════════════════════════════════════════════
// FUMUGOLD — Billing Service v3.2
// Faturação: UI, PDF export, polling de UI
// ═══════════════════════════════════════════════════════════
import { getClinicId } from './multi_clinic.js';
import { logAction }   from './audit_log.js';

// ── installBillingUI ──────────────────────────────────────
let _billingPollInterval = null;

export function installBillingUI() {
  if (typeof window === 'undefined') return;

  // Injector de badge de faturas pendentes no header
  const inject = () => {
    try {
      const invoices = JSON.parse(localStorage.getItem('clinic_invoices') || '[]');
      const pending  = invoices.filter(i => i.status === 'Pendente' || i.status === 'Parcial').length;
      if (pending > 0) {
        window.dispatchEvent(new CustomEvent('fg_billing_badge', { detail: { count: pending } }));
      }
    } catch {}
  };

  inject(); // corre imediatamente
  _billingPollInterval = setInterval(inject, 2000);
  // Guarda cleanup
  installBillingUI._cleanup = () => {
    if (_billingPollInterval) clearInterval(_billingPollInterval);
    _billingPollInterval = null;
  };
}

// ── exportInvoicePDF ──────────────────────────────────────
export async function exportInvoicePDF(invoiceId) {
  const invoices = JSON.parse(localStorage.getItem('clinic_invoices') || '[]');
  const inv = invoices.find(i => i.id === invoiceId);
  if (!inv) throw new Error(`Fatura ${invoiceId} não encontrada`);

  await logAction('BILLING:EXPORT_PDF', { invoiceId, patient: inv.patient });

  const content = _buildInvoiceHTML(inv);
  const blob    = new Blob([content], { type: 'text/html;charset=utf-8' });
  const url     = URL.createObjectURL(blob);
  const a       = document.createElement('a');
  a.href        = url;
  a.download    = `fatura_${invoiceId}.html`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
  return true;
}

// ── exportAllPDF ──────────────────────────────────────────
export async function exportAllPDF(filters = {}) {
  const cid      = getClinicId();
  const invoices = JSON.parse(localStorage.getItem('clinic_invoices') || '[]')
    .filter(i => !i.clinic_id || i.clinic_id === cid);

  await logAction('BILLING:EXPORT_ALL', { count: invoices.length });

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Faturas FumuGold</title>
    <style>body{font-family:Arial;margin:20px} table{width:100%;border-collapse:collapse} th,td{border:1px solid #ddd;padding:8px} .total{font-weight:bold}</style>
    </head><body><h1>Relatório de Faturação</h1>
    <p>Clínica: ${cid} | Exportado: ${new Date().toLocaleString('pt-PT')}</p>
    <table><tr><th>Nº</th><th>Paciente</th><th>Data</th><th>Total</th><th>Pago</th><th>Estado</th></tr>
    ${invoices.map(i => `<tr><td>${i.id}</td><td>${i.patient}</td><td>${i.date||''}</td><td>${i.total||0} AOA</td><td>${i.pago||0} AOA</td><td>${i.status}</td></tr>`).join('')}
    </table></body></html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `faturas_fumugold_${new Date().toISOString().slice(0,10)}.html`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
  return invoices.length;
}

// ── _buildInvoiceHTML ─────────────────────────────────────
function _buildInvoiceHTML(inv) {
  return `<!DOCTYPE html>
<html lang="pt"><head><meta charset="UTF-8"><title>Fatura ${inv.id}</title>
<style>
  body{font-family:'Arial',sans-serif;margin:40px;color:#333}
  .header{display:flex;justify-content:space-between;margin-bottom:30px}
  .clinic{font-size:24px;font-weight:bold;color:#D4AF37}
  .invoice-nr{font-size:18px;color:#666}
  table{width:100%;border-collapse:collapse;margin:20px 0}
  th{background:#D4AF37;color:#000;padding:10px;text-align:left}
  td{padding:8px;border-bottom:1px solid #eee}
  .total-row{font-weight:bold;background:#f9f9f9}
  .footer{margin-top:40px;font-size:12px;color:#999;border-top:1px solid #eee;padding-top:20px}
</style></head><body>
<div class="header">
  <div><div class="clinic">FUMUGOLD</div><div>Sistema Clínico Angola</div></div>
  <div class="invoice-nr"><strong>FATURA Nº ${inv.id}</strong><br>Data: ${inv.date||new Date().toLocaleDateString('pt-PT')}</div>
</div>
<div><strong>Paciente:</strong> ${inv.patient||'—'}</div>
<table>
  <tr><th>Descrição</th><th>Qtd</th><th>Preço Unit</th><th>Total</th></tr>
  ${(inv.items||[{desc:inv.description||'Serviço médico',qty:1,unit:inv.total||0}]).map(item=>`<tr><td>${item.desc||item.descricao||'—'}</td><td>${item.qty||1}</td><td>${item.unit||item.preco||0} AOA</td><td>${(item.qty||1)*(item.unit||item.preco||0)} AOA</td></tr>`).join('')}
  <tr class="total-row"><td colspan="3"><strong>TOTAL</strong></td><td><strong>${inv.total||0} AOA</strong></td></tr>
  <tr><td colspan="3">Pago</td><td>${inv.pago||0} AOA</td></tr>
  <tr><td colspan="3">Pendente</td><td>${(inv.total||0)-(inv.pago||0)} AOA</td></tr>
</table>
<div><strong>Estado:</strong> ${inv.status||'Pendente'}</div>
<div class="footer">FumuGold — Sistema de Gestão Clínica Angola · Documento gerado automaticamente</div>
</body></html>`;
}
