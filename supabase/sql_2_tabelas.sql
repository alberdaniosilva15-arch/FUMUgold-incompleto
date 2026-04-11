-- ═══════════════════════════════════════════════════════════
-- FUMUGOLD V3.2 — SQL 2: CRIA TODAS AS TABELAS
-- Supabase SQL Editor → Run (depois do SQL 1)
-- ═══════════════════════════════════════════════════════════

-- ── CRIA TODAS AS TABELAS DO SISTEMA ───────────────────────
DO $outer$
DECLARE
  tbl  TEXT;
  tbls TEXT[] := ARRAY[
    'fg_clinics',
    'fg_patients',
    'fg_appointments',
    'fg_lab_results',
    'fg_prescriptions',
    'fg_invoices',
    'fg_beds',
    'fg_staff',
    'fg_messages',
    'fg_surgeries',
    'fg_notifications',
    'fg_whatsapp_conversations',
    'fg_ehr_records',
    'fg_clinical_flows',
    'fg_audit_logs',
    'fg_stock_items'
  ];
BEGIN
  FOREACH tbl IN ARRAY tbls LOOP
    EXECUTE format('
      CREATE TABLE IF NOT EXISTS %I (
        id         TEXT        PRIMARY KEY,
        data       JSONB       NOT NULL DEFAULT ''{}'',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )', tbl);
    
    EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%s_updated ON %I(updated_at DESC)', tbl, tbl);
    EXECUTE format('CREATE OR REPLACE TRIGGER %I_ts BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at()', tbl, tbl);
  END LOOP;
END $outer$;

-- ÍNDICES ESPECÍFICOS PARA PERFORMANCE ──────────────────────
CREATE INDEX IF NOT EXISTS idx_patients_clinic  ON fg_patients((data->>'clinic_id'));
CREATE INDEX IF NOT EXISTS idx_appointments_clinic ON fg_appointments((data->>'clinic_id'));
CREATE INDEX IF NOT EXISTS idx_appointments_date ON fg_appointments((data->>'date'));
CREATE INDEX IF NOT EXISTS idx_invoices_clinic ON fg_invoices((data->>'clinic_id'));
CREATE INDEX IF NOT EXISTS idx_ehr_patient ON fg_ehr_records((data->>'patientId'));
CREATE INDEX IF NOT EXISTS idx_ehr_clinic ON fg_ehr_records((data->>'clinic_id'));
CREATE INDEX IF NOT EXISTS idx_flows_state ON fg_clinical_flows((data->>'state'));
CREATE INDEX IF NOT EXISTS idx_flows_patient ON fg_clinical_flows((data->>'patientId'));
CREATE INDEX IF NOT EXISTS idx_flows_clinic ON fg_clinical_flows((data->>'clinic_id'));
CREATE INDEX IF NOT EXISTS idx_audit_action ON fg_audit_logs((data->>'action'));
CREATE INDEX IF NOT EXISTS idx_audit_clinic ON fg_audit_logs((data->>'clinic_id'));
CREATE INDEX IF NOT EXISTS idx_audit_severity ON fg_audit_logs((data->>'severity'));
CREATE INDEX IF NOT EXISTS idx_stock_clinic ON fg_stock_items((data->>'clinic_id'));
CREATE INDEX IF NOT EXISTS idx_wa_status ON fg_whatsapp_conversations((data->>'status'));
CREATE INDEX IF NOT EXISTS idx_wa_clinic ON fg_whatsapp_conversations((data->>'clinic_id'));

SELECT 'SQL 2: Tabelas criadas ✓' AS status;