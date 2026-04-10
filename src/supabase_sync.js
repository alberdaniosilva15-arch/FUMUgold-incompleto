export const probeSupabase = async (config) => ({ ok: false, message: 'Supabase não configurado' });
export const syncClinicToSupabase = async (config, payload) => ({ ok: false, message: 'Sync pendente', sent: 0, failed: 0 });
