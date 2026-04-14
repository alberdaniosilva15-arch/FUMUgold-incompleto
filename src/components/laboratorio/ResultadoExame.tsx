import React from "react";
import { G } from "../../constants";
import { Panel } from "../ui/Panel";
import { GButton } from "../ui/GButton";

interface ResultadoExameProps {
  result: any;
  onClose: () => void;
}

export const ResultadoExame: React.FC<ResultadoExameProps> = ({ result, onClose }) => {
  return (
    <Panel style={{ padding: 25, position: "relative" }}>
      <button
        onClick={onClose}
        style={{ position: "absolute", top: 15, right: 15, background: "none", border: "none", color: G.dim, cursor: "pointer", fontSize: 18 }}
      >
        ✕
      </button>

      <div style={{ borderBottom: `1px solid ${G.border}33`, paddingBottom: 15, marginBottom: 20 }}>
        <div style={{ fontFamily: "Orbitron", fontSize: 14, color: G.gold, marginBottom: 5 }}>LAUDO LABORATORIAL</div>
        <div style={{ fontFamily: "Rajdhani", fontSize: 18, fontWeight: 700, color: G.text }}>{result.patient}</div>
        <div style={{ fontFamily: "Rajdhani", fontSize: 12, color: G.dimL }}>Data: {result.date} | Exame: {result.exam}</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 30 }}>
        <div style={{ padding: 15, background: `${G.bg}88`, border: `1px solid ${G.border}33` }}>
          <div style={{ fontFamily: "Orbitron", fontSize: 9, color: G.dim, marginBottom: 10 }}>RESULTADO ENCONTRADO</div>
          <div style={{ fontFamily: "Orbitron", fontSize: 24, color: result.alert ? G.red : G.green, fontWeight: 700 }}>
            {result.result}
          </div>
        </div>
        <div style={{ padding: 15, background: `${G.bg}88`, border: `1px solid ${G.border}33` }}>
          <div style={{ fontFamily: "Orbitron", fontSize: 9, color: G.dim, marginBottom: 10 }}>VALORES DE REFERÊNCIA</div>
          <div style={{ fontFamily: "Orbitron", fontSize: 14, color: G.dimL }}>
            Normal: 70 - 100 mg/dL
          </div>
        </div>
      </div>

      <div style={{ marginBottom: 30 }}>
        <div style={{ fontFamily: "Orbitron", fontSize: 9, color: G.dim, marginBottom: 10 }}>OBSERVAÇÕES DO ANALISTA</div>
        <div style={{ fontFamily: "Rajdhani", fontSize: 14, color: G.text, lineHeight: 1.6 }}>
          {result.alert 
            ? "O paciente apresenta valores acima do limite de referência. Recomenda-se repetição do exame em 24h e acompanhamento clínico imediato."
            : "Valores dentro da normalidade para a faixa etária e sexo do paciente. Nenhuma intervenção necessária no momento."
          }
        </div>
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <GButton style={{ flex: 1 }}>IMPRIMIR LAUDO</GButton>
        <GButton style={{ flex: 1, background: "transparent", border: `1px solid ${G.border}`, color: G.dim }}>ENVIAR POR E-MAIL</GButton>
      </div>
    </Panel>
  );
};
