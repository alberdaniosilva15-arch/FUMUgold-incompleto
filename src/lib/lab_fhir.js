// ═══════════════════════════════════════════════════════════
// FUMUGOLD — Lab FHIR v3.2
// Importação de resultados laboratoriais em FHIR R4
// ═══════════════════════════════════════════════════════════
import { getClinicId } from './multi_clinic.js';
import { logAction }   from './audit_log.js';

const STORAGE_KEY = 'clinic_labResults';

function _load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}
function _save(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

// ── importFHIRResult ──────────────────────────────────────
// Importa um Bundle FHIR R4 de resultados laboratoriais
export async function importFHIRResult(fhirBundle) {
  if (!fhirBundle || fhirBundle.resourceType !== 'Bundle') {
    throw new Error('Formato FHIR inválido — esperado Bundle R4');
  }

  const cid     = getClinicId();
  const results = [];

  for (const entry of (fhirBundle.entry || [])) {
    const resource = entry.resource;
    if (!resource) continue;

    // DiagnosticReport
    if (resource.resourceType === 'DiagnosticReport') {
      results.push({
        id:          resource.id || `fhir_${Date.now()}`,
        type:        'DiagnosticReport',
        exam:        resource.code?.text || resource.code?.coding?.[0]?.display || 'Exame desconhecido',
        patient:     resource.subject?.display || resource.subject?.reference || '',
        status:      resource.status || 'final',
        date:        resource.effectiveDateTime?.slice(0, 10) || new Date().toLocaleDateString('pt-PT'),
        conclusion:  resource.conclusion || '',
        results_raw: resource.result  || [],
        clinic_id:   cid,
        source:      'FHIR_R4',
        importedAt:  new Date().toISOString(),
      });
    }

    // Observation
    if (resource.resourceType === 'Observation') {
      results.push({
        id:          resource.id || `fhir_obs_${Date.now()}`,
        type:        'Observation',
        exam:        resource.code?.text || resource.code?.coding?.[0]?.display || 'Observação',
        patient:     resource.subject?.display || '',
        value:       resource.valueQuantity
          ? `${resource.valueQuantity.value} ${resource.valueQuantity.unit}`
          : resource.valueString || '—',
        status:      resource.status || 'final',
        date:        resource.effectiveDateTime?.slice(0, 10) || new Date().toLocaleDateString('pt-PT'),
        reference:   resource.referenceRange?.[0]
          ? `${resource.referenceRange[0].low?.value||''}–${resource.referenceRange[0].high?.value||''} ${resource.referenceRange[0].low?.unit||''}`
          : null,
        interpretation: resource.interpretation?.[0]?.text || resource.interpretation?.[0]?.coding?.[0]?.code || null,
        clinic_id:   cid,
        source:      'FHIR_R4',
        importedAt:  new Date().toISOString(),
      });
    }
  }

  if (results.length === 0) {
    throw new Error('Nenhum resultado laboratorial encontrado no Bundle FHIR');
  }

  const existing = _load();
  _save([...results, ...existing].slice(0, 1000));

  await logAction('LAB:FHIR_IMPORT', { count: results.length, source: 'FHIR_R4' });
  return { ok: true, imported: results.length, results };
}

// ── parsePDFResult ────────────────────────────────────────
// Extrai resultados de um texto PDF (OCR básico)
export async function parsePDFResult(text, patient = '') {
  if (!text || typeof text !== 'string') {
    throw new Error('Texto do PDF vazio ou inválido');
  }

  const cid   = getClinicId();
  const lines = text.split('\n').filter(l => l.trim());

  // Patterns comuns de resultados laboratoriais
  const patterns = [
    { regex: /hemoglobina[:\s]+(\d+[\.,]\d+)\s*(g\/dl|g\/dL)/i, name: 'Hemoglobina', unit: 'g/dL' },
    { regex: /gl[oó]bulos? brancos?[:\s]+(\d+[\.,]\d+)/i,        name: 'Leucócitos',  unit: '/μL' },
    { regex: /gl[oó]bulos? vermelhos?[:\s]+(\d+[\.,]\d+)/i,      name: 'Eritrócitos', unit: 'M/μL' },
    { regex: /glicemia[:\s]+(\d+[\.,]\d+)/i,                      name: 'Glicemia',    unit: 'mg/dL' },
    { regex: /creatinina[:\s]+(\d+[\.,]\d+)/i,                    name: 'Creatinina',  unit: 'mg/dL' },
    { regex: /ureia[:\s]+(\d+[\.,]\d+)/i,                         name: 'Ureia',       unit: 'mg/dL' },
    { regex: /plaquetas?[:\s]+(\d+[\.,]\d+)/i,                    name: 'Plaquetas',   unit: '/μL' },
    { regex: /vsg[:\s]+(\d+)/i,                                   name: 'VSG',         unit: 'mm/h' },
  ];

  const extracted = [];
  for (const line of lines) {
    for (const { regex, name, unit } of patterns) {
      const match = line.match(regex);
      if (match) {
        extracted.push({
          id:         `pdf_${Date.now()}_${extracted.length}`,
          type:       'Observation',
          exam:       name,
          patient,
          value:      `${match[1].replace(',', '.')} ${unit}`,
          date:       new Date().toLocaleDateString('pt-PT'),
          status:     'final',
          clinic_id:  cid,
          source:     'PDF_OCR',
          importedAt: new Date().toISOString(),
          raw_line:   line.trim(),
        });
      }
    }
  }

  if (extracted.length > 0) {
    const existing = _load();
    _save([...extracted, ...existing].slice(0, 1000));
    await logAction('LAB:PDF_IMPORT', { count: extracted.length, patient });
  }

  return {
    ok:       true,
    extracted: extracted.length,
    results:  extracted,
    unmatched: lines.length - extracted.length,
  };
}
