-- ═══════════════════════════════════════════════════════════════════════════
-- FUMUGOLD V3.2 — SQL COMPLETO PARA SUPABASE
-- Executa tudo de uma vez no Supabase Dashboard → SQL Editor
-- ═══════════════════════════════════════════════════════════════════════════

-- ── EXTENSÕES ─────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── FUNÇÃO AUTO-UPDATED_AT ───────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

-- ── TABELA DE PERFIS DE UTILIZADOR ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS fg_user_profiles (
  id         UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role       TEXT        NOT NULL DEFAULT 'staff',
  clinic_id  TEXT        NOT NULL DEFAULT 'clinic_default',
  nome       TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS fg_user_profiles_ts ON fg_user_profiles;
CREATE TRIGGER fg_user_profiles_ts
  BEFORE UPDATE ON fg_user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- RLS PERFIS
ALTER TABLE fg_user_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profile_select_own" ON fg_user_profiles;
DROP POLICY IF EXISTS "profile_update_own" ON fg_user_profiles;

CREATE POLICY "profile_select_own" ON fg_user_profiles
  FOR SELECT TO authenticated USING (id = auth.uid());

CREATE POLICY "profile_update_own" ON fg_user_profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- ── FUNÇÕES AUXILIARES DE CLÍNICA ─────────────────────────────────────────
CREATE OR REPLACE FUNCTION fg_my_clinic()
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT clinic_id FROM fg_user_profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION fg_my_role()
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT role FROM fg_user_profiles WHERE id = auth.uid();
$$;

-- ── CRIA TODAS AS TABELAS DO SISTEMA ──────────────────────────────────────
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

-- ÍNDICES ESPECÍFICOS PARA PERFORMANCE ──────────────────────────────────────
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

-- ── RLS (ROW LEVEL SECURITY) COMPLETO COM ISOLAMENTO POR CLÍNICA ─────────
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
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tbl);
    
    -- Remove políticas antigas
    EXECUTE format('DROP POLICY IF EXISTS "rls_anon_read"     ON %I', tbl);
    EXECUTE format('DROP POLICY IF EXISTS "rls_anon_write"    ON %I', tbl);
    EXECUTE format('DROP POLICY IF EXISTS "rls_clinic_select" ON %I', tbl);
    EXECUTE format('DROP POLICY IF EXISTS "rls_clinic_insert" ON %I', tbl);
    EXECUTE format('DROP POLICY IF EXISTS "rls_clinic_update" ON %I', tbl);
    EXECUTE format('DROP POLICY IF EXISTS "rls_clinic_delete" ON %I', tbl);
    
    -- Cria políticas com isolamento por clinic_id
    -- Admin e director podem ver tudo
    EXECUTE format(
      'CREATE POLICY "rls_clinic_select" ON %I FOR SELECT TO authenticated USING ((data->>''clinic_id'') = fg_my_clinic() OR fg_my_role() IN (''admin'',''director''))',
      tbl);
    
    -- Qualquer colaborador pode inserir na sua clínica
    EXECUTE format(
      'CREATE POLICY "rls_clinic_insert" ON %I FOR INSERT TO authenticated WITH CHECK ((data->>''clinic_id'') = fg_my_clinic())',
      tbl);
    
    -- Qualquer colaborador pode atualizar na sua clínica
    EXECUTE format(
      'CREATE POLICY "rls_clinic_update" ON %I FOR UPDATE TO authenticated USING ((data->>''clinic_id'') = fg_my_clinic()) WITH CHECK ((data->>''clinic_id'') = fg_my_clinic())',
      tbl);
    
    -- Apenas admin e director podem eliminar
    EXECUTE format(
      'CREATE POLICY "rls_clinic_delete" ON %I FOR DELETE TO authenticated USING ((data->>''clinic_id'') = fg_my_clinic() AND fg_my_role() IN (''admin'',''director''))',
      tbl);
  END LOOP;
END $outer$;

-- ── TRIGGER PARA CRIAÇÃO AUTOMÁTICA DE PERFIL ────────────────────────────
CREATE OR REPLACE FUNCTION fg_handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO fg_user_profiles (id, role, clinic_id, nome)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'role',      'staff'),
    COALESCE(NEW.raw_user_meta_data->>'clinic_id', 'clinic_default'),
    COALESCE(NEW.raw_user_meta_data->>'nome',      split_part(NEW.email,'@',1))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION fg_handle_new_user();

-- ── FUNÇÃO UPSERT WHATSAPP (para n8n e integrações) ───────────────────────
CREATE OR REPLACE FUNCTION fg_upsert_whatsapp_conversation(
  p_phone     TEXT,
  p_name      TEXT DEFAULT NULL,
  p_msg_role  TEXT DEFAULT 'client',
  p_msg_text  TEXT DEFAULT '',
  p_status    TEXT DEFAULT 'active',
  p_clinic_id TEXT DEFAULT 'clinic_default'
)
RETURNS void AS $$
DECLARE
  v_id      TEXT := p_phone;
  v_row     fg_whatsapp_conversations%ROWTYPE;
  v_msgs    JSONB;
  v_new_msg JSONB;
BEGIN
  v_new_msg := jsonb_build_object('role', p_msg_role, 'text', p_msg_text, 'ts', NOW());

  SELECT * INTO v_row FROM fg_whatsapp_conversations WHERE id = v_id;

  IF FOUND THEN
    v_msgs := COALESCE(v_row.data->'msgs', '[]'::jsonb) || v_new_msg;
    
    -- Limita a 200 mensagens por conversa
    IF jsonb_array_length(v_msgs) > 200 THEN
      v_msgs := (SELECT jsonb_agg(e) FROM (SELECT jsonb_array_elements(v_msgs) AS e LIMIT 200 OFFSET (jsonb_array_length(v_msgs) - 200)) t);
    END IF;
    
    UPDATE fg_whatsapp_conversations SET
      data = jsonb_set(
               jsonb_set(jsonb_set(v_row.data, '{last_msg}', to_jsonb(p_msg_text)), '{status}', to_jsonb(p_status)),
               '{msgs}', v_msgs
             ) || CASE WHEN p_name IS NOT NULL THEN jsonb_build_object('name', p_name) ELSE '{}'::jsonb END,
      updated_at = NOW()
    WHERE id = v_id;
  ELSE
    INSERT INTO fg_whatsapp_conversations (id, data, updated_at) VALUES (
      v_id,
      jsonb_build_object(
        'phone', p_phone, 
        'name', COALESCE(p_name, p_phone),
        'status', p_status, 
        'last_msg', p_msg_text,
        'clinic_id', p_clinic_id,
        'msgs', jsonb_build_array(v_new_msg)
      ),
      NOW()
    );
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ── VIEWS DE OPERAÇÃO ─────────────────────────────────────────────────────

-- Fluxo clínico activo por clínica (ordenado por prioridade)
CREATE OR REPLACE VIEW fg_flow_active AS
SELECT
  id,
  data->>'clinic_id'   AS clinic_id,
  data->>'patientName' AS patient,
  data->>'state'       AS state,
  data->>'priority'    AS priority,
  updated_at
FROM fg_clinical_flows
WHERE (data->>'state') NOT IN ('complete', 'concluido', 'cancelado')
ORDER BY
  CASE data->>'priority' 
    WHEN 'urgente' THEN 1 
    WHEN 'alta' THEN 2 
    WHEN 'normal' THEN 3 
    ELSE 4 
  END,
  updated_at ASC;

-- Alertas de auditoria críticos (últimos 200)
CREATE OR REPLACE VIEW fg_audit_critical AS
SELECT
  id,
  data->>'clinic_id' AS clinic_id,
  data->>'action'    AS action,
  data->>'severity'  AS severity,
  data->>'user'      AS "user",
  data->>'ts'        AS ts
FROM fg_audit_logs
WHERE (data->>'severity') IN ('warn', 'error', 'critical')
ORDER BY updated_at DESC
LIMIT 200;

-- WhatsApp aguardando atenção humana
CREATE OR REPLACE VIEW fg_wa_waiting AS
SELECT
  id AS phone,
  data->>'clinic_id'    AS clinic_id,
  data->>'name'         AS name,
  data->>'last_msg'     AS last_msg,
  data->>'status'       AS status,
  updated_at
FROM fg_whatsapp_conversations
WHERE data->>'status' IN ('waiting', 'active')
ORDER BY updated_at DESC;

-- ── VERIFICAÇÃO FINAL ─────────────────────────────────────────────────────
SELECT 
  'Tabelas criadas com sucesso!' AS status,
  table_name,
  pg_size_pretty(pg_total_relation_size(quote_ident(table_name))) AS size,
  (SELECT COUNT(*) FROM information_schema.policies WHERE table_name = t.table_name) AS rls_policies
FROM information_schema.tables t
WHERE table_schema = 'public' AND table_name LIKE 'fg_%'
ORDER BY table_name;