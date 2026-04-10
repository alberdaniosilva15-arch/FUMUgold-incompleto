import React from "react";
import { Panel } from "../ui/Panel";
import { G } from "../../constants/medical";

export const GestaoFolha = () => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
      <Panel style={{ padding: 20 }}>
        <div style={{ color: G.gold, fontFamily: "Orbitron", fontSize: 12, marginBottom: 15 }}>RESUMO DA FOLHA - ABRIL 2026</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
          <div>
            <div style={{ color: G.dim, fontSize: 10 }}>TOTAL SALÁRIOS</div>
            <div style={{ color: G.text, fontSize: 18, fontWeight: 700 }}>KZ 4.500.000</div>
          </div>
          <div>
            <div style={{ color: G.dim, fontSize: 10 }}>ENCARGOS SOCIAIS</div>
            <div style={{ color: G.text, fontSize: 18, fontWeight: 700 }}>KZ 850.000</div>
          </div>
          <div>
            <div style={{ color: G.dim, fontSize: 10 }}>BÓNUS/EXTRAS</div>
            <div style={{ color: G.text, fontSize: 18, fontWeight: 700 }}>KZ 320.000</div>
          </div>
        </div>
      </Panel>
      <Panel style={{ padding: 20 }}>
        <div style={{ color: G.dim, fontSize: 12, textAlign: "center" }}>Processamento de folha de pagamento em curso...</div>
      </Panel>
    </div>
  );
};
