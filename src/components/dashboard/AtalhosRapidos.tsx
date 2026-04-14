import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";

interface AtalhosRapidosProps {
  setTab: (tab: string) => void;
}

export const AtalhosRapidos: React.FC<AtalhosRapidosProps> = ({ setTab }) => {
  const shortcuts = [
    { id: "agendamento", label: "Novo Agendamento", ic: "📅", col: G.gold },
    { id: "pacientes", label: "Cadastrar Paciente", ic: "👤", col: G.teal },
    { id: "triagem", label: "Iniciar Triagem", ic: "🩺", col: G.red },
    { id: "laboratorio", label: "Lançar Exame", ic: "🔬", col: G.purple },
    { id: "prescricoes", label: "Nova Receita", ic: "💊", col: G.green },
    { id: "ia", label: "Consultar ARIA", ic: "🤖", col: G.goldL },
  ];

  return (
    <Panel style={{ padding: 15 }}>
      <div style={{ fontFamily: "Orbitron", fontSize: 10, color: G.dim, marginBottom: 15, letterSpacing: 1 }}>
        ATALHOS RÁPIDOS
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10 }}>
        {shortcuts.map((s) => (
          <button
            key={s.id}
            onClick={() => setTab(s.id)}
            style={{
              background: `${s.col}08`,
              border: `1px solid ${s.col}33`,
              padding: "12px 10px",
              borderRadius: 4,
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
              transition: "all 0.3s ease",
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = `${s.col}15`)}
            onMouseOut={(e) => (e.currentTarget.style.background = `${s.col}08`)}
          >
            <span style={{ fontSize: 20 }}>{s.ic}</span>
            <span style={{ fontFamily: "Rajdhani", fontSize: 11, color: G.text, fontWeight: 600, textAlign: "center" }}>
              {s.label.toUpperCase()}
            </span>
          </button>
        ))}
      </div>
    </Panel>
  );
};
