// ═══════════════════════════════════════════════════════════
// FUMUGOLD — SAF-T Angola v3.2
// Exportação de ficheiro SAF-T para conformidade fiscal angolana
// ═══════════════════════════════════════════════════════════
import { getClinicId, getClinicMeta } from './multi_clinic.js';
import { logAction } from './audit_log.js';

// ── exportSAFT ────────────────────────────────────────────
export async function exportSAFT(opts = {}) {
  const {
    year  = new Date().getFullYear(),
    month = null,  // null = ano completo
  } = opts;

  const cid      = getClinicId();
  const meta     = getClinicMeta();
  const invoices = JSON.parse(localStorage.getItem('clinic_invoices') || '[]')
    .filter(i => {
      if (!i.clinic_id || i.clinic_id === cid) {
        const yr = (i.createdAt || '').slice(0, 4);
        const mo = (i.createdAt || '').slice(5, 7);
        if (yr !== String(year)) return false;
        if (month && mo !== String(month).padStart(2, '0')) return false;
        return true;
      }
      return false;
    });

  const totalTaxable = invoices.reduce((s, i) => s + (i.total || 0), 0);
  const totalPaid    = invoices.reduce((s, i) => s + (i.pago  || 0), 0);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<AuditFile xmlns="urn:OECD:StandardAuditFile-Tax:AO_1.01" xsi:schemaLocation="urn:OECD:StandardAuditFile-Tax:AO_1.01"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <Header>
    <AuditFileVersion>1.01</AuditFileVersion>
    <CompanyID>${meta?.nif || cid}</CompanyID>
    <TaxRegistrationNumber>${meta?.nif || '000000000'}</TaxRegistrationNumber>
    <TaxAccountingBasis>I</TaxAccountingBasis>
    <CompanyName>${meta?.name || 'FumuGold Clínica'}</CompanyName>
    <BusinessName>${meta?.name || 'FumuGold'}</BusinessName>
    <FiscalYear>${year}</FiscalYear>
    <StartDate>${year}-01-01</StartDate>
    <EndDate>${year}-12-31</EndDate>
    <CurrencyCode>AOA</CurrencyCode>
    <DateCreated>${new Date().toISOString().slice(0,10)}</DateCreated>
    <SoftwareCertificateNumber>0</SoftwareCertificateNumber>
    <ProductID>FumuGold|3.2.0</ProductID>
  </Header>
  <MasterFiles>
    <Customer>
      <CustomerID>DIVERSOS</CustomerID>
      <AccountID>21</AccountID>
      <CustomerTaxID>000000000</CustomerTaxID>
      <CompanyName>Clientes Diversos</CompanyName>
      <SelfBillingIndicator>0</SelfBillingIndicator>
    </Customer>
  </MasterFiles>
  <SourceDocuments>
    <SalesInvoices>
      <NumberOfEntries>${invoices.length}</NumberOfEntries>
      <TotalDebit>0</TotalDebit>
      <TotalCredit>${totalTaxable.toFixed(2)}</TotalCredit>
      ${invoices.map(inv => `<Invoice>
        <InvoiceNo>${inv.id}</InvoiceNo>
        <ATCUD>0</ATCUD>
        <DocumentStatus>
          <InvoiceStatus>${inv.status === 'Pago' ? 'N' : 'N'}</InvoiceStatus>
          <InvoiceStatusDate>${inv.createdAt || new Date().toISOString()}</InvoiceStatusDate>
          <SourceID>FumuGold</SourceID>
        </DocumentStatus>
        <Hash></Hash>
        <HashControl>0</HashControl>
        <Period>${(inv.createdAt || '').slice(5,7) || '01'}</Period>
        <InvoiceDate>${(inv.date || '').replace(/\//g,'-') || inv.createdAt?.slice(0,10) || ''}</InvoiceDate>
        <InvoiceType>FT</InvoiceType>
        <SpecialRegimes><SelfBillingIndicator>0</SelfBillingIndicator></SpecialRegimes>
        <CustomerID>DIVERSOS</CustomerID>
        <DocumentTotals>
          <TaxPayable>0</TaxPayable>
          <NetTotal>${(inv.total||0).toFixed(2)}</NetTotal>
          <GrossTotal>${(inv.total||0).toFixed(2)}</GrossTotal>
        </DocumentTotals>
      </Invoice>`).join('\n')}
    </SalesInvoices>
  </SourceDocuments>
</AuditFile>`;

  const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `SAFT_AO_${cid}_${year}${month ? '_' + String(month).padStart(2,'0') : ''}.xml`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);

  await logAction('SAFT:EXPORT', { year, month, invoices: invoices.length, total: totalTaxable });
  return { ok: true, invoices: invoices.length, total: totalTaxable };
}

// ── validateSAFT ──────────────────────────────────────────
export function validateSAFT(xmlString) {
  const errors = [];
  if (!xmlString) { errors.push('Ficheiro SAF-T vazio'); return { ok: false, errors }; }
  if (!xmlString.includes('<AuditFile')) errors.push('Tag <AuditFile> não encontrada');
  if (!xmlString.includes('<Header>'))   errors.push('Header obrigatório em falta');
  if (!xmlString.includes('<FiscalYear>')) errors.push('FiscalYear obrigatório');
  if (!xmlString.includes('<TaxRegistrationNumber>')) errors.push('NIF obrigatório');
  return { ok: errors.length === 0, errors };
}
