import React from "react";
import { Panel } from "../ui/Panel";
import { G } from "../../constants/medical";

export const MuralAvisos = () => {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
      <Panel style={{ padding: 20, borderLeft: `4px solid ${G.red}` }}>
        <div style={{ color: G.red, fontFamily: "Orbitron", fontSize: 10, marginBottom: 10 }}>URGENTE</div>
        <div style={{ color: G.text, fontSize: 14, fontWeight: 700, marginBottom: 5 }}>REUNIÃO GERAL STAFF</div>
        <div style={{ color: G.dim, fontSize: 12 }}>Hoje às 17:00 no auditório principal. Presença obrigatória.</div>
      </Panel>
      <Panel style={{ padding: 20, borderLeft: `4px solid ${G.gold}` }}>
        <div style={{ color: G.gold, fontFamily: "Orbitron", fontSize: 10, marginBottom: 10 }}>INFORMATIVO</div>
        <div style={{ color: G.text, fontSize: 14, fontWeight: 700, marginBottom: 5 }}>MANUTENÇÃO DO SISTEMA</div>
        <div style={{ color: G.dim, fontSize: 12 }}>O sistema estará offline para manutenção domingo das 02:00 às 04:00.</div>
      </Panel>
    </div>
  );
};
