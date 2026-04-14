export const LOCAL_ARCHIVE_HISTORY_KEY = 'fg_archive_history';
export const LOCAL_SNAPSHOT_KEY = 'fg_snapshot';

export const buildClinicDataBundle = (data, reason) => ({
  meta: { generatedAt: new Date().toISOString(), reason },
  data,
  kpis: {
    totalPatients: data.patients?.length || 0,
    totalAppointments: data.appointments?.length || 0,
  }
});

export const persistArchiveBundle = async (bundle, config) => ({ ok: true, historyCount: 1 });
export const buildBundleCSV = (bundle) => "id,name\n1,test";
export const downloadFile = (content, name, type) => {};
export const parseJSONSafe = (str, def) => { try { return JSON.parse(str); } catch(e) { return def; } };
export const buildLocalAIResponse = (prompt, bundle) => ({
  summary: "Análise simulada dos dados.",
  guardrail: "IA em modo local.",
  suggestions: [{ id: 1, title: "Revisão de Dados", detail: "Verificar cadastros incompletos." }]
});
