// ═══════════════════════════════════════════════════════════
// FUMUGOLD — Dosage Calculator v3.2
// Cálculo de dosagens pediátricas e adultos
// ═══════════════════════════════════════════════════════════

// ── Base de dados de medicamentos ───────────────────────
const DRUGS_DB = [
  { name: 'Paracetamol', dose_mg_kg: 15, max_mg: 1000, freq: '6/6h', route: 'oral', note: 'Máx 4g/dia adulto' },
  { name: 'Ibuprofeno',  dose_mg_kg: 10, max_mg: 400,  freq: '8/8h', route: 'oral', note: 'Evitar em <6 meses e insuficiência renal' },
  { name: 'Amoxicilina', dose_mg_kg: 25, max_mg: 500,  freq: '8/8h', route: 'oral', note: 'Duplicar em pneumonia grave' },
  { name: 'Ceftriaxona', dose_mg_kg: 50, max_mg: 2000, freq: '24h',  route: 'IV/IM', note: 'Meningite: 100mg/kg/dia' },
  { name: 'Arteméter+Lumefantrina', dose_by_weight: [
    { min: 5,  max: 15, tabs: 1, note: '5-15kg: 1 comp' },
    { min: 15, max: 25, tabs: 2, note: '15-25kg: 2 comp' },
    { min: 25, max: 35, tabs: 3, note: '25-35kg: 3 comp' },
    { min: 35, max: 999,tabs: 4, note: '>35kg: 4 comp' },
  ], freq: '12/12h por 3 dias', route: 'oral' },
  { name: 'Metronidazol', dose_mg_kg: 7.5, max_mg: 500, freq: '8/8h', route: 'oral/IV', note: 'Anaeróbios, amebíase' },
  { name: 'Cotrimoxazol', dose_mg_kg: 4,   max_mg: 160, freq: '12/12h', route: 'oral', note: 'Dose em trimetoprim' },
  { name: 'Dexametasona', dose_mg_kg: 0.15,max_mg: 10,  freq: '6/6h',  route: 'IV', note: 'Croup, meningite' },
  { name: 'Hidrocortisona',dose_mg_kg: 2,  max_mg: 100, freq: '6/6h',  route: 'IV', note: '2mg/kg/dose em emergência' },
  { name: 'Salbutamol',   dose_mg_kg: 0.15,max_mg: 10,  freq: 'SOS',   route: 'Inalatório', note: '2.5mg neb. <20kg, 5mg >20kg' },
];

// ── getDrugList ───────────────────────────────────────────
export function getDrugList() {
  return DRUGS_DB.map(d => ({ name: d.name, route: d.route, freq: d.freq }));
}

// ── calculate ─────────────────────────────────────────────
export function calculate(drugName, weight_kg, age_years = null) {
  const drug = DRUGS_DB.find(d => d.name.toLowerCase().includes(drugName.toLowerCase()));
  if (!drug) return { error: `Medicamento "${drugName}" não encontrado na base de dados local.` };

  // Tabela por peso (ex: Arteméter)
  if (drug.dose_by_weight) {
    const row = drug.dose_by_weight.find(r => weight_kg >= r.min && weight_kg < r.max);
    if (!row) return { error: 'Peso fora da tabela de dosagem.' };
    return {
      drug:    drug.name,
      weight:  weight_kg,
      dose:    `${row.tabs} comprimido(s)`,
      freq:    drug.freq,
      route:   drug.route,
      note:    row.note || drug.note || '',
      warning: null,
    };
  }

  // Cálculo mg/kg
  const calculated = drug.dose_mg_kg * weight_kg;
  const dose_mg    = Math.min(calculated, drug.max_mg || Infinity);
  const capped     = calculated > (drug.max_mg || Infinity);

  return {
    drug:    drug.name,
    weight:  weight_kg,
    dose_mg: Math.round(dose_mg),
    dose:    `${Math.round(dose_mg)} mg`,
    freq:    drug.freq,
    route:   drug.route,
    note:    drug.note || '',
    warning: capped ? `Dose calculada (${Math.round(calculated)}mg) excedeu máximo — limitada a ${drug.max_mg}mg` : null,
  };
}

// ── checkInteractions ─────────────────────────────────────
const INTERACTIONS = [
  { drugs: ['Ceftriaxona', 'Cálcio IV'], severity: 'alta',  msg: 'Precipitação fatal em neonatos — não co-administrar IV' },
  { drugs: ['Metronidazol', 'Álcool'],   severity: 'alta',  msg: 'Reacção tipo dissulfiram — proibido' },
  { drugs: ['Cotrimoxazol', 'Varfarina'],severity: 'média', msg: 'Potencia anticoagulação — monitorizar INR' },
  { drugs: ['Ibuprofeno', 'Aspirina'],   severity: 'baixa', msg: 'Combinação reduz eficácia antiagregante da aspirina' },
];

export function checkInteractions(drugNames = []) {
  if (!Array.isArray(drugNames) || drugNames.length < 2) return [];
  const alerts = [];
  for (const interaction of INTERACTIONS) {
    const hasAll = interaction.drugs.every(d =>
      drugNames.some(n => n.toLowerCase().includes(d.toLowerCase()))
    );
    if (hasAll) alerts.push(interaction);
  }
  return alerts;
}

// ── formatResult ──────────────────────────────────────────
export function formatResult(result) {
  if (!result || result.error) return `⚠️ ${result?.error || 'Erro desconhecido'}`;

  let text = `💊 **${result.drug}**\n`;
  text += `  Peso: ${result.weight} kg\n`;
  text += `  Dose: ${result.dose}\n`;
  text += `  Via: ${result.route} | Freq: ${result.freq}\n`;
  if (result.note) text += `  📝 ${result.note}\n`;
  if (result.warning) text += `  ⚠️ ${result.warning}\n`;
  return text;
}
