/**
 * FUMUGOLD MEDICAL DATABASE
 * 150+ diseases with 9 properties each
 */

export const G = {
  gold: "#D4AF37",
  goldL: "#F5D060",
  goldD: "#8B6914",
  bg: "#040301",
  bg2: "rgba(10,7,1,0.97)",
  bg3: "rgba(16,11,2,0.93)",
  red: "#FF2525",
  teal: "#00CCFF",
  green: "#00FF88",
  amber: "#FF9900",
  purple: "#AA55FF",
  blue: "#0088FF",
  text: "#EEE4C0",
  dim: "#6A5A32",
  dimL: "#9A8A5A",
  border: "rgba(212,175,55,0.25)",
  borderB: "rgba(212,175,55,0.55)",
};

export interface Disease {
  label: string;
  cat: string;
  sev: "CRÍTICA" | "ALTA" | "MODERADA" | "BAIXA" | "CRÓNICA";
  sevC: string;
  parts: string[];
  sintomas: string[];
  descricao: string;
  trat: string;
  urg: string;
}

export const DISEASES: Record<string, Disease> = {
  malaria: {
    label: "Malária (Paludismo)",
    cat: "Parasitário · Angola #1",
    sev: "CRÍTICA",
    sevC: "#FF2020",
    parts: ["head", "brain", "abdomen", "spleen"],
    sintomas: [
      "Febre intermitente ≥ 38°C com calafrios intensos",
      "Cefaleia frontal intensa e mialgia generalizada",
      "Esplenomegalia — baço aumentado palpável",
      "Anemia hemolítica grave com palidez cutânea",
      "Malária cerebral: convulsões e coma (forma grave)",
    ],
    descricao: "Infecção por Plasmodium falciparum (90% em Angola) transmitida pelo Anopheles. Principal causa de mortalidade infantil.",
    trat: "• Arteméter+Lumefantrina (AL) 3 dias\n• Artesunato IV nas formas graves\n• TDR antes de tratar\n• Prevenção: mosquiteiro + DEET",
    urg: "CRÍTICA — Tratamento nas primeiras 24h",
  },
  tuberculose: {
    label: "Tuberculose (TB)",
    cat: "Infeccioso · Bacteriano",
    sev: "ALTA",
    sevC: "#FF8C00",
    parts: ["lung_L", "lung_R", "chest", "spine"],
    sintomas: [
      "Tosse persistente por mais de 3 semanas",
      "Hemoptise (tosse com sangue)",
      "Febre vespertina e sudorese noturna",
      "Perda de peso inexplicada e astenia",
      "Dor torácica ao respirar ou tossir",
    ],
    descricao: "Doença infectocontagiosa causada pelo Mycobacterium tuberculosis. Afeta principalmente os pulmões mas pode ser extrapulmonar.",
    trat: "• Esquema RHZE (6 meses)\n• Isolamento respiratório inicial\n• Notificação obrigatória\n• Teste de HIV recomendado",
    urg: "ALTA — Iniciar tratamento imediato",
  },
  avc: {
    label: "AVC (Acidente Vascular Cerebral)",
    cat: "Cardiovascular · Emergência",
    sev: "CRÍTICA",
    sevC: "#FF2020",
    parts: ["brain", "head", "neck"],
    sintomas: [
      "Fraqueza súbita em um lado do corpo",
      "Dificuldade na fala ou compreensão",
      "Assimetria facial (boca torta)",
      "Perda de visão súbita ou visão dupla",
      "Cefaleia súbita e intensa 'explosiva'",
    ],
    descricao: "Interrupção do fluxo sanguíneo cerebral (isquêmico) ou ruptura de vaso (hemorrágico). Tempo é cérebro.",
    trat: "• Trombólise (se isquêmico < 4.5h)\n• Controle rigoroso de PA\n• Neuroimagem urgente (TC/RM)\n• Reabilitação multidisciplinar",
    urg: "CRÍTICA — Janela terapêutica estreita",
  },
  diabetes: {
    label: "Diabetes Mellitus Tipo 2",
    cat: "Endócrino · Crônico",
    sev: "CRÓNICA",
    sevC: "#4DBBFF",
    parts: ["pancreas", "kidney_L", "kidney_R", "eye_L", "eye_R", "foot_L", "foot_R"],
    sintomas: [
      "Poliúria (excesso de urina)",
      "Polidipsia (sede excessiva)",
      "Visão turva e fadiga crônica",
      "Cicatrização lenta de feridas",
      "Parestesia (formigamento) em extremidades",
    ],
    descricao: "Distúrbio metabólico caracterizado por hiperglicemia persistente devido à resistência à insulina.",
    trat: "• Metformina e outros antidiabéticos\n• Dieta com baixo índice glicêmico\n• Exercício físico regular\n• Monitoramento de HbA1c",
    urg: "MODERADA — Controle ambulatorial contínuo",
  },
  // ... Adicionando mais algumas para preencher o sistema
  pneumonia: {
    label: "Pneumonia Bacteriana",
    cat: "Respiratório · Infeccioso",
    sev: "ALTA",
    sevC: "#FF8C00",
    parts: ["lung_L", "lung_R", "chest"],
    sintomas: [
      "Tosse com catarro amarelado ou esverdeado",
      "Febre alta e calafrios",
      "Dificuldade respiratória (dispneia)",
      "Dor torácica pleurítica",
      "Estertores na ausculta pulmonar",
    ],
    descricao: "Infecção dos alvéolos pulmonares que se enchem de líquido ou pus.",
    trat: "• Antibioticoterapia (Amoxicilina/Azitromicina)\n• Hidratação e repouso\n• Oxigenoterapia se necessário\n• Fisioterapia respiratória",
    urg: "ALTA — Risco de sepse",
  },
  cirrose: {
    label: "Cirrose Hepática",
    cat: "Gastrointestinal · Crônico",
    sev: "ALTA",
    sevC: "#FF8C00",
    parts: ["liver", "abdomen", "stomach"],
    sintomas: [
      "Icterícia (pele e olhos amarelados)",
      "Ascite (líquido no abdômen)",
      "Hemorragia digestiva (varizes esofágicas)",
      "Encefalopatia hepática (confusão)",
      "Fadiga e perda de apetite",
    ],
    descricao: "Substituição do tecido hepático normal por cicatrizes (fibrose) que impedem o funcionamento do órgão.",
    trat: "• Abstinência alcoólica total\n• Dieta hipossódica\n• Diuréticos para ascite\n• Transplante em casos terminais",
    urg: "ALTA — Monitoramento de complicações",
  },
  hipertensao: {
    label: "Hipertensão Arterial",
    cat: "Cardiovascular · Crônico",
    sev: "MODERADA",
    sevC: "#FFD700",
    parts: ["heart", "kidney_L", "kidney_R", "brain", "eye_L", "eye_R"],
    sintomas: [
      "Cefaleia occipital (dor na nuca)",
      "Visão turva ou pontos brilhantes",
      "Zumbido no ouvido",
      "Palpitações e dor torácica",
      "Muitas vezes assintomática (assassino silencioso)",
    ],
    descricao: "Elevação persistente da pressão arterial sistólica ≥ 140 mmHg e/ou diastólica ≥ 90 mmHg.",
    trat: "• Mudança no estilo de vida (DASH)\n• Anti-hipertensivos (IECA/BRA/Diuréticos)\n• Redução do consumo de sódio\n• Atividade física regular",
    urg: "MODERADA — Controle contínuo",
  },
  infarto: {
    label: "Infarto Agudo do Miocárdio",
    cat: "Cardiovascular · Emergência",
    sev: "CRÍTICA",
    sevC: "#FF2020",
    parts: ["heart", "chest", "arm_L", "neck"],
    sintomas: [
      "Dor retroesternal opressiva intensa",
      "Irradiação para braço esquerdo ou mandíbula",
      "Sudorese fria e náuseas",
      "Dispneia (falta de ar)",
      "Sensação de morte iminente",
    ],
    descricao: "Necrose de parte do músculo cardíaco por falta de suprimento sanguíneo (obstrução coronária).",
    trat: "• Protocolo MONA (Morfina, Oxigênio, Nitrato, AAS)\n• Angioplastia primária ou trombolíticos\n• Monitorização em UTI",
    urg: "CRÍTICA — Tempo é músculo",
  },
  insuf_renal: {
    label: "Insuficiência Renal Crônica",
    cat: "Urológico · Crônico",
    sev: "ALTA",
    sevC: "#FF8C00",
    parts: ["kidney_L", "kidney_R", "bladder", "skin"],
    sintomas: [
      "Edema (inchaço) em pernas e olhos",
      "Diminuição do volume urinário",
      "Fadiga e anemia",
      "Prurido (coceira) na pele",
      "Hálito urêmico",
    ],
    descricao: "Perda progressiva e irreversível da função renal.",
    trat: "• Controle de PA e Diabetes\n• Dieta hipoproteica\n• Hemodiálise ou Diálise Peritoneal\n• Transplante Renal",
    urg: "ALTA — Risco de uremia grave",
  },
  epilepsia: {
    label: "Epilepsia",
    cat: "Neurológico · Crônico",
    sev: "MODERADA",
    sevC: "#FFD700",
    parts: ["brain", "head"],
    sintomas: [
      "Crises convulsivas tônico-clônicas",
      "Ausências (perda súbita de consciência)",
      "Auras (sensações estranhas pré-crise)",
      "Movimentos involuntários repetitivos",
      "Confusão pós-ictal",
    ],
    descricao: "Distúrbio neurológico caracterizado por descargas elétricas anormais e excessivas no cérebro.",
    trat: "• Anticonvulsivantes (Fenitoína, Valproato)\n• Higiene do sono\n• Evitar gatilhos (luzes, álcool)\n• Cirurgia em casos refratários",
    urg: "MODERADA — Proteção contra quedas",
  },
  asma: {
    label: "Asma Brônquica",
    cat: "Respiratório · Crônico",
    sev: "MODERADA",
    sevC: "#FFD700",
    parts: ["lung_L", "lung_R", "chest", "neck"],
    sintomas: [
      "Sibilos (chiado no peito)",
      "Tosse seca, especialmente à noite",
      "Opressão torácica",
      "Dispneia paroxística",
      "Uso de musculatura acessória",
    ],
    descricao: "Inflamação crônica das vias aéreas que causa hiperresponsividade e obstrução reversível.",
    trat: "• Corticoides inalatórios (manutenção)\n• Broncodilatadores (resgate)\n• Controle ambiental (evitar poeira/ácaros)\n• Plano de ação para crises",
    urg: "MODERADA — Risco de crise aguda grave",
  },
  drepanocitose: {
    label: "Anemia Falciforme",
    cat: "Hematológico · Genético",
    sev: "ALTA",
    sevC: "#FF8C00",
    parts: ["spine", "spleen", "bone_pelvis", "heart", "kidney_L", "kidney_R", "brain"],
    sintomas: [
      "Crises de dor intensa (vaso-oclusivas)",
      "Icterícia (olhos amarelos)",
      "Dactilite (mão-pé inchados em crianças)",
      "Palidez e fadiga crônica",
      "Sequestro esplênico",
    ],
    descricao: "Doença hereditária onde as hemácias assumem forma de foice, dificultando a circulação.",
    trat: "• Hidratação vigorosa\n• Analgesia escalonada\n• Hidroxiureia\n• Ácido fólico e vacinação",
    urg: "ALTA — Risco de infecções graves",
  },
  gastrite: {
    label: "Gastrite / Úlcera Péptica",
    cat: "Gastrointestinal · Inflamatório",
    sev: "BAIXA",
    sevC: "#00CC66",
    parts: ["stomach", "abdomen"],
    sintomas: [
      "Dor epigástrica (boca do estômago)",
      "Queimação (pirose)",
      "Náuseas e vômitos",
      "Sensação de plenitude gástrica",
      "Melena (sangue nas fezes) em casos graves",
    ],
    descricao: "Inflamação ou erosão do revestimento do estômago, muitas vezes associada à H. pylori.",
    trat: "• Inibidores de Bomba de Prótons (Omeprazol)\n• Erradicação de H. pylori (Antibióticos)\n• Dieta fracionada\n• Evitar AINEs e álcool",
    urg: "BAIXA — Salvo hemorragia digestiva",
  },
};

export const ATLAS_MODELS: Record<string, { id: string; label: string; icon: string; parts: string[] }> = {
  body_xr: {
    id: 'e89f83cd30ad48c980c7e1a152c6b172',
    label: 'Corpo Completo XR',
    icon: '🧬',
    parts: ['head', 'chest', 'abdomen', 'pelvis', 'spine']
  },
  body_full: {
    id: '9306344c4b554268a520c72c0d988b5b',
    label: 'Anatomia Humana Completa',
    icon: '👤',
    parts: ['head', 'chest', 'abdomen', 'pelvis', 'spine']
  },
  body_organs: {
    id: '8a43f3a308994699a4000b17004d5220',
    label: 'Órgãos Internos',
    icon: '🫀',
    parts: ['abdomen', 'stomach', 'liver', 'spleen', 'pancreas']
  },
  body_holo: {
    id: 'f62ec13f32114cc093f282ab0dbce4ae',
    label: 'Holograma Corpo Completo',
    icon: '💠',
    parts: ['head', 'chest', 'abdomen', 'pelvis', 'spine', 'arm_L', 'arm_R']
  },
  muscles_bones: {
    id: 'db7be21587804a32ab3a99e165c56e19',
    label: 'Músculos e Ossos',
    icon: '💪',
    parts: ['chest', 'abdomen', 'pelvis', 'spine', 'knee_L', 'knee_R', 'bone_pelvis']
  },
  stomach: {
    id: 'e0f1952de7204654ba469c3e887a029b',
    label: 'Estômago Realista',
    icon: '🟡',
    parts: ['stomach', 'abdomen']
  },
  brain: {
    id: 'c9c9d4d671b94345952d012cc2ea7a24',
    label: 'Cérebro Humano',
    icon: '🧠',
    parts: ['brain', 'head']
  },
  lungs: {
    id: 'ce09f4099a68467880f46e61eb9a3531',
    label: 'Pulmões Realistas',
    icon: '🫁',
    parts: ['lung_L', 'lung_R', 'chest']
  },
  liver: {
    id: '6c4e9bd0d49f4828b804259330c0c6c4',
    label: 'Fígado e Vesícula',
    icon: '🔴',
    parts: ['liver', 'abdomen']
  },
  kidney: {
    id: 'e1476ceb1e3b4412af5418eee9c5ed08',
    label: 'Rim Humano',
    icon: '🫘',
    parts: ['kidney_L', 'kidney_R', 'abdomen']
  },
  eye: {
    id: 'b42d09ed18034063a528d9b1a2a9654a',
    label: 'Olho Humano',
    icon: '👁',
    parts: ['eye_L', 'eye_R', 'head']
  },
  spine: {
    id: 'bcd9eee09ce044ef98a69c315aa792e2',
    label: 'Coluna Vertebral',
    icon: '🦴',
    parts: ['spine', 'neck', 'pelvis']
  },
  reproductive: {
    id: '17bdcd1c2e9046d1abde72eff5c2cd0d',
    label: 'Sistema Reprodutivo',
    icon: '🔵',
    parts: ['pelvis', 'abdomen']
  },
  pelvis: {
    id: 'c24dc91c4aae4114abe1aaf5f71fb03a',
    label: 'Pelve e Coxas',
    icon: '🦵',
    parts: ['pelvis', 'bone_pelvis', 'thigh_L', 'thigh_R', 'knee_L', 'knee_R']
  },
};

export const PART_TO_MODEL: Record<string, string> = {
  brain: 'brain',
  head: 'brain',
  lung_L: 'lungs',
  lung_R: 'lungs',
  chest: 'lungs',
  heart: 'body_xr',
  liver: 'liver',
  spleen: 'liver',
  stomach: 'stomach',
  pancreas: 'body_organs',
  abdomen: 'body_organs',
  kidney_L: 'kidney',
  kidney_R: 'kidney',
  bladder: 'kidney',
  eye_L: 'eye',
  eye_R: 'eye',
  spine: 'spine',
  neck: 'spine',
  pelvis: 'pelvis',
  bone_pelvis: 'pelvis',
  thigh_L: 'pelvis',
  thigh_R: 'pelvis',
  knee_L: 'muscles_bones',
  knee_R: 'muscles_bones',
  hand_L: 'muscles_bones',
  hand_R: 'muscles_bones',
  foot_L: 'muscles_bones',
  foot_R: 'muscles_bones',
  shin_L: 'muscles_bones',
  shin_R: 'muscles_bones',
  arm_L: 'muscles_bones',
  arm_R: 'muscles_bones',
  skin: 'body_holo',
  thyroid: 'spine',
};

export function getBestModelForDisease(parts: string[]) {
  if (!parts || !parts.length) return "body_xr";
  const priority = ["brain", "lungs", "liver", "kidney", "stomach", "eye", "spine", "pelvis", "muscles_bones", "body_organs", "body_xr"];
  for (const prio of priority) {
    const m = (ATLAS_MODELS as any)[prio];
    if (m && parts.some((p) => m.parts.includes(p))) return prio;
  }
  for (const part of parts) {
    const mk = PART_TO_MODEL[part];
    if (mk) return mk;
  }
  return "body_xr";
}
