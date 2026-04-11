-- ═══════════════════════════════════════════════════════════
-- FUMUGOLD V3.2 — SQL 1: EXTENSÕES E FUNÇÕES BASE
-- Supabase SQL Editor → Run
-- ═══════════════════════════════════════════════════════════

-- ── EXTENSÕES ─────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── FUNÇÃO AUTO-UPDATED_AT ─────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

-- ── TABELA DE PERFIS DE UTILIZADOR ─────────────────────────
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

-- ── RLS PERFIS ─────────────────────────────────────────────
ALTER TABLE fg_user_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profile_select_own" ON fg_user_profiles;
DROP POLICY IF EXISTS "profile_update_own" ON fg_user_profiles;

CREATE POLICY "profile_select_own" ON fg_user_profiles
  FOR SELECT TO authenticated USING (id = auth.uid());

CREATE POLICY "profile_update_own" ON fg_user_profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- ── FUNÇÕES AUXILIARES DE CLÍNICA ─────────────────────────
CREATE OR REPLACE FUNCTION fg_my_clinic()
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT clinic_id FROM fg_user_profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION fg_my_role()
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT role FROM fg_user_profiles WHERE id = auth.uid();
$$;

SELECT 'SQL 1: Extensões e funções base ✓' AS status;