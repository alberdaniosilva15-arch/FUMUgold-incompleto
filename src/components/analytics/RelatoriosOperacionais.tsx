import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";

export const RelatoriosOperacionais: React.FC = () => {
  const metrics = [
    { label: "Tempo Médio de Espera", value: "18 min", target: "15 min", status: "Atenção" },
    { label: "Taxa de Ocupação Leitos", value: "82%", target: "85%", status: "Bom" },
    { label: "Eficiência Laboratório", value: "94%", target: "90%", status: "Excelente" },
    { label: "Satisfação Paciente", value: "4.8/5", target: "4.5/5", status: "Excelente" },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 15 }}>
      {metrics.map((m, i) => (
        <Panel key={i} style={{ padding: 20 }}>
          <div style={{ fontFamily: "Orbitron", fontSize: 9, color: G.dim, marginBottom: 10 }}>{m.label}</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div style={{ fontFamily: "Orbitron", fontSize: 24, color: G.gold, fontWeight: 700 }}>{m.value}</div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: "Rajdhani", fontSize: 10, color: G.dimL }}>Meta: {m.target}</div>
              <div style={{ 
                fontFamily: "Orbitron", 
                fontSize: 8, 
                color: m.status === "Excelente" ? G.teal : m.status === "Bom" ? G.gold : G.red,
                marginTop: 4
              }}>
                {m.status}
              </div>
            </div>
          </div>
        </Panel>
      ))}
    </div>
  );
};
