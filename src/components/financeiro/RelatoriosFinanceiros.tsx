import React from "react";
import { Panel } from "../ui/Panel";
import { G } from "../../constants/medical";

export const RelatoriosFinanceiros = () => {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 15, marginBottom: 20 }}>
      {[
        { label: "RECEITA MENSAL", val: "KZ 12.4M", col: G.green },
        { label: "DESPESAS", val: "KZ 8.2M", col: G.red },
        { label: "LUCRO LÍQUIDO", val: "KZ 4.2M", col: G.gold },
        { label: "PENDENTES", val: "KZ 1.5M", col: G.amber },
      ].map((stat, i) => (
        <Panel key={i} style={{ padding: 15 }}>
          <div style={{ color: G.dim, fontSize: 9, fontFamily: "Orbitron", marginBottom: 5 }}>{stat.label}</div>
          <div style={{ color: stat.col, fontSize: 16, fontWeight: 900 }}>{stat.val}</div>
        </Panel>
      ))}
    </div>
  );
};
