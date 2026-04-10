import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { Badge } from "../ui/Badge";

export const PrevisaoDemanda: React.FC = () => {
  const predictions = [
    { period: "Próxima Semana", demand: "Alta", reason: "Sazonalidade (Gripe)", confidence: "92%" },
    { period: "Próximo Mês", demand: "Estável", reason: "Histórico Anual", confidence: "85%" },
    { period: "Próximo Trimestre", demand: "Crescente", reason: "Novas Especialidades", confidence: "78%" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
      <Panel style={{ padding: 20, borderLeft: `4px solid ${G.teal}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 15 }}>
          <div style={{ fontSize: 20 }}>🤖</div>
          <div style={{ fontFamily: "Orbitron", fontSize: 12, color: G.teal, fontWeight: 700 }}>ARIA - PREVISÃO DE DEMANDA (IA)</div>
        </div>
        <div style={{ fontFamily: "Rajdhani", fontSize: 13, color: G.text, lineHeight: 1.6 }}>
          Com base no histórico de agendamentos e tendências sazonais, a ARIA prevê um aumento de 15% na demanda por pediatria na próxima quinzena.
        </div>
      </Panel>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 15 }}>
        {predictions.map((p, i) => (
          <Panel key={i} style={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 15 }}>
              <div style={{ fontFamily: "Orbitron", fontSize: 10, color: G.dim }}>{p.period}</div>
              <Badge text={p.demand} col={p.demand === "Alta" ? G.red : p.demand === "Estável" ? G.gold : G.teal} small />
            </div>
            <div style={{ fontFamily: "Rajdhani", fontSize: 14, color: G.text, marginBottom: 10 }}>{p.reason}</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: `1px solid ${G.border}33`, paddingTop: 10 }}>
              <div style={{ fontFamily: "Rajdhani", fontSize: 11, color: G.dimL }}>Confiança da IA</div>
              <div style={{ fontFamily: "Orbitron", fontSize: 10, color: G.teal }}>{p.confidence}</div>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
};
