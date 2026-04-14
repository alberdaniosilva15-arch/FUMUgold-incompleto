import React from "react";
import { Panel } from "../ui/Panel";
import { G } from "../../constants/medical";

export const FluxoCaixa = () => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
      <Panel style={{ padding: 20 }}>
        <div style={{ color: G.gold, fontFamily: "Orbitron", fontSize: 12, marginBottom: 15 }}>MOVIMENTAÇÕES RECENTES</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            { desc: "Consulta Dr. Silva", val: "+ KZ 25.000", type: "in" },
            { desc: "Compra de Medicamentos", val: "- KZ 150.000", type: "out" },
            { desc: "Exame Laboratorial", val: "+ KZ 12.500", type: "in" },
            { desc: "Manutenção Equipamento", val: "- KZ 45.000", type: "out" },
          ].map((m, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${G.border}` }}>
              <div style={{ color: G.text, fontSize: 13 }}>{m.desc}</div>
              <div style={{ color: m.type === "in" ? G.green : G.red, fontSize: 13, fontWeight: 700 }}>{m.val}</div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
};
