import React from "react";
import { Panel } from "../ui/Panel";
import { G } from "../../constants/medical";

export const NotificacoesSistema = () => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {[
        { title: "Novo Paciente Triado", time: "5 min atrás", type: "info" },
        { title: "Resultado de Exame Disponível", time: "15 min atrás", type: "success" },
        { title: "Stock de Insulina Baixo", time: "1h atrás", type: "warning" },
      ].map((n, i) => (
        <Panel key={i} style={{ padding: 15, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ color: G.text, fontSize: 13, fontWeight: 600 }}>{n.title}</div>
            <div style={{ color: G.dim, fontSize: 11 }}>{n.time}</div>
          </div>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: n.type === "warning" ? G.red : G.gold }} />
        </Panel>
      ))}
    </div>
  );
};
